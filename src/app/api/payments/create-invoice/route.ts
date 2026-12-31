import { NextResponse } from "next/server";

// Temporary payment safety pause. No request creates a provider invoice or
// modifies existing credits. Restore only after settlement rollout is tested.
export async function POST() {
  return NextResponse.json({ error: "New credit purchases are temporarily unavailable. Existing credit records are retained; AI generation is also temporarily paused." }, { status: 503 });
}
