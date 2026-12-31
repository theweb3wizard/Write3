import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
const user="00000000-0000-4000-8000-000000000001";
const other="00000000-0000-4000-8000-000000000002";
const order="00000000-0000-4000-8000-000000000010";
const order2="00000000-0000-4000-8000-000000000011";
test("actual migration executes on local PostgreSQL engine and enforces atomic settlement + reservation", async()=>{
 const db=new PGlite();
 try {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,raw_user_meta_data jsonb);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULL::uuid $$;
  GRANT USAGE ON SCHEMA auth TO authenticated;`);
  for(const file of ["20260610000000_initial_schema.sql","20260619000001_align_schema.sql"]) {
    const sql=(await readFile(new URL("../supabase/migrations/"+file,import.meta.url),"utf8")).replace(/^CREATE EXTENSION IF NOT EXISTS.*;$/gm,"");
    await db.exec(sql);
  }
  // Supabase managed environments grant table privileges: emulate them intentionally.
  await db.exec(`GRANT SELECT,UPDATE,INSERT,DELETE ON public.users TO authenticated; GRANT SELECT,INSERT,UPDATE ON public.users,public.payments TO service_role;
   INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES('${user}','fixture@example.invalid','{}'),('${other}','two@example.invalid','{}');`);
  await db.exec(await readFile(new URL("../supabase/migrations/20261231000000_payment_integrity.sql",import.meta.url),"utf8"));
  await db.exec(`INSERT INTO public.credit_orders(id,user_id,credits,amount_usd,provider_invoice_id) VALUES ('${order}','${user}',100,10,'201'),('${order2}','${other}',100,10,'202');`);
  const call=async(id,inv,pay,amount)=> (await db.query("SELECT public.settle_credit_order($1,$2,$3,$4) result",[id,inv,pay,amount])).rows[0].result;
  assert.equal(await call(order,"201","101",35),"mismatch");
  assert.equal(await call(order,"incorrect","101",10),"mismatch");
  assert.equal(await call(order,"201","101",10),"credited");
  assert.equal(await call(order,"201","101",10),"duplicate");
  assert.equal(await call(order,"201","999",10),"mismatch");
  assert.equal(await call(order2,"202","101",10),"mismatch");
  let balance=async()=> (await db.query("SELECT credit_balance,free_generations_used,total_generations FROM public.users WHERE id=$1",[user])).rows[0];
  assert.equal((await balance()).credit_balance,100);
  assert.equal((await db.query("SELECT count(*)::int n FROM public.payments")).rows[0].n,1);
  assert.equal((await db.query("SELECT has_function_privilege('authenticated','public.settle_credit_order(uuid,text,text,numeric)','EXECUTE') ok")).rows[0].ok,false);
  assert.equal((await db.query("SELECT has_function_privilege('authenticated','public.add_credits(uuid,integer)','EXECUTE') ok")).rows[0].ok,false);
  assert.equal((await db.query("SELECT has_column_privilege('authenticated','public.users','credit_balance','UPDATE') ok")).rows[0].ok,false);
  assert.equal((await db.query("SELECT has_column_privilege('authenticated','public.users','username','UPDATE') ok")).rows[0].ok,true);
  let reserve=async()=> (await db.query("SELECT public.reserve_generation($1) r",[user])).rows[0].r;
  let finish=async(id,success)=> (await db.query("SELECT public.finish_generation($1,$2) r",[id,success])).rows[0].r;
  const paid=await reserve();
  assert.equal(paid.tier,"paid"); assert.equal((await balance()).credit_balance,99);
  assert.equal(await finish(paid.id,false),"released"); assert.equal(await finish(paid.id,false),"released");
  assert.equal((await balance()).credit_balance,100);
  const success=await reserve(); assert.equal(await finish(success.id,true),"completed"); assert.equal(await finish(success.id,false),"completed");
  assert.equal((await balance()).credit_balance,99); assert.equal((await balance()).total_generations,1);
  await db.query("UPDATE public.users SET credit_balance=0,free_generations_used=24 WHERE id=$1",[user]);
  const free=await reserve();assert.equal(free.tier,"free"); assert.equal(await reserve(),null);
  await finish(free.id,false);assert.equal((await balance()).free_generations_used,24);
  await db.query("UPDATE public.users SET free_generations_used=25,free_generations_reset_at=now()-interval '31 days' WHERE id=$1",[user]);
  assert.equal((await reserve()).tier,"free"); assert.equal((await balance()).free_generations_used,1);
 } finally { await db.close(); }
});
