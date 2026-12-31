import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";

const fixtureApi = "http://127.0.0.1:51191", app = "http://127.0.0.1:3217";
const secret = "fixture-secret";
let calls=0, settled=false;
const stub=createServer(async(req,res)=>{
 let body="";for await (const chunk of req) body+=chunk;
 res.setHeader("content-type","application/json");
 if(req.url==="/rest/v1/rpc/settle_credit_order" && req.method==="POST") {
   calls++;
   const params=JSON.parse(body);
   if(params.p_order_id!=="12345678-1234-1234-1234-123456789abc" || params.p_invoice_id!=="201" || params.p_payment_id!=="101" || params.p_amount_usd!==10) {
     res.end(JSON.stringify("mismatch"));return;
   }
   res.end(JSON.stringify(settled?"duplicate":"credited")); settled=true;return;
 }
 res.statusCode=404;res.end(JSON.stringify({message:"fixture only"}));
});
await new Promise((resolve,reject)=>{stub.once("error",reject);stub.listen(51191,"127.0.0.1",resolve)});
const server=spawn("node",["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3217"],{env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:fixtureApi,NEXT_PUBLIC_SUPABASE_ANON_KEY:"fixture-anon",SUPABASE_SERVICE_ROLE_KEY:"fixture-service",NEXT_PUBLIC_APP_URL:app,NOWPAYMENTS_IPN_SECRET:secret,WRITE3_ENABLE_CHECKOUT:"false",WRITE3_ENABLE_SETTLEMENT:"true"},stdio:["ignore","inherit","inherit"]});
try {
  for(let i=0;i<50;i++){try{if((await fetch(app+"/",{redirect:"manual"})).ok)break;}catch{} if(i===49)throw Error("Server unavailable");await pause(250);}
  for (const path of ["/","/pricing","/about","/use-cases","/llms.txt","/preview"]) assert.equal((await fetch(app+path,{redirect:"manual"})).status,200,path);
  const body={payment_status:"finished", price_amount:10,price_currency:"usd",pay_currency:"usdcsol",payment_id:101,invoice_id:201,order_id:"12345678-1234-1234-1234-123456789abc",pay_amount:10,actually_paid:10};
  const signature=b=>createHmac("sha512",secret).update(JSON.stringify(b,Object.keys(b).sort())).digest("hex");
  const post=(b,sig)=>fetch(app+"/api/payments/webhook",{method:"POST",redirect:"manual",headers:{"content-type":"application/json","x-nowpayments-sig":sig},body:JSON.stringify(b)});
  const invalid=await post(body,"bad"); assert.equal(invalid.status,401);assert.equal(calls,0);
  const partial={...body,payment_status:"partially_paid"}; assert.equal((await post(partial,signature(partial))).status,200);assert.equal(calls,0);
  const wrong={...body,price_amount:35};assert.equal((await post(wrong,signature(wrong))).status,409);assert.equal(calls,1);
  const first=await post(body,signature(body));assert.equal(first.status,200);assert.deepEqual(await first.json(),{received:true,duplicate:false});
  const replay=await post(body,signature(body));assert.equal(replay.status,200);assert.deepEqual(await replay.json(),{received:true,duplicate:true});assert.equal(calls,3);
  const invoice=await fetch(app+"/api/payments/create-invoice",{method:"POST",redirect:"manual",headers:{"content-type":"application/json"},body:'{"credits":100}'});assert.equal(invoice.status,503);
  const status=await fetch(app+"/api/payments/status");assert.deepEqual(await status.json(),{enabled:false});
  assert.match(await (await fetch(app+"/pricing")).text(),/Purchases paused/);
  const dashboard=await fetch(app+"/dashboard",{redirect:"manual"});assert.equal(dashboard.status,307);assert.match(dashboard.headers.get("location"),/auth\/login/);
  for(const path of ["/api/generate","/api/voice-profile","/api/publish/discord"]){const response=await fetch(app+path,{method:"POST",body:"{}",redirect:"manual"});assert.equal(response.status,503,path);}
  console.log("HTTP smoke passed: 6 public pages, invalid/partial/mismatch/first/replay IPN, protected invoice, dashboard redirect; fixture service only.");
}finally {server.kill();await new Promise(resolve=>stub.close(resolve));}
