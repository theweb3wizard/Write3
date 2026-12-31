import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { settlementEnabled } from "@/lib/payments/availability";
import { finishedPayment, verifyIPN } from "@/lib/payments/ipn";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!settlementEnabled()) return NextResponse.json({error:"Settlement temporarily unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
  try {
    const secret = process.env.NOWPAYMENTS_IPN_SECRET;
    if (!secret) return NextResponse.json({ error: "Payment verification unavailable" }, { status: 503 });
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 128_000) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    const data = verifyIPN(raw, request.headers.get("x-nowpayments-sig") || "", secret);
    if (!data) return NextResponse.json({ error: "Invalid signature or payload" }, { status: 401 });
    if (data.payment_status !== "finished") return NextResponse.json({ received: true });
    const payment = finishedPayment(data);
    if (!payment) return NextResponse.json({ error: "Payment requires manual reconciliation" }, { status: 422 });
    const admin = createAdminClient();
    const { data: outcome, error } = await admin.rpc("settle_credit_order", {
      p_order_id: payment.orderId, p_invoice_id: payment.invoiceId, p_payment_id: payment.paymentId,
      p_amount_usd: payment.amount,
    });
    if (error) {
      console.error("Payment settlement failed", error.code);
      return NextResponse.json({ error: "Settlement unavailable" }, { status: 503 });
    }
    if (outcome !== "credited" && outcome !== "duplicate") {
      console.warn("Payment requires reconciliation", payment.paymentId);
      return NextResponse.json({ error: "Payment requires manual reconciliation" }, { status: 409 });
    }
    return NextResponse.json({ received: true, duplicate: outcome === "duplicate" });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 503 });
  }
}
