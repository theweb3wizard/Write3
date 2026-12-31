import Link from "next/link";
import { Sparkles, ArrowRight, Check } from "lucide-react";

// Extractable 40-60 word definition blocks for AI citation
const definition = "Write3 helps Web3 teams turn project updates into channel-specific drafts. Start with your own facts and writing samples, choose a format, review the draft and copy it to your community or publish to Discord using a connected webhook. Try the free Release Draft Desk now; new credit purchases are temporarily unavailable.";

const features = [
  { title: "Reusable Brand Voice", description: "Add several writing samples you have permission to use. Write3 analyzes tone, vocabulary and patterns to create a reusable profile you can select when generating a draft." },
  { title: "Risk-Language Review", description: "Drafts are checked for selected phrases such as 'guaranteed returns', 'passive income', or 'price prediction'. Keyword warnings help review wording; they cannot verify facts or determine legal compliance." },
  { title: "Discord Publishing", description: "Connect a Discord webhook and publish a reviewed draft from the editor. Copy content for the other channels." },
  { title: "Channel-Specific Drafts", description: "Choose a format for Twitter/X, Discord, Reddit, Telegram, Farcaster, blogs or newsletters. The AI is prompted to follow channel conventions; review formatting before publishing." },
  { title: "Credit Purchases Paused", description: "New purchases are temporarily paused while payment processing is verified." },
  { title: "Voice Profile Library", description: "Keep reusable writing profiles across your projects and select the relevant profile for each draft." },
];

const stats = [
  { value: "7", label: "Supported draft formats" },
  { value: "25", label: "Free generations per 30-day period" },
  { value: "1", label: "Credit per paid generation" },
  { value: "$0", label: "Free-tier plan price" },
];

const platforms = ["Twitter/X", "Discord", "Reddit", "Telegram", "Farcaster", "Blog", "Newsletter"];

const comparisonData = [
  { feature: "Voice profile", write3: true, review: "Choose samples" },
  { feature: "Risk-language keyword checks", write3: true, review: "Verify claims" },
  { feature: "Channel-specific draft prompts", write3: true, review: "Check formatting" },
  { feature: "Discord webhook publishing", write3: true, review: "Approve draft" },
  { feature: "Web3 project context", write3: true, review: "Supply facts" },
  { feature: "Thread and post drafting", write3: true, review: "Edit as needed" },
  { feature: "Reusable templates", write3: true, review: "Select format" },
  { feature: "Free release draft desk", write3: true, review: "Review the source" },
];

const faqs = [
  { q: "What is Write3 and who is it for?", a: "Write3 is an AI writing assistant for Web3 community managers, DAO contributors and marketing teams. It combines project context, voice profiles, and channel-specific drafting prompts. You review and fact-check the result before publishing." },
  { q: "How does a writing voice profile work?", a: "Add writing samples you have permission to use. Write3 creates a profile describing tone, vocabulary, sentence structure, emoji usage and technical depth. Select that profile when drafting; generated text may still need editing." },
  { q: "Can Write3 establish legal compliance for regulated content?", a: "No. Write3 flags selected phrases in generated text, such as 'guaranteed returns' and 'price prediction'. It does not verify factual claims, assess legal obligations or replace professional review. Always have appropriate reviewers approve regulated communications." },
  { q: "What platforms does Write3 support?", a: "Choose one draft format at a time for Twitter/X, Discord, Reddit, Telegram, Farcaster, blog posts or newsletters. Channel-specific prompts guide the draft; check its length, links and formatting yourself." },
  { q: "How does Write3 pricing work?", a: "The free tier is designed for 25 generations per 30-day period. Paid credit packs are priced at $10 for 100 credits or $35 for 500 credits, before provider and network fees. New purchases are temporarily unavailable." },
  { q: "Can I publish directly from Write3?", a: "Discord is the direct publishing integration. Connect your Discord webhook in Settings, review the draft, then publish from the editor. Copy drafts to other platforms manually." },
  { q: "What AI models power Write3?", a: "Write3 uses OpenRouter to route generation requests to configured model providers. Model availability, speed and output quality may vary. Never include secrets or confidential material in your prompts or writing samples." },
  { q: "Do I need a recurring subscription?", a: "No. The current paid credit packs are designed as one-time purchases. Credits are stored in the account balance and are not subject to the free quota reset." },
];

const faqSchema = {
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const howToSchema = {
  "@context": "https://schema.org", "@type": "HowTo", name: "How to Prepare Web3 Content Drafts",
  description: "Train Write3 on your brand voice and generate draft content with risk-language checks for any platform in three steps.",
  step: [
    { "@type": "HowToStep", position: 1, name: "Create a Voice Profile", text: "Add writing samples you have permission to use. Write3 creates a reusable tone and style profile." },
    { "@type": "HowToStep", position: 2, name: "Generate and Review", text: "Choose a format and provide your topic and facts. Review the generated draft, including selected keyword warnings." },
    { "@type": "HowToStep", position: 3, name: "Publish or Save to Library", text: "Review and publish through a connected Discord webhook or copy drafts to another platform." },
  ],
};

export default function LandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      
      <div className="min-h-screen bg-deep-space font-sans">
        {/* Navigation */}
        <header className="border-b border-card-border bg-card/20 backdrop-blur-md sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <span className="text-xl font-bold text-white inline-flex items-center gap-2">Write3<span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/20">Beta</span></span>
            <div className="flex items-center gap-4">
              <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition">Sign In</Link>
              <Link href="/auth/login" className="inline-flex items-center gap-2 rounded-lg bg-gradient-premium px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity">
                Start Free
              </Link>
            </div>
          </div>
        </header>

        {/* Hero — definition block front-loaded for AI extraction */}
        <section className="max-w-5xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-electric-indigo/10 border border-electric-indigo/20 text-sm text-electric-indigo mb-8">
            <Sparkles className="h-4 w-4" />
            AI Drafting for Web3 Teams
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Turn a Project Update into a Draft.<br />
            <span className="text-gradient">Review. Then Publish.</span>
          </h1>

          <p className="text-lg text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            {definition}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/auth/login" className="inline-flex items-center gap-2 rounded-xl bg-gradient-premium px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity">
              Start Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/preview" className="inline-flex items-center gap-2 rounded-xl border border-card-border px-6 py-3 text-sm font-semibold text-gray-300 hover:text-white hover:border-gray-500/30 transition">
              Try the free draft desk
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="px-3 py-1.5 rounded-full bg-success/10 border border-success/20 text-xs text-success">Keyword Warnings</span>
            <span className="px-3 py-1.5 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 text-xs text-neon-cyan">Voice Profiles</span>
            <span className="px-3 py-1.5 rounded-full bg-electric-indigo/10 border border-electric-indigo/20 text-xs text-electric-indigo">Discord Publishing</span>
            <span className="px-3 py-1.5 rounded-full bg-warning/10 border border-warning/20 text-xs text-warning">Purchases paused</span>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {platforms.map((p) => (
              <span key={p} className="px-3 py-1.5 rounded-full bg-card border border-card-border text-xs text-gray-400">{p}</span>
            ))}
          </div>
        </section>

        {/* Product configuration */}
        <section className="max-w-7xl mx-auto px-4 pb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-card-border bg-card p-5 text-center">
                <p className="text-3xl font-bold text-electric-indigo mb-1">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Draft workflow and reviewer responsibilities */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <h2 className="text-2xl font-bold text-white text-center mb-2">What Write3 Does. What You Review.</h2>
          <p className="text-gray-400 text-center max-w-xl mx-auto mb-8 text-sm">Keep your facts, tone and editorial decisions in your hands while the tool prepares the draft.</p>
          <div className="rounded-xl border border-card-border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-card-border bg-card/50">
                  <th className="text-left p-4 text-white font-semibold">Feature</th>
                  <th className="text-center p-4 text-neon-cyan font-semibold w-28">Write3</th>
                  <th className="text-center p-4 text-gray-500 font-semibold w-28">Your review</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, i) => (
                  <tr key={i} className="border-b border-card-border/50">
                    <td className="p-4 text-gray-400">{row.feature}</td>
                    <td className="p-4 text-center">
                      {row.write3 === true ? <Check className="h-4 w-4 text-success mx-auto" /> : <span className="text-gray-500">{row.write3}</span>}
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-gray-400">{row.review}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-7xl mx-auto px-4 pb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-4">Built for Web3 Communities</h2>
          <p className="text-gray-400 text-center max-w-xl mx-auto mb-12 text-sm">Drafting prompts for DeFi, NFTs, DAOs and blockchain communities.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-card-border bg-card p-6 hover:border-electric-indigo/30 transition">
                <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-5xl mx-auto px-4 pb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-4">Three Steps to Better Web3 Content</h2>
          <p className="text-gray-400 text-center max-w-xl mx-auto mb-12">Clone your voice. Review flagged wording. Publish when ready.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-electric-indigo/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-bold text-electric-indigo">1</span>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Create a Voice Profile</h3>
              <p className="text-sm text-gray-400">Add writing samples you have permission to use. Save a profile describing your tone and style.</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-electric-indigo/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-bold text-electric-indigo">2</span>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Generate and Review</h3>
              <p className="text-sm text-gray-400">Choose a format, add project facts, and review the draft and keyword warnings.</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-electric-indigo/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-bold text-electric-indigo">3</span>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Post or Save</h3>
              <p className="text-sm text-gray-400">Publish a reviewed draft to a connected Discord webhook or copy it to other channels.</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 pb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-4">Frequently Asked Questions</h2>
          <p className="text-gray-400 text-center max-w-xl mx-auto mb-12">Everything you need to know about Write3.</p>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details key={faq.q} className="rounded-xl border border-card-border bg-card p-5 group">
                <summary className="text-sm font-semibold text-white cursor-pointer list-none flex items-center justify-between">
                  {faq.q}
                  <span className="text-gray-500 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="text-sm text-gray-400 mt-3 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-5xl mx-auto px-4 pb-20">
          <div className="rounded-2xl border border-card-border bg-card p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-electric-indigo/5 via-transparent to-neon-cyan/5 pointer-events-none" />
            <div className="relative">
              <h2 className="text-3xl font-bold text-white mb-4">Your Voice. Your Editorial Control.</h2>
              <p className="text-gray-400 max-w-lg mx-auto mb-8">Start with the free plan. New credit purchases are temporarily unavailable. Try the free draft desk.</p>
              <Link href="/auth/login" className="inline-flex items-center gap-2 rounded-xl bg-gradient-premium px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity">
                Start Free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-card-border py-8">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">Write3 — AI writing assistant for Web3 teams</span>
            <div className="flex gap-4 text-sm text-gray-500">
              <Link href="/about" className="hover:text-white transition">About</Link>
              <Link href="/use-cases" className="hover:text-white transition">Use Cases</Link>
              <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
              <Link href="/terms" className="hover:text-white transition">Terms</Link>
              <Link href="/pricing" className="hover:text-white transition">Pricing</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
