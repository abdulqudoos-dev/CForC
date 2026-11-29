import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Sparkles, Upload, Zap } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { HeroVisual } from "@/components/marketing/HeroVisual";
import {
  AtsMarquee,
  Comparison,
  CoverLetterSplit,
  Eyebrow,
  Faq,
  FAQS,
  FeatureBento,
  FinalCta,
  HowItWorks,
  Pricing,
  TemplateShowcase,
} from "@/components/marketing/sections";
import { JsonLd } from "./JsonLd";
import { SITE } from "@/lib/utils";

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareApplication",
              name: SITE.name,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              url: SITE.url,
              description: SITE.tagline,
              offers: [
                { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
                { "@type": "Offer", name: "Premium (monthly)", price: "15", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "15", priceCurrency: "USD", billingDuration: "P1M", unitCode: "MON" } },
                { "@type": "Offer", name: "Premium (yearly)", price: "144", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "144", priceCurrency: "USD", billingDuration: "P1Y", unitCode: "ANN" } },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
            { "@type": "Organization", name: SITE.name, url: SITE.url },
          ],
        }}
      />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_0%,#000,transparent)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <Eyebrow>
              <span className="grid size-5 place-items-center rounded-full bg-brand text-white">
                <Sparkles className="size-3" />
              </span>
              AI CV builder · cover letters · job match
            </Eyebrow>
            <h1 className="font-display text-[52px] leading-[0.98] tracking-tight sm:text-7xl lg:text-[84px]">
              The AI that writes your CV — <em className="text-gradient">and never makes things up.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              Drop in your old CV or a few sentences about you. CForC builds an ATS-ready CV, tailors it to every job and writes cover letters in your voice. Just chat to change anything.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/app/new?mode=upload" className={buttonClass("primary", "lg")}>
                <Upload /> Upload my CV
              </Link>
              <Link href="/app/new?mode=ai" className={buttonClass("outline", "lg", "group")}>
                <Sparkles className="text-brand" /> Create with AI
                <ArrowRight className="transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-600" /> Truth-locked AI
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="size-4 text-amber-500" /> Ready in ~2 minutes
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="size-4 text-brand" /> 3 CVs free · Cancel anytime
              </span>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      <AtsMarquee />
      <HowItWorks />
      <FeatureBento />
      <TemplateShowcase />
      <Comparison />
      <CoverLetterSplit />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
