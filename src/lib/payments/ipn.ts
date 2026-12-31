import { createHmac, timingSafeEqual } from "node:crypto";

// Provider signing rules: alphabetically sorted JSON object keys and HMAC-SHA512.
function canonical(value: unknown): unknown {
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => [k, canonical(v)]));
  }
  return value;
}

export function verifyIPN(raw: string, signature: string, secret: string): Record<string, unknown> | null {
  if (!secret || !/^[a-f0-9]{128}$/i.test(signature)) return null;
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return null; }
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const digest = createHmac("sha512", secret.trim()).update(JSON.stringify(canonical(body))).digest();
  return timingSafeEqual(digest, Buffer.from(signature, "hex")) ? body as Record<string, unknown> : null;
}

function providerId(value: unknown): string | null {
  return typeof value === "string" && /^\d{1,50}$/.test(value) ? value :
    typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? String(value) : null;
}

export function finishedPayment(body: Record<string, unknown>) {
  if (body.payment_status !== "finished") return null;
  const paymentId = providerId(body.payment_id);
  const invoiceId = providerId(body.invoice_id);
  const orderId = body.order_id;
  const amount = body.price_amount;
  const paid = body.actually_paid;
  const due = body.pay_amount;
  if (!paymentId || !invoiceId || typeof orderId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId) ||
      typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 ||
      body.price_currency !== "usd" || body.pay_currency !== "usdcsol" ||
      typeof paid !== "number" || typeof due !== "number" || !Number.isFinite(paid) || !Number.isFinite(due) ||
      due <= 0 || paid < due) return null;
  return { paymentId, invoiceId, orderId, amount, paid, due };
}
