import { getAppUrl } from "@/lib/utils/url";

const appUrl = getAppUrl();

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Write3",
  url: appUrl,
  logo: `${appUrl}/icon.svg`,
  description:
    "AI writing assistant for Web3 communities with reusable voice profiles, channel-specific drafts and keyword warnings for human review.",
  sameAs: [
    "https://github.com/theweb3wizard/Write3",
  ],
};

export const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Write3",
  operatingSystem: "Web",
  applicationCategory: "WebApplication",
  description:
    "Generate Web3 drafts using reusable voice profiles and channel prompts; check selected risk-language keywords and review before publishing.",
  offers: [
    { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free — 25 generations per 30-day period" },
    { "@type": "Offer", price: "10", priceCurrency: "USD", description: "Starter — 100 credits, one-time" },
    { "@type": "Offer", price: "35", priceCurrency: "USD", description: "Creator — 500 credits, 7¢/gen" },
  ],
  featureList: [
    "Reusable writing voice profile from samples",
    "Selected risk-language keyword warnings; not legal clearance",
    "Channel-specific drafting prompts (Twitter, Discord, Reddit, Telegram, Blog, Newsletter)",
    "One-click publish to Discord via webhook",
    "USDC on Solana payments — no credit card needed",
    "One-time prepaid credit packs",
    "Voice profile library across projects",
  ],
};

export function faqSchema(questions: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function howToSchema(steps: { name: string; text: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Generate Web3 Content with AI Voice Cloning",
    description: "Train Write3 on your brand voice and generate draft content with keyword warnings for any platform in three steps.",
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export const defaultMetadata = {
  description:
    "Write3 clones your brand voice and generates Web3 drafts for Twitter, Discord, and Reddit. Pay with USDC on Solana. Risk-language keyword checks. Human review required.",
  keywords: [
    "Web3 content generator",
    "AI writing tool for crypto",
    "crypto content creation platform",
    "AI voice clone for Web3",
    "AI writing with keyword warnings",
    "crypto content review",
    "crypto Twitter thread generator",
    "Discord announcement generator",
    "Reddit post generator for crypto",
    "DeFi content marketing tool",
    "DAO communication tool",
    "NFT project content generator",
    "USDC payment content tool",
    "Solana content generator",
    "blockchain content creation",
    "crypto community management tool",
    "AI drafts for human review",
    "Web3 marketing automation",
    "token launch announcement tool",
    "crypto newsletter generator",
  ],
};

export const siteTitle = "Write3 | AI Writing Assistant for Web3 Content";
