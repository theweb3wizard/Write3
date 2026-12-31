"use client";

import MarketingLayout from "@/components/layout/MarketingLayout";
import { Check, Zap, Shield } from "lucide-react";
import { useRouter } from "next/navigation";

const packs = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    description: "The public Release Draft Desk is free. AI workspace is paused.",
    credits: 25,
    tier: "free",
    features: [
      "AI workspace planned quota (paused)",
      "Seven selectable draft formats",
      "Writing profiles and templates",
    ],
    cta: "Open free Draft Desk",
    popular: false,
  },
  {
    name: "Starter",
    price: "$10",
    period: "one-time",
    description: "For occasional posts and testing the waters.",
    credits: 100,
    tier: "starter",
    features: [
      "100 content generations",
      "Seven selectable draft formats",
      "Brand voice training",
      "Purchased balance is separate from the free quota",
    ],
    cta: "Buy 100 Credits",
    popular: false,
  },
  {
    name: "Creator",
    price: "$35",
    period: "one-time",
    description: "Best value for regular content creators.",
    credits: 500,
    tier: "creator",
    features: [
      "500 content generations",
      "Same drafting features as Starter",
      "Paid AI models when available",
      "Best value — 7¢ per generation",
    ],
    cta: "Buy 500 Credits",
    popular: true,
  },
];

const pricingFaqs = [
  { q: "How does Write3 credit pricing work?", a: "Write3 uses prepaid credits instead of subscriptions. AI workspace free quota is temporarily paused. Planned packs are $10 for 100 credits and $35 for 500 before fees. Purchases are currently paused." },
  { q: "Can I pay with a credit card?", a: "New credit purchases are temporarily unavailable. Existing credit records are retained; AI generation is paused." },
  { q: "What happens when I run out of credits?", a: "You keep your account and generated content. New credit purchases are temporarily unavailable." },
  { q: "Is there a discount for buying more credits?", a: "The Creator pack (500 credits for $35) is the best value at $0.07 per generation, compared to $0.10 per generation in the Starter pack." },
];

const pricingFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: pricingFaqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function PricingPage() {
  const router = useRouter();

  const handleFree = () => {
    router.push("/preview");
  };

  return (
    <MarketingLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingFaqSchema) }} />
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Credit Purchases <br />
            <span className="text-gradient">Temporarily Paused.</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            New credit purchases are temporarily unavailable while we verify payment processing. Existing credit records are retained; AI generation is paused.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {packs.map((pack) => (
            <div
              key={pack.name}
              className={`relative rounded-xl border p-6 flex flex-col ${
                pack.popular
                  ? "border-electric-indigo/50 bg-electric-indigo/5 scale-105"
                  : "border-card-border bg-card"
              }`}
            >
              {pack.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-premium text-xs font-semibold text-white whitespace-nowrap">
                  Best Value
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-1">{pack.name}</h3>
                <p className="text-sm text-gray-500">{pack.description}</p>
              </div>

              <div className="mb-2">
                <span className="text-4xl font-bold text-white">{pack.price}</span>
                <span className="text-gray-500 text-sm ml-1">{pack.period}</span>
              </div>

              <p className="text-sm text-electric-indigo mb-6 font-medium">
                {pack.credits.toLocaleString()} credits
              </p>

              {pack.tier === "free" ? (
                <button
                  onClick={handleFree}
                  className="w-full mb-6 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer border border-card-border text-gray-400 hover:text-white hover:border-gray-500/30"
                >
                  {pack.cta}
                </button>
              ) : (
                <button
                  disabled
                  aria-disabled="true"
                  className={`w-full mb-6 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 ${
                    pack.popular
                      ? "bg-gradient-premium text-white hover:opacity-90"
                      : "bg-card-border/50 text-gray-300 hover:text-white hover:bg-card-border"
                  }`}
                >
                  <Zap className="h-4 w-4" />
                  Purchases paused
                </button>
              )}

              <ul className="space-y-3 flex-1">
                {pack.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                    <Check className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-success/20 bg-success/5 mb-8">
            <Shield className="h-5 w-5 text-success" />
            <div className="text-left">
              <p className="text-sm font-semibold text-white">USDC checkout paused</p>
              <p className="text-xs text-gray-500">New purchases are not being accepted.</p>
            </div>
          </div>
        </div>
        {/* FAQ */}
        <div className="max-w-2xl mx-auto mt-20">
          <h2 className="text-2xl font-bold text-white text-center mb-8">Pricing FAQ</h2>
          <div className="space-y-4">
            {pricingFaqs.map((faq) => (
              <details key={faq.q} className="rounded-xl border border-card-border bg-card p-5 group">
                <summary className="text-sm font-semibold text-white cursor-pointer list-none flex items-center justify-between">
                  {faq.q}
                  <span className="text-gray-500 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="text-sm text-gray-400 mt-3 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </MarketingLayout>
  );
}
