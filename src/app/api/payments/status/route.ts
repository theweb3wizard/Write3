import { NextResponse } from "next/server";
import { checkoutEnabled } from "@/lib/payments/availability";

export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({ enabled: checkoutEnabled() }, { headers: { "Cache-Control": "no-store" } });
}
