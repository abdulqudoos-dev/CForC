import type { Metadata } from "next";
import { Eyebrow, FinalCta, SectionTitle } from "@/components/marketing/sections";
import { AtsCheckerTool } from "@/components/marketing/AtsCheckerTool";
import { FileSearch } from "lucide-react";

export const metadata: Metadata = {
  title: "Free ATS Resume Checker — Keyword Match & Parse Test",
  description:
    "Paste your resume and a job description to see your keyword match, missing skills and what an applicant tracking system actually reads. Free, instant, private.",
  alternates: { canonical: "/ats-resume-checker" },
};

export default function AtsPage() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-4 pb-6 pt-20 text-center sm:px-6">
        <Eyebrow>
          <FileSearch className="size-3.5 text-brand" /> Free ATS resume checker
        </Eyebrow>
        <h1 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-7xl">
          See your CV the way <em className="text-gradient">the ATS does.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
          An honest keyword match against the job — no inflated scores, no advice to hide keywords in white text. Runs entirely in your browser.
        </p>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <AtsCheckerTool />
      </section>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <SectionTitle title="ATS myths that hurt your chances" center={false} />
        <div className="space-y-4 text-[16px] leading-relaxed text-ink-2">
          <p><strong>Myth: more keywords always rank higher.</strong> Recruiters still read what the ATS surfaces. Keyword-stuffed CVs read badly and get rejected by the human.</p>
          <p><strong>Myth: hidden white-text keywords help.</strong> Modern parsers extract all text — and recruiters see it in the plain-text view. It looks like cheating because it is.</p>
          <p><strong>What actually helps:</strong> standard headings, real text (not images), clear job titles and dates, and using the job&apos;s own terms where they truthfully describe your experience.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
