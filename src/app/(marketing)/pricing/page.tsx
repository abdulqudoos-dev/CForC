import type { Metadata } from "next";
import { Pricing, Faq, FinalCta } from "@/components/marketing/sections";

export const metadata: Metadata = {
  title: "Pricing — 3 CVs Free, Then From $12/Month",
  description: "Build your first 3 CVs free with every feature. Then unlock unlimited CVs, cover letters and tailoring with Premium for $15/month or $144/year (save 20%). Cancel anytime.",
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
