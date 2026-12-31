import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "New paid credit purchases are temporarily unavailable. Existing credits and free usage remain available.",
  openGraph: {
    title: "Write3 Pricing — Pay Once. Create Forever.",
    description:
      "New credit purchases are temporarily unavailable. Free plan remains available.",
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
