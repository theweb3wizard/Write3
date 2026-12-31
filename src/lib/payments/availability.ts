// Server-controlled, default OFF. Preview and production must not share live
// credentials for staging tests. Never expose environment values in responses.
export function checkoutEnabled(env: Record<string, string | undefined> = process.env): boolean {
  if (env.WRITE3_ENABLE_CHECKOUT !== "true" || !settlementEnabled(env)) return false;
  if (!env.NOWPAYMENTS_API_KEY || !env.NOWPAYMENTS_IPN_SECRET ||
      !env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY ||
      !env.NEXT_PUBLIC_APP_URL) return false;
  try {
    return new URL(env.NEXT_PUBLIC_APP_URL).protocol === "https:";
  } catch { return false; }
}
export function settlementEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.WRITE3_ENABLE_SETTLEMENT === "true";
}
export const CHECKOUT_PAUSED = "New credit purchases are temporarily unavailable. Existing credit records are retained while AI generation is paused.";
