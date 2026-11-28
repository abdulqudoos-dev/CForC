import type { Metadata } from "next";
import { Pricing, Faq, FinalCta } from "@/components/marketing/sections";

export const metadata: Metadata = {
  title: "Pricing — Free CV Builder, Weekly Pass or Lifetime",
  description: "Build and download your CV free. Upgrade to a $7 weekly Job Hunt Pass or $89 lifetime for unlimited AI tailoring and cover letters. Cancel in one click.",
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
