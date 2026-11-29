import type { Metadata } from "next";
import { Pricing, Faq, FinalCta } from "@/components/marketing/sections";

export const metadata: Metadata = {
  title: "Pricing — 3 CVs Free, Then $15 Once",
  description: "Build your first 3 CVs free with every feature. Then unlock unlimited CVs, cover letters and tailoring with Premium for $15 one time — no subscription.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <div className="pt-6" />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
