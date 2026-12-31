import type { Metadata } from "next";

export const metadata: Metadata = {alternates: {canonical: "/pricing"},
  title: "Pricing",
  description:
    "New paid credit purchases are temporarily unavailable. Existing credit records are retained; AI generation is also paused.",
  openGraph: {
    title: "Write3 Pricing — Purchases Temporarily Paused.",
    description:
      "New credit purchases are temporarily unavailable. Free Release Draft Desk available.",
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
