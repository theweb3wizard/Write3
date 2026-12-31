# Write3 — AI Writing Assistant for Web3

**Outcome you buy:** Ship 5 on-brand posts/week — without generic AI voice, with keyword warnings for human review. Paste 3-5 writing samples, generate Twitter threads, Discord announces, Reddit posts and blogs that sound like you. One library, one click to Discord. Credits never expire. Pay with USDC on Solana.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E) ![OpenRouter](https://img.shields.io/badge/AI-OpenRouter-blue) ![License](https://img.shields.io/badge/license-MIT-green)

---

## Live Demo — 60-Second Newbie Flow

No docs, no wallet, no tutorial needed.

1. **Land** → hero states what Write3 *is* in 40 words, `Clone Your Voice Free` CTA above fold at 375px.
2. **Sign up** → `/auth/login` (email + password) → auto-profile via `supabase/migrations/20260610000000_initial_schema.sql:183` trigger `handle_new_user`.
3. **Dashboard** → `WelcomeHeader` shows DB-derived checklist (`src/components/dashboard/WelcomeHeader.tsx:14` — projects + content count from `/api/projects` + `/api/analytics`, no localStorage) → `Create project`.
4. **Create project** → name 3 chars, pick type/tone/platforms → `POST /api/projects` (`src/app/api/projects/route.ts:52` Zod 400 on bad body) → toast success.
5. **Generate** → `/generate` → pick template → `TemplateGrid` fetches `GET /api/templates` (`src/app/api/templates/route.ts:4`) → topic + key points → `POST /api/generate` (`src/app/api/generate/route.ts:20`) → <30s AI output via verified models `openai/gpt-4o-mini` / `deepseek/deepseek-chat` (`src/lib/ai/models.ts:23`), markdown fences stripped (`src/lib/ai/content-generation.ts:151`), saved to library.
6. **Library** → `/library` grid/list (`src/app/library/page.tsx:20`), search + filters sync to URL, `⌘K` palette (`src/components/ui/CommandPalette.tsx:14`), export CSV, detail modal with copy/remix/status.

> **Core action succeeds:** generate → list → view modal → copy — in <60s after signup.

Health: `GET /api/health` (`src/app/api/health/route.ts:4`) → `{status:"ok", checks:{db:"ok", env:"ok", openrouter:"ok"}}` without leaking secrets. Proxy exempts only `/api/health` (`src/proxy.ts:36`).

---

## Features — What It Proves (Hire Signal)

| Feature | What it proves | File:Line |
|---|---|---|
| **AI Voice Cloning** — paste 3-5 samples → extract tone/vocab/emoji via `generateJsonCompletion` (`src/app/api/voice-profile/route.ts:71`) | Can ship LLM product that learns user style, not generic prompt | `voice-profile/route.ts:71`, `content-generation.ts:73` |
| **Compliance Guardrails** — `checkCompliance` flags 17 banned terms (`src/lib/ai/compliance.ts:1`) before output | Understands regulated domain, reduces client risk | `compliance.ts:1`, `content-generation.ts:153` |
| **Multi-Platform Native Formatting** — 7 channels with per-platform rules (`content-generation.ts:52`) | Can turn one idea into 7 native formats | `content-generation.ts:52`, `models` |
| **One-Click Discord Publish** — webhook POST + `publish_content` RPC (`src/app/api/publish/discord/route.ts:64`) | Can integrate external publish without copy-paste | `publish/discord:64`, `supabase/migrations:241` |
| **USDC on Solana Credits** — NowPayments invoices `usdcsol`, HMAC webhook (`payments/webhook:15`) | Can handle crypto payments, idempotent crediting | `create-invoice:21`, `webhook:15` |
| **Library** — search, platform/status filter, pagination, `in(project_id)` guard for empty projects (`content/route.ts:32`), export CSV (`library/page.tsx:149`) | Handles real-world filtering, pagination, empty states | `content/route.ts:32`, `library/page.tsx:149` |
| **Insights** — platform breakdown, daily velocity bars, credit health (`src/app/insights/page.tsx:22`) | Turns public data into strategy — not just CRUD | `insights/page.tsx:22`, `analytics/route.ts:6` |
| **Search ⌘K** — `CommandPalette` searches `/api/content?search=` (`src/components/ui/CommandPalette.tsx:24`) | Polished UX, keyboard-first | `CommandPalette.tsx:14`, `Sidebar.tsx:40` |
| **Resilient AI** — 3 retries with backoff, fallback models, degradation cache TTL 5m (`content-generation.ts:127`, `router.ts:11`) | Production-grade LLM handling | `content-generation.ts:127`, `router.ts:11` |
| **Rate Limit** — in-memory token bucket 10 req/min per IP on generate (`src/lib/utils/rate-limit.ts:6`, `generate/route.ts:20`) | Prevents abuse without external Redis | `rate-limit.ts:6` |

Mobile: `AppShell` `pt-14 lg:pt-0` (`src/components/layout/AppShell.tsx:4`), sidebar drawer (`Sidebar.tsx:38`), grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, touch targets ≥44px. A11y: `next/image` where applicable, focus rings via Tailwind.

---

## Architecture

```
Browser (React 19, Zustand, TanStack Query)
  ├─ AppShell + Sidebar (⌘K palette) → /dashboard /generate /library /insights /settings
  ├─ AuthProvider (supabase.auth.getSession + onAuthStateChange) src/components/providers/AuthProvider.tsx:11
  └─ fetch /api/* → proxy.ts gates getUser() → Supabase SSR

API Routes (Next 16 App Router, Zod 400, NextResponse.json with status)
  ├─ POST /api/generate → resolveGenerationConfig() → generateContent() → insert content_pieces
  ├─ GET /api/content (filtered, paginated, empty guard) | PATCH/DELETE/POST clone
  ├─ GET/POST/PATCH/DELETE /api/projects | GET/POST/DELETE /api/voice-profile
  ├─ GET /api/analytics | GET /api/templates | POST /api/publish/discord
  ├─ POST /api/payments/create-invoice | POST /api/payments/webhook (HMAC)
  ├─ GET/POST /api/ai/balance (admin degrade refresh)
  └─ GET /api/health (env + db ping + openrouter ping, no secrets)

Supabase Postgres (RLS on every table, triggers, RPCs)
  users  — PK auth.users(id), credit_balance, free_generations_used
  projects — user_id FK, tone_setting 0-100
  voice_profiles — project_id FK, characteristics jsonb, system_prompt
  templates — public read, is_premium flag
  content_pieces — project_id FK, platform/status, metadata jsonb, tokens_used
  payments — nowpayments_id unique, credits_purchased
  user_social_accounts — discord webhook only
  ↳ indexes: projects_user_id, content_pieces_project_id, etc. (migrations:252)

External
  ├─ OpenRouter https://openrouter.ai/api/v1/chat/completions (client.ts:33)
  │   free: openai/gpt-4o-mini, deepseek/deepseek-chat (verified 200)
  │   paid: openai/gpt-4o, anthropic/claude-* (degraded fallback if credits 0)
  └─ NowPayments https://api.nowpayments.io/v1/invoice (create-invoice:21)
```

---

## Tech Stack — Why It Matters (for Clients)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next 16 App Router + Turbopack** | Ship fast, `proxy` convention (`src/proxy.ts:4`) gates auth correctly, RSC where needed |
| DB/Auth | **Supabase Postgres + RLS + SSR** | Single-tenant per `auth.uid()=user_id` (`projects:49`), no custom auth, row-level security proven |
| AI | **OpenRouter dual-key routing** (`router.ts:17`) | Free key for 25/mo, premium key for paid — auto degrades if premium empty, zero downtime |
| Payments | **NowPayments USDC on Solana** | ~$0.0003 fee, no card, HMAC verified (`webhook:15`), idempotent `existingPayment` check |
| State | **Zustand + TanStack Query** | Minimal store (`userStore.ts:28`), server state cached |
| Styling | **Tailwind v4 + Inter/JetBrains Mono** | `globals.css:1` theme tokens, dark `deep-space` premium feel, responsive without bloat |
| Validation | **Zod** (`generate/route.ts:9`) | 400 with `details` on bad bodies, not silent 500 |
| Deploy | **Vercel** | `getAppUrl()` (`src/lib/utils/url.ts:1`) handles `VERCEL_URL` → `https://`, health for ops |

No Upstash, no Paddle — docs previously drifted; code is NowPayments only.

---

## Engineering Decisions (file:line proof)

| Decision | Choice | Tradeoff | Proof |
|---|---|---|---|
| Tenant model | **Single-tenant** via RLS `auth.uid()=user_id` | Simple, honest; no fake orgs | `projects:49`, `content:5`, `voice_profiles:98` |
| O(1) vs O(n) | Fetch owned `projectIds` then `.in()` — O(n) for <200 pieces, capped `limit 100` | No cursor pagination yet, but safe for ICP | `content/route.ts:22` + `29` |
| Poll vs WS | **Poll + refetch key** (`library:36`) | Stale after gen but toast + refetch covers; no Realtime cost | `library:36`, `QuickGenerate:28` |
| Model routing | Free=`openai/gpt-4o-mini` (verified 200), degraded=`deepseek/deepseek-chat`; strip ```json fences | Drops tilde weirdness, stable | `models.ts:23`, `content-generation.ts:151` |
| Auth gating | `proxy` export (Next 16), exempt only `/api/health` + `/api/auth/callback` | Templates stay protected — intentional | `proxy.ts:4`, `proxy.ts:36` |
| Payments | Keep NowPayments `usdcsol` one-time packs, `order_description` regex fallback | Fragile description → but webhook also checks `nowpayments_id` uniqueness | `webhook:34`, `payments:167` |
| Landing CTA | `Clone Your Voice Free → /auth/login` primary | Narrow proof before paywall, matches OS | `(marketing)/page.tsx:100` |
| Rate limit | In-memory 10/min per IP, no Redis | Resets on deploy, but zero infra for demo | `rate-limit.ts:6`, `generate:20` |
| Credits check | `/credits` `total_credits - total_usage`, fallback `is_free_tier` | Correct vs old `data.data.credits` bug | `router.ts:27` |

---

## Project Structure (actual code, no deleted routes)

```
src/
├── app/
│   ├── (marketing)/page.tsx    # landing + FAQ/HowTo schema
│   ├── page.tsx                # re-export marketing
│   ├── layout.tsx              # Inter + schema + Toaster + Analytics
│   ├── globals.css             # Tailwind v4 theme
│   ├── api/
│   │   ├── health/route.ts     # env + db + openrouter ping, public
│   │   ├── generate/route.ts   # Zod + credit guard + tone map + rate limit
│   │   ├── content/route.ts    # GET/PATCH/DELETE/POST clone + empty guard
│   │   ├── projects/route.ts   # CRUD + Zod
│   │   ├── voice-profile/route.ts
│   │   ├── templates/route.ts  # public RLS, protected via proxy
│   │   ├── analytics/route.ts  # user + admin POST
│   │   ├── publish/discord/route.ts
│   │   ├── payments/create-invoice & webhook
│   │   ├── ai/balance/route.ts
│   │   └── auth/delete-account/route.ts
│   ├── auth/login/page.tsx + callback/route.ts
│   ├── dashboard/page.tsx      # WelcomeHeader + ContentStats + QuickGenerate + RecentContent
│   ├── generate/page.tsx       # ContentEditor (template→config)
│   ├── library/page.tsx        # grid/list, search, filters, pagination, export, modal
│   ├── insights/page.tsx       # platform breakdown + velocity
│   ├── settings/page.tsx       # Profile + Social + Subscription + Danger Zone
│   ├── pricing/page.tsx        # Free/Starter/Creator
│   └── about / privacy / terms / refund / use-cases / sitemap / robots / llms.txt
├── components/
│   ├── layout/AppShell + Sidebar (mobile drawer + ⌘K)
│   ├── providers/AuthProvider + QueryProvider
│   ├── dashboard/WelcomeHeader (DB checklist) + ContentStats + QuickGenerate + RecentContent
│   ├── editor/ContentEditor + ConfigPanel + PreviewPanel
│   ├── templates/TemplateGrid + TemplateCard
│   ├── ui/CommandPalette + Logo
│   └── settings/* + voice/VoiceProfileCard
├── lib/
│   ├── ai/client + models + router + content-generation + compliance
│   ├── supabase/server + client + admin
│   ├── subscription/guards (FREE_MONTHLY_LIMIT 25)
│   ├── seo/config
│   └── utils/url + rate-limit
├── stores/userStore.ts (Session typed, no any)
└── proxy.ts (gates dashboard/library/generate/settings + all /api except health/callback)

supabase/
├── migrations/20260610000000_initial_schema.sql
├── migrations/20260619000001_align_schema.sql
└── seed.sql (5 templates)
```

Redirects: `/projects` → `/library` (`src/app/projects/page.tsx:3`), `/voice-training` → `/settings`.

---

## Security Model — Honest Tenant

- **Single-tenant** — every row has `user_id` or `project_id → projects.user_id`; RLS `USING (auth.uid()=user_id)` on users, projects, social, payments (`migrations:23`); voice/content via `project_id IN (SELECT id FROM projects WHERE user_id=auth.uid())`.
- **No multi-tenant orgs** — not claimed; `ADMIN_USER_IDS` only for `/api/analytics POST` and `/api/ai/balance` premium view (`analytics:89`).
- **Auth** — `proxy.ts:30` `supabase.auth.getUser()` on every protected route + all APIs except health/callback; `server.ts:4` uses `next/headers` cookies; `admin.ts:3` service_role `autoRefreshToken:false`.
- **Secrets** — no `any`, no hard-coded keys, no `localStorage` for sensitive data (grep 0), `.env.example` lists all vars without values, health never echoes values.
- **Payments** — webhook HMAC `SHA-256(rawBody+secret)` compare `x-nowpayments-sig` (`webhook:15`), `nowpayments_id` unique prevents double credit.
- **Compliance** — `BANNED_TERMS` 17 phrases (`compliance.ts:1`), checked on generated output (`content-generation:153`).

---

## Quick Start

```bash
npm install
cp .env.example .env.local
# fill: OPENROUTER_API_KEY* + Supabase URL/keys + NowPayments + ADMIN_USER_IDS + NEXT_PUBLIC_APP_URL
# Run SQL in supabase/migrations/ against Supabase SQL editor (or supabase db push)
npm run dev   # http://localhost:3000
npm run lint  # 0 errors
npm run build # 0 errors, 33 routes
```

Open `http://localhost:3000` — hero → Sign In → Dashboard checklist → Generate.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENROUTER_API_KEY` | Yes | Premium AI key — paid-tier gens (auto-degrades if empty) |
| `OPENROUTER_API_KEY_FREE` | No (falls back to premium) | Free-tier key — free 25/mo gens |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | service_role (admin client, never exposed) |
| `NOWPAYMENTS_API_KEY` | No* | `np_...` — create invoices |
| `NOWPAYMENTS_IPN_SECRET` | No* | `np_secret_...` — webhook HMAC |
| `ADMIN_USER_IDS` | No | comma user IDs for premium balance view |
| `NEXT_PUBLIC_APP_URL` | No | canonical URL, auto-detected on Vercel via `src/lib/utils/url.ts:1` |

\* Optional in dev, required in prod for payments.

Health shows missing vars without leaking values: `curl /api/health`.

---

## For Teams — Hardening Review / Sprint

Want this stack hardened for your team’s scale?

- **Review:** RLS audit, rate-limit Redis migration, webhook outbox, composite indexes, load test generate, Threat model.
- **Sprint:** 1-week — team switch (orgs + members), audit log, export + webhooks, admin panel, e2e Playwright.

Reach via GitHub issues or dashboard support — avg reply <24h.

---

## Built By

Single founder, narrow scope, trust infrastructure. Every fix is a hire signal: `src/lib/ai/content-generation.ts:151` fence strip, `src/proxy.ts:36` health exempt, `src/lib/ai/router.ts:27` credits fix, `src/app/library/page.tsx:149` export, `src/components/dashboard/WelcomeHeader.tsx:14` DB checklist. PRs welcome.

MIT

