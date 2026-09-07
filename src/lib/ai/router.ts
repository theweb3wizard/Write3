import { pickModelForTier, type ModelPoolEntry } from "./models";

export type GenerationTier = "free" | "paid" | "degraded";

export interface GenerationConfig {
  apiKey: string;
  model: ModelPoolEntry;
  tier: GenerationTier;
}

const DEGRADATION_CACHE = {
  degraded: false as boolean,
  lastChecked: 0 as number,
  ttl: 5 * 60 * 1000,
};

function getPaidApiKey(): string | null {
  return process.env.OPENROUTER_API_KEY || null;
}

function getFreeApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY_FREE || process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("Missing OPENROUTER_API_KEY or OPENROUTER_API_KEY_FREE");
  return key;
}

async function checkOpenRouterBalance(): Promise<number> {
  const apiKey = getPaidApiKey();
  if (!apiKey) return 0;

  try {
    // Use /credits endpoint — /auth/key has no credits field (is_free_tier instead)
    const res = await fetch("https://openrouter.ai/api/v1/credits", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.ok) {
      const data = (await res.json()) as { data?: { total_credits?: number; total_usage?: number } };
      const total = data?.data?.total_credits ?? 0;
      const used = data?.data?.total_usage ?? 0;
      return Math.max(0, total - used);
    }
    // Fallback to /auth/key heuristic — if free tier, treat as 0
    const fallback = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!fallback.ok) return 0;
    const d = (await fallback.json()) as { data?: { is_free_tier?: boolean; limit_remaining?: number | null } };
    if (d?.data?.is_free_tier) return 0;
    return d?.data?.limit_remaining ?? 0;
  } catch {
    return 0;
  }
}

export function isDegradationCached(): boolean {
  const now = Date.now();
  if (now - DEGRADATION_CACHE.lastChecked > DEGRADATION_CACHE.ttl) {
    return false;
  }
  return DEGRADATION_CACHE.degraded;
}

export function setDegradationCache(degraded: boolean): void {
  DEGRADATION_CACHE.degraded = degraded;
  DEGRADATION_CACHE.lastChecked = Date.now();
}

export async function resolveGenerationConfig(userCreditBalance: number): Promise<GenerationConfig> {
  const hasCredits = userCreditBalance > 0;

  if (!hasCredits) {
    return {
      apiKey: getFreeApiKey(),
      model: pickModelForTier("free"),
      tier: "free",
    };
  }

  if (isDegradationCached()) {
    return {
      apiKey: getFreeApiKey(),
      model: pickModelForTier("degraded"),
      tier: "degraded",
    };
  }

  const paidKey = getPaidApiKey();
  if (!paidKey) {
    return {
      apiKey: getFreeApiKey(),
      model: pickModelForTier("degraded"),
      tier: "degraded",
    };
  }

  const balance = await checkOpenRouterBalance();
  if (balance <= 0) {
    setDegradationCache(true);
    return {
      apiKey: getFreeApiKey(),
      model: pickModelForTier("degraded"),
      tier: "degraded",
    };
  }

  return {
    apiKey: paidKey,
    model: pickModelForTier("paid"),
    tier: "paid",
  };
}

export async function refreshDegradationStatus(): Promise<boolean> {
  const paidKey = getPaidApiKey();
  if (!paidKey) {
    setDegradationCache(true);
    return true;
  }

  const balance = await checkOpenRouterBalance();
  const degraded = balance <= 0;
  setDegradationCache(degraded);
  return degraded;
}
