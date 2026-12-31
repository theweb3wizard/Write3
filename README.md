# Write3 — AI Writing Assistant for Web3

Write3’s public Release Draft Desk is available without login. The separate AI workspace is in maintenance. It is designed as a beta drafting workspace for Web3 community managers, DAO contributors, and small marketing teams. Turn supplied project facts into a draft in a selected format, using optional reusable writing voice profiles. Review the output, save it to your library, and copy it to another platform or publish to a connected Discord webhook.

**What it is not:** a verified content compliance checker, a research engine, or a guarantee of accurate facts, tone, speed, savings or engagement. Review generated text, links, metrics and claims before publication.

## Planned AI workspace workflow (currently paused)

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
| Existing generation endpoint (quota integrity repair pending) | `src/app/api/generate/route.ts` |
| Payment endpoint (new invoices paused) | `src/app/api/payments/` |

Next.js 16, React 19, TypeScript, Supabase Auth/PostgreSQL, OpenRouter-configured models, Tailwind, and Vercel deployment configuration. Model access, latency and quality depend on configured services. In-memory request limits do not establish distributed spend controls.

## Planned pricing configuration (checkout and AI generation paused)

- Free: up to 25 generations per 30-day period.
- Starter: $10 for 100 paid generation credits, before fees.
- Creator: $35 for 500 paid generation credits, before fees.

The two one-time credit packs share the drafting feature set. The intended payment method is USDC on Solana via NOWPayments; provider fees and eligibility apply. Purchased balances are separate from the free quota reset. Real checkout must remain unavailable until the launch checks below pass.

## Local development

Requires Node.js 22.18+ (tested with Node 24), npm, a configured Supabase staging project and appropriate service credentials. Configure an ignored local environment file using only authorized test credentials. Never commit API keys, service role keys or IPN secrets. Do not use live user data or create real payments for development.

```sh
npm ci
node --test tests/release-draft.test.mjs
npm run lint
npm run build
npm run dev
```

The tests exercise the accountless Release Draft Desk templates, valid HTTPS links and preservation of source facts and limitations.

See the separate [payment integrity draft PR](https://github.com/theweb3wizard/Write3/pull/1) for the repair candidate and staged migration/provider sandbox gates. Passing these checks locally does not establish production readiness or buyer demand.

Built by [The Web3 Wizard](https://github.com/theweb3wizard).

## Public Release Draft Desk

`/preview` is a free, accountless, browser-local structured release draft editor: project update, observed evidence, limitation and public HTTPS source. The example comes from [Bursar Recovery](https://github.com/theweb3wizard/Bursar/blob/main/recovery/CASE.md). It is not AI-generated and does not transmit draft content. Run `node --test tests/release-draft.test.mjs` for deterministic template tests. **New paid credit purchases, registration, AI generation, voice training and external publishing are paused. Existing accounts can sign in to access saved content and account controls.** The payment-integrity candidate is separate and needs isolated staging verification before integration or any schema changes.

### Maintenance boundaries
This is an application/API maintenance gate, not a change to production Supabase grants or its signup settings. Direct Supabase account creation and credit-table write exposure must be reviewed and corrected in isolated staging before relaunch. Existing balances require reconciliation; do not treat them as verified. No live database changes in this release.

## Payment repair candidate (draft; not production)

This branch includes tested settlement and credit reservation changes, but does not enable them by default. `WRITE3_ENABLE_CHECKOUT` and `WRITE3_ENABLE_SETTLEMENT` both default to false, and the public AI workspace maintenance gates remain in force. Do not merge before review of [RELEASE-READINESS.md](RELEASE-READINESS.md) and isolated staging. Run `npm test`; the payment SQL uses a local PostgreSQL engine, no real records.
