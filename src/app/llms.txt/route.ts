import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/utils/url";

export async function GET() {
  const appUrl = getAppUrl();

  const content = `# Write3 — AI Writing Assistant for Web3 Content

Write3 offers a free browser-local Release Draft Desk for Web3 project updates. Its AI workspace, new registrations, external publishing and paid purchases are temporarily paused. Existing accounts can access saved content and account controls.

## Planned AI workspace features (paused)

- Voice profiles: analyze writing samples you have permission to use; save a tone and style profile for reuse. No measured tone accuracy is claimed.
- Supported draft formats: Twitter/X, Discord, Reddit, Telegram, Farcaster, blog and newsletter. Select one format per generation.
- Review support: check selected words in generated text, including phrases such as "guaranteed returns". Keyword checks cannot establish regulatory compliance or verify facts.
- Direct publishing: Discord via a connected webhook only. Copy drafts to other platforms.
- Content library: save, search, filter and export drafts.
- User-controlled editorial review: check dates, metrics, statements, links and formatting before publication.

## Free Release Draft Desk

- No login required: ${appUrl}/preview. Local templates turn project facts, observed results, limitations and a source link into an editable draft. Not live AI generation or fact checking.

## Pricing

New paid credit purchases are temporarily unavailable while payment processing is verified. The prices below describe planned packs, not an active checkout. AI generation is paused too.

- Free: Release Draft Desk available; planned 25 AI generations per 30-day period currently paused.
- Starter: $10 for 100 paid generation credits, before fees.
- Creator: $35 for 500 paid generation credits, before fees.
- Designed as one-time prepaid credit packs, not recurring subscriptions. Payment in USDC on Solana via NOWPayments once verified.
- A paid generation uses one credit. Free quota resets are separate from purchased balances.

## Technology and limitations

Next.js, React and TypeScript; Supabase authentication and storage; OpenRouter-configured models; NOWPayments integration. Model availability and output quality can vary. Do not include secrets or confidential material in writing samples and prompts. Payment availability depends on provider configuration and verification. No speed, customer savings, accuracy, legal-compliance, or revenue guarantee.

## Links

- Website: ${appUrl}
- Sign in: ${appUrl}/auth/login
- Pricing: ${appUrl}/pricing
- Use cases: ${appUrl}/use-cases
- About: ${appUrl}/about
- Privacy: ${appUrl}/privacy
- Terms: ${appUrl}/terms
- Refund policy: ${appUrl}/refund
- Source: https://github.com/theweb3wizard/Write3
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
