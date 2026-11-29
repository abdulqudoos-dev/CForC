import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TemplateGallery } from "@/components/marketing/TemplateGallery";
import { SectionTitle, FinalCta } from "@/components/marketing/sections";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Free ATS-Friendly CV & Resume Templates",
  description:
    "15 professionally designed CV and resume templates, including strict ATS-safe formats like Harvard and Plain. Preview each one, switch instantly, and export to PDF or Word for free.",
  alternates: { canonical: "/templates" },
};

const REGIONS = [
  { id: "us", name: "US resume", body: "Letter size, ‘Experience’ and ‘Summary’ headings, no photo, 1–2 pages." },
  { id: "uk", name: "UK CV", body: "A4, ‘Personal Profile’ and ‘Employment History’, no photo or date of birth." },
  { id: "eu", name: "Europass-style CV", body: "A4, ‘About Me’, ‘Education and Training’ and language skill levels (CEFR)." },
  { id: "gulf", name: "Gulf / Middle East CV", body: "A4, ‘Core Competencies’ and key projects up front; nationality/visa often added." },
];

export default function TemplatesPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6">
        <SectionTitle
          eyebrow="CV templates"
          title={<>Templates that look sharp <em>and parse cleanly.</em></>}
          sub="15 templates, each rated for ATS compatibility. Click any one to preview it at full size. Switch any time — your content stays put."
        />
        <TemplateGallery />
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
