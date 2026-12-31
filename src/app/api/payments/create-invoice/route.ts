import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCreditPrice } from "@/lib/subscription/guards";
import { z } from "zod";
import { checkoutEnabled, CHECKOUT_PAUSED } from "@/lib/payments/availability";

const schema = z.object({ credits: z.union([z.literal(100), z.literal(500)]) });
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkoutEnabled()) return NextResponse.json({ error: CHECKOUT_PAUSED }, { status: 503 });
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Choose 100 or 500 credits" }, { status: 400 });
    const credits = parsed.data.credits;
    const amount = getCreditPrice(credits)!;
    const apiKey = process.env.NOWPAYMENTS_API_KEY;
    const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!apiKey || !ipnSecret || !appUrl || !appUrl.startsWith("https://")) {
      return NextResponse.json({ error: "Checkout is temporarily unavailable. No payment has been created." }, { status: 503 });
    }
    const admin = createAdminClient();
    const orderId = randomUUID();
    const { error: orderError } = await admin.from("credit_orders").insert({ id: orderId, user_id: user.id, credits, amount_usd: amount });
    if (orderError) throw new Error("Could not record order");
    const response = await fetch("https://api.nowpayments.io/v1/invoice", {
      method: "POST",
      headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        price_amount: amount, price_currency: "usd", pay_currency: "usdcsol",
        ipn_callback_url: new URL("/api/payments/webhook", appUrl).toString(),
        order_id: orderId, order_description: `${credits} Write3 credits`,
        is_fixed_rate: true, is_fee_paid_by_user: true,
        success_url: new URL("/settings?payment=confirming", appUrl).toString(),
        cancel_url: new URL("/pricing", appUrl).toString(),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const invoice = await response.json();
    if (!response.ok || !/^\d{1,50}$/.test(String(invoice.id)) || typeof invoice.invoice_url !== "string") {
      return NextResponse.json({ error: "Could not create checkout. No payment link was issued for this request." }, { status: 502 });
    }
    const checkout = new URL(invoice.invoice_url);
    if (checkout.protocol !== "https:" || !(checkout.hostname === "nowpayments.io" || checkout.hostname.endsWith(".nowpayments.io"))) {
      throw new Error("Unexpected checkout host");
    }
    const { error: linkError } = await admin.from("credit_orders").update({ provider_invoice_id: String(invoice.id) }).eq("id", orderId);
    if (linkError) throw new Error("Could not link invoice");
    return NextResponse.json({ success: true, invoice_url: checkout.toString(), invoice_id: String(invoice.id), order_id: orderId });
  } catch {
    return NextResponse.json({ error: "Checkout temporarily unavailable. Please try again later." }, { status: 503 });
  }
}
