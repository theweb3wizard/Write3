-- Additive schema; do not replay existing historical payments automatically.
BEGIN;
CREATE TABLE IF NOT EXISTS public.credit_orders (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  credits integer NOT NULL CHECK (credits IN (100, 500)),
  amount_usd numeric(10,2) NOT NULL CHECK ((credits=100 AND amount_usd=10) OR (credits=500 AND amount_usd=35)),
  provider_invoice_id text UNIQUE,
  provider_payment_id text UNIQUE,
  settled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.credit_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.credit_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT,INSERT,UPDATE ON public.credit_orders TO service_role;

-- Existing profile UI updates only username and updated_at; protect purchased/free credits.
REVOKE INSERT, UPDATE, DELETE ON public.users FROM PUBLIC, anon, authenticated;
GRANT UPDATE (username, updated_at) ON public.users TO authenticated;
REVOKE EXECUTE ON FUNCTION public.add_credits(uuid, int) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.deduct_credit(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_free_usage(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.add_credits(uuid, int), public.deduct_credit(uuid), public.increment_free_usage(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.settle_credit_order(p_order_id uuid, p_invoice_id text, p_payment_id text, p_amount_usd numeric)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE expected public.credit_orders%ROWTYPE;
BEGIN
  SELECT * INTO expected FROM public.credit_orders WHERE id=p_order_id FOR UPDATE;
  IF NOT FOUND OR expected.provider_invoice_id IS DISTINCT FROM p_invoice_id OR expected.amount_usd <> p_amount_usd THEN
    RETURN 'mismatch';
  END IF;
  IF expected.settled_at IS NOT NULL THEN
    IF expected.provider_payment_id=p_payment_id THEN RETURN 'duplicate'; END IF;
    RETURN 'mismatch';
  END IF;
  -- Prevent duplicate provider payment across both old and new orders. Unique constraint covers concurrent orders.
  INSERT INTO public.payments(user_id, nowpayments_id, amount_usd, credits_purchased, currency, network, status)
  VALUES(expected.user_id,p_payment_id,expected.amount_usd,expected.credits,'usdc','solana','confirmed')
  ON CONFLICT(nowpayments_id) DO NOTHING;
  IF NOT FOUND THEN RETURN 'mismatch'; END IF;
  UPDATE public.users SET credit_balance=coalesce(credit_balance,0)+expected.credits, updated_at=now() WHERE id=expected.user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'credit owner missing'; END IF;
  UPDATE public.credit_orders SET provider_payment_id=p_payment_id, settled_at=now() WHERE id=p_order_id;
  RETURN 'credited';
END $$;
REVOKE ALL ON FUNCTION public.settle_credit_order(uuid,text,text,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.settle_credit_order(uuid,text,text,numeric) TO service_role;
-- Serialize quota reservations across processes (including free-usage reset).
CREATE TABLE IF NOT EXISTS public.generation_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tier text NOT NULL CHECK(tier IN ('free','paid')),
  reset_at timestamptz,
  status text NOT NULL DEFAULT 'reserved' CHECK(status IN ('reserved','completed','released')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.generation_reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.generation_reservations FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.generation_reservations TO service_role;

CREATE OR REPLACE FUNCTION public.reserve_generation(p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u public.users%ROWTYPE; reservation uuid; kind text;
BEGIN
  SELECT * INTO u FROM public.users WHERE id=p_user_id FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF coalesce(u.free_generations_reset_at, '-infinity'::timestamptz) <= now()-interval '30 days' THEN
    UPDATE public.users SET free_generations_used=0,free_generations_reset_at=now() WHERE id=p_user_id
    RETURNING * INTO u;
  END IF;
  IF coalesce(u.credit_balance,0)>0 THEN
    kind:='paid';
    UPDATE public.users SET credit_balance=credit_balance-1 WHERE id=p_user_id;
  ELSIF coalesce(u.free_generations_used,0)<25 THEN
    kind:='free';
    UPDATE public.users SET free_generations_used=coalesce(free_generations_used,0)+1 WHERE id=p_user_id;
  ELSE RETURN NULL;
  END IF;
  INSERT INTO public.generation_reservations(user_id,tier,reset_at) VALUES(p_user_id,kind,u.free_generations_reset_at) RETURNING id INTO reservation;
  RETURN jsonb_build_object('id',reservation,'tier',kind);
END $$;
CREATE OR REPLACE FUNCTION public.finish_generation(p_reservation uuid,p_success boolean)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.generation_reservations%ROWTYPE;
BEGIN
  SELECT * INTO r FROM public.generation_reservations WHERE id=p_reservation FOR UPDATE;
  IF NOT FOUND THEN RETURN 'missing'; END IF;
  IF r.status <> 'reserved' THEN RETURN r.status; END IF;
  IF p_success THEN
    UPDATE public.users SET total_generations=coalesce(total_generations,0)+1 WHERE id=r.user_id;
    UPDATE public.generation_reservations SET status='completed' WHERE id=r.id;
    RETURN 'completed';
  END IF;
  IF r.tier='paid' THEN
    UPDATE public.users SET credit_balance=coalesce(credit_balance,0)+1 WHERE id=r.user_id;
  ELSE
    UPDATE public.users SET free_generations_used=greatest(0,coalesce(free_generations_used,0)-1)
      WHERE id=r.user_id AND free_generations_reset_at IS NOT DISTINCT FROM r.reset_at;
  END IF;
  UPDATE public.generation_reservations SET status='released' WHERE id=r.id;
  RETURN 'released';
END $$;
REVOKE ALL ON FUNCTION public.reserve_generation(uuid), public.finish_generation(uuid,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_generation(uuid), public.finish_generation(uuid,boolean) TO service_role;

-- The old helper bypassed project ownership if invoked directly. Keep current UI working.
CREATE OR REPLACE FUNCTION public.publish_content(content_id uuid)
RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
  UPDATE public.content_pieces SET status='published',updated_at=now() WHERE id=content_id;
$$;
REVOKE EXECUTE ON FUNCTION public.publish_content(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_content(uuid) TO authenticated, service_role;
COMMIT;
