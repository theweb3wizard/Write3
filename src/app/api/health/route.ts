import { WORKSPACE_MAINTENANCE } from "@/lib/workspace-maintenance";
import { NextResponse } from "next/server";

export async function GET() {
  if (WORKSPACE_MAINTENANCE) return NextResponse.json({status:"maintenance",releaseDraftDesk:"available",aiGeneration:"paused",checkout:"paused"},{headers:{"Cache-Control":"no-store"}});
  const checks: Record<string, string> = {};
  let status: "ok" | "degraded" = "ok";

  // Env presence (redacted, never echo values)
  const requiredEnv = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "OPENROUTER_API_KEY",
  ];
  const missing = requiredEnv.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    checks.env = `missing: ${missing.join(", ")}`;
    status = "degraded";
  } else {
    checks.env = "ok";
  }

  // Optional env
  if (!process.env.OPENROUTER_API_KEY_FREE) checks.openrouter_free = "not configured (falls back to premium)";
  else checks.openrouter_free = "configured";
  if (!process.env.NOWPAYMENTS_API_KEY) checks.nowpayments = "not configured";
  else checks.nowpayments = "configured";

  // Supabase ping (best effort, 2s timeout)
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key) {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${url}/rest/v1/templates?select=id&limit=1`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: controller.signal,
      });
      clearTimeout(t);
      if (res.ok) checks.db = "ok";
      else {
        checks.db = `unreachable (${res.status}) — check NEXT_PUBLIC_SUPABASE_URL`;
        status = "degraded";
      }
    } else {
      checks.db = "skipped (env missing)";
      status = "degraded";
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("ENOTFOUND") || msg.includes("fetch failed")) {
      checks.db = "unreachable — DNS/ENOTFOUND — check NEXT_PUBLIC_SUPABASE_URL (project may be paused)";
    } else {
      checks.db = `error: ${msg.slice(0, 80)}`;
    }
    status = "degraded";
  }

  // OpenRouter ping (best effort, 2s timeout)
  try {
    const key = process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY_FREE;
    if (key) {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 2000);
      const res = await fetch("https://openrouter.ai/api/v1/models", {
        headers: { Authorization: `Bearer ${key}` },
        signal: controller.signal,
      });
      clearTimeout(t);
      checks.openrouter = res.ok ? "ok" : `degraded (${res.status})`;
      if (!res.ok) status = "degraded";
    } else {
      checks.openrouter = "skipped (no key)";
    }
  } catch {
    checks.openrouter = "unreachable";
    status = "degraded";
  }

  return NextResponse.json({ status, checks, timestamp: new Date().toISOString() });
}
