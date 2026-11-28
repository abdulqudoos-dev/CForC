import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScaledResume } from "@/components/resume/ScaledResume";
import { TEMPLATE_META } from "@/components/resume/ResumeDocument";
import { SectionTitle, FinalCta } from "@/components/marketing/sections";
import { buttonClass, Badge } from "@/components/ui";
import { sampleResume } from "@/lib/sample";

export const metadata: Metadata = {
  title: "Free ATS-Friendly CV & Resume Templates",
  description:
    "Six professionally designed, ATS-friendly CV and resume templates. Switch designs instantly, change colours and fonts, and export to PDF or Word for free.",
  alternates: { canonical: "/templates" },
};

const REGIONS = [
  { id: "us", name: "US resume", body: "Letter size, ‘Experience’ and ‘Summary’ headings, no photo, 1–2 pages." },
  { id: "uk", name: "UK CV", body: "A4, ‘Personal Profile’ and ‘Employment History’, no photo or date of birth." },
  { id: "eu", name: "Europass-style CV", body: "A4, ‘About Me’, ‘Education and Training’ and language skill levels (CEFR)." },
  { id: "gulf", name: "Gulf / Middle East CV", body: "A4, ‘Core Competencies’ and key projects up front; nationality/visa often added." },
];

const ACCENTS = ["#4f46e5", "#0f766e", "#334155", "#1e3a8a", "#e11d48", "#9333ea"];

export default function TemplatesPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6">
        <SectionTitle
          eyebrow="CV templates"
          title={<>Templates that look sharp <em>and parse cleanly.</em></>}
          sub="Every template uses real text and standard headings, so applicant tracking systems read it correctly. Switch any time — your content stays put."
        />
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_META.map((t, i) => (
            <Link key={t.id} href={`/app/new?template=${t.id}`} className="group">
              <div className="paper-shadow mx-auto w-fit overflow-hidden rounded-lg transition duration-300 group-hover:-translate-y-2">
                <ScaledResume resume={sampleResume({ template: t.id, accent: ACCENTS[i] }, t.id)} scale={0.44} />
              </div>
              <div className="mx-auto mt-4 flex max-w-[350px] items-center justify-between">
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-sm text-muted">{t.blurb}</div>
                </div>
                <Badge tone={t.ats === "Excellent" ? "green" : t.ats === "Great" ? "brand" : "amber"}>ATS {t.ats}</Badge>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionTitle eyebrow="Regional formats" title="One CV, four formats." sub="Change region in the editor and CForC adapts headings, page size and conventions." />
        <div className="grid gap-4 md:grid-cols-4">
          {REGIONS.map((r) => (
            <div key={r.id} id={r.id} className="scroll-mt-24 rounded-3xl border border-line bg-white p-6">
              <div className="text-lg font-semibold">{r.name}</div>
              <p className="mt-2 text-sm text-muted">{r.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/app/new" className={buttonClass("primary", "lg")}>
            Start with a template <ArrowRight />
          </Link>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
