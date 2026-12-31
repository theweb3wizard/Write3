import assert from "node:assert/strict";
import { test } from "node:test";
import { checkoutEnabled, settlementEnabled } from "../src/lib/payments/availability.ts";

const config = { WRITE3_ENABLE_SETTLEMENT: "true", NOWPAYMENTS_API_KEY: "fixture", NOWPAYMENTS_IPN_SECRET: "fixture", NEXT_PUBLIC_SUPABASE_URL:"https://fixture.invalid",SUPABASE_SERVICE_ROLE_KEY:"fixture",NEXT_PUBLIC_APP_URL:"https://fixture.invalid" };
test("missing, false, mixed-case or truthy flag values cannot enable checkout",()=>{
 for(const value of [undefined,"false","1","TRUE","yes"," true"]) assert.equal(checkoutEnabled({...config,WRITE3_ENABLE_CHECKOUT:value}),false);
});
test("only explicit true and complete secure config enables checkout",()=>{
 assert.equal(checkoutEnabled({...config,WRITE3_ENABLE_CHECKOUT:"true"}),true);
 for(const key of Object.keys(config)) assert.equal(checkoutEnabled({...config,[key]:undefined,WRITE3_ENABLE_CHECKOUT:"true"}),false,key);
 assert.equal(checkoutEnabled({...config,NEXT_PUBLIC_APP_URL:"http://fixture.invalid",WRITE3_ENABLE_CHECKOUT:"true"}),false);
 assert.equal(checkoutEnabled({...config,NEXT_PUBLIC_APP_URL:"invalid",WRITE3_ENABLE_CHECKOUT:"true"}),false);
});

test("settlement itself fails closed unless explicitly enabled",()=>{for(const value of [undefined,"false","1","TRUE","yes"])assert.equal(settlementEnabled({WRITE3_ENABLE_SETTLEMENT:value}),false);assert.equal(settlementEnabled({WRITE3_ENABLE_SETTLEMENT:"true"}),true);});
