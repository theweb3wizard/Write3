import { getAppUrl } from "@/lib/utils/url";

const appUrl = getAppUrl();

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Write3",
  url: appUrl,
  logo: `${appUrl}/icon.svg`,
  description:
    "Free browser-local release drafting for Web3 communities. AI workspace paused.",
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
    "Build editable Web3 release drafts with supplied facts, sources and limitations. No live AI; AI workspace paused.",
  offers: [
    { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free browser-local Release Draft Desk" },
  ],
  featureList: [
    "Editable release drafts from supplied facts and limitations",
    "Selected risk-language keyword warnings; not legal clearance",
    "X and Discord template outputs",
    "Manual copy/download after editorial review",
    "Free browser-local release draft desk",
    "New paid credit purchases are temporarily unavailable",
    "AI workspace, account registration and external publishing paused",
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
    "Prepare Web3 announcement drafts for X and Discord with a free browser-local release desk. AI workspace and paid purchases temporarily paused. Human review required.",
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
    "Web3 release note announcement template",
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
