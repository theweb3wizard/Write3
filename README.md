# Write3 — AI Writing Assistant for Web3

Write3 is a beta drafting workspace for Web3 community managers, DAO contributors, and small marketing teams. Turn supplied project facts into a draft in a selected format, using optional reusable writing voice profiles. Review the output, save it to your library, and copy it to another platform or publish to a connected Discord webhook.

**What it is not:** a verified content compliance checker, a research engine, or a guarantee of accurate facts, tone, speed, savings or engagement. Review generated text, links, metrics and claims before publication.

## Core workflow

1. Create an account and project with its relevant context.
2. Add writing samples you have permission to use and save a voice profile.
3. Choose a channel and template. Provide a topic and verified facts.
4. Generate a draft. Review wording, accuracy, formatting and selected keyword warnings.
5. Save, edit, copy or export the draft. Discord publishing requires your own configured webhook.

Seven selectable formats: Twitter/X, Discord, Reddit, Telegram, Farcaster, blog and newsletter. Each generation targets one selected format, not every channel simultaneously. Only Discord supports direct publishing.

## Design and code

| Capability | Source |
|---|---|
| Reusable writing profile | `src/app/api/voice-profile/route.ts` |
| Channel prompts and generated output review | `src/lib/ai/content-generation.ts`, `src/lib/ai/compliance.ts` |
| Content library and search | `src/app/api/content/route.ts`, `src/app/library/page.tsx` |
| Discord webhook publishing | `src/app/api/publish/discord/route.ts` |
| Server-side generation reservation | `src/app/api/generate/route.ts` |
| NOWPayments invoice and verified callback | `src/app/api/payments/`, `src/lib/payments/ipn.ts` |
| Atomic credit settlement + grants | `supabase/migrations/20261231000000_payment_integrity.sql` |

Next.js 16, React 19, TypeScript, Supabase Auth/PostgreSQL, OpenRouter-configured models, Tailwind, and Vercel deployment configuration. Model access, latency and quality depend on configured services. In-memory request limits do not establish distributed spend controls.

## Pricing configuration

- Free: up to 25 generations per 30-day period.
- Starter: $10 for 100 paid generation credits, before fees.
- Creator: $35 for 500 paid generation credits, before fees.

The two one-time credit packs share the drafting feature set. The intended payment method is USDC on Solana via NOWPayments; provider fees and eligibility apply. Purchased balances are separate from the free quota reset. Real checkout must remain unavailable until the launch checks below pass.

## Local development

Requires Node.js 22.18+ (tested with Node 24), npm, a configured Supabase staging project and appropriate service credentials. Copy `.env.example` to a local ignored environment file and populate only authorized test credentials. Never commit API keys, service role keys or IPN secrets. Do not use live user data or create real payments for development.

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```

The tests exercise provider-signature fixtures, malformed/altered payloads, expected-order matching, duplicate settlement, quota reservations, and database grants through a local PostgreSQL-compatible engine. Local HTTP smoke after a build uses a mock service; see the release notes for environment setup.

See [RELEASE-READINESS.md](RELEASE-READINESS.md) for evidence, limitations, staged migration and provider sandbox launch gates. Passing these checks locally does not establish production readiness or buyer demand.

Built by [The Web3 Wizard](https://github.com/theweb3wizard).
