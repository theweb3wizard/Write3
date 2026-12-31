import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, createHash } from "node:crypto";
import { verifyIPN, finishedPayment } from "../src/lib/payments/ipn.ts";

const secret = "fixture-secret";
const order = "12345678-1234-1234-1234-123456789abc";
const payload = { payment_status: "finished", price_amount: 10, price_currency: "usd", pay_currency: "usdcsol", payment_id: 101, invoice_id: 201, order_id: order, pay_amount: 10, actually_paid: 10, fee: { withdrawalFee: 0, currency: "usdcsol" } };
const raw = JSON.stringify(payload);
// Independent implementation from provider's published Node example.
function sortObject(obj) { return Object.keys(obj).sort().reduce((res,k)=>{ res[k]=obj[k] && typeof obj[k]==="object"?sortObject(obj[k]):obj[k]; return res; },{}); }
const sig = (body) => createHmac("sha512",secret).update(JSON.stringify(sortObject(body))).digest("hex");
test("official algorithm matches sorted input regardless of input ordering",()=>{
  assert.deepEqual(verifyIPN(raw,sig(payload),secret),payload);
  assert.deepEqual(verifyIPN(JSON.stringify(sortObject(payload)),sig(payload),secret),payload);
});
test("reject old SHA256, tampered body, malformed JSON and missing/short signature",()=>{
  assert.equal(verifyIPN(raw,createHash("sha256").update(raw+secret).digest("hex"),secret),null);
  assert.equal(verifyIPN(raw.replace('"price_amount":10','"price_amount":35'),sig(payload),secret),null);
  assert.equal(verifyIPN("not JSON",sig(payload),secret),null);
  assert.equal(verifyIPN(raw,"",secret),null);
  assert.equal(verifyIPN(raw,"a".repeat(127),secret),null);
  assert.equal(verifyIPN(raw,sig(payload),"wrong-secret"),null);
});
test("only completed full valid expected-currency payload qualifies",()=>{
  assert.deepEqual(finishedPayment(payload),{paymentId:"101",invoiceId:"201",orderId:order,amount:10,paid:10,due:10});
  for(const change of [{payment_status:"partially_paid"},{actually_paid:9.99},{pay_currency:"btc"},{price_currency:"eur"},{invoice_id:null},{payment_id:undefined},{order_id:"legacy-user_123"},{price_amount:-10}]) assert.equal(finishedPayment({...payload,...change}),null);
});
test("provider documented recursive sorted array/object behavior is accepted",()=>{
  const data={...payload,payment_extra_ids:["one","two"]};
  assert.deepEqual(verifyIPN(JSON.stringify(data),sig(data),secret),data);
});
