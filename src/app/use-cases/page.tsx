import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { ArrowRight, MessageCircle, BookOpen, Shield, Users, Megaphone, FileCode } from "lucide-react";

export const metadata: Metadata = {alternates: {canonical: "/use-cases"},
  title: "Use Cases",
  description: "Explore possible Web3 team workflows with Write3's AI writing assistant for technical documentation, community updates, governance proposals, and educational content. Built for DeFi, DAOs, NFT projects, and crypto protocols.",
};

const useCases = [
  {
    icon: Megaphone,
    title: "Community Updates & Announcements",
    description: "Draft weekly reports, milestone announcements and ecosystem news using supplied facts and a saved voice profile. Choose Discord, Twitter or Reddit as the draft format, then review the result.",
    highlights: [
      "Draft multi-platform announcements from a single input",
      "Maintain consistent brand voice across Discord, Twitter, and Telegram",
      "Review selected risk-language keyword warnings",
    ],
  },
  {
    icon: FileCode,
    title: "Technical Documentation & Release Notes",
    description: "Generate clear protocol documentation, integration guides, and release notes with consistent technical terminology. Use a saved style profile and supplied technical specifications; verify every detail before publishing.",
    highlights: [
      "Create developer tutorials and integration guides from technical specs",
      "Generate consistent changelogs and release announcements",
      "Maintain your project's unique technical communication style",
    ],
  },
  {
    icon: BookOpen,
    title: "Educational Content & Tutorials",
    description: "Create beginner-friendly guides that onboard new users to your protocol or platform. Write3 breaks down complex Web3 concepts into accessible, well-structured educational content — review with appropriate human experts before publication.",
    highlights: [
      "Draft explainers for DeFi protocols, NFT mechanics, and DAO governance",
      "Create structured educational series across blog, Twitter, and newsletter",
      "Generate quiz questions and learning assessments for community education",
    ],
  },
  {
    icon: Users,
    title: "Governance Proposals & DAO Communications",
    description: "Draft clear, structured governance proposals, voting rationales, and community discussion documents. Write3 helps with formatting and clarity while human authors maintain responsibility for accuracy and strategic direction.",
    highlights: [
      "Draft improvement proposals (WIP, ZIP, and custom formats)",
      "Create voting summaries and rationale documents",
      "Generate treasury management reports and budget proposals",
    ],
  },
  {
    icon: Shield,
    title: "Reviewing Financial Language",
    description: "For financial and regulated topics, the editor flags selected words and phrases in generated text, such as 'guaranteed returns' or 'price prediction'. It cannot identify all risks or establish legal compliance. Have qualified reviewers approve the content.",
    highlights: [
      "Selected keyword review of generated text",
      "Verify all claims before publishing",
      "Warnings for internal review",
    ],
  },
  {
    icon: MessageCircle,
    title: "Multi-Platform Content Operations",
    description: "For teams preparing updates across Discord, Twitter, Reddit, Telegram and Farcaster, choose a draft format for one channel at a time, using the same supplied topic and project context.",
    highlights: [
      "Seven selectable draft formats",
      "Channel-specific prompts; review formatting",
      "Save drafts to library, publish to Discord with one click",
    ],
  },
];

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-deep-space font-sans">
      <header className="border-b border-card-border bg-card/20 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <nav className="hidden md:flex items-center gap-6 ml-12">
            <Link href="/use-cases" className="text-sm text-electric-indigo font-medium">Use Cases</Link>
            <Link href="/pricing" className="text-sm text-gray-400 hover:text-white transition">Pricing</Link>
            <Link href="/about" className="text-sm text-gray-400 hover:text-white transition">About</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-electric-indigo/10 border border-electric-indigo/20 text-sm text-electric-indigo mb-6">
            <Shield className="h-4 w-4" />
            AI Drafting for Web3 Teams
          </div>
          <p role="status" className="text-warning text-sm mb-4">AI workspace examples below describe planned functionality. New AI generation, registration and publishing are paused; use the free Release Draft Desk.</p><h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Web3 Content, <span className="text-gradient">Ready for Review</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Write3 is an AI writing assistant for Web3 content creators. Prepare channel-specific drafts for Twitter, Discord, Reddit, Telegram, and blogs — with built-in risky-language keyword checks. Every output requires human review before publication.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {useCases.map((uc) => {
            const Icon = uc.icon;
            return (
              <div key={uc.title} className="rounded-xl border border-card-border bg-card p-6 hover:border-electric-indigo/30 transition">
                <div className="p-2.5 rounded-lg bg-electric-indigo/10 w-fit mb-4">
                  <Icon className="h-5 w-5 text-electric-indigo" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{uc.title}</h3>
                <p className="text-sm text-gray-400 mb-4 leading-relaxed">{uc.description}</p>
                <ul className="space-y-1.5">
                  {uc.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-500">
                      <span className="text-electric-indigo mt-0.5">&#8226;</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <div className="rounded-2xl border border-card-border bg-card p-10 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-3">Voice Profiles + Editorial Review</h2>
            <p className="text-gray-400 mb-6">
              Train Write3 on 3-5 writing samples and every generation matches your brand voice — screened for selected risky phrases. Always verify facts and review before publishing.
            </p>
            <Link
              href="/preview"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-premium px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Start Creating Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
