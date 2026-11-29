import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, FileText, MessageSquareText, Sparkles } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { CoverLetterSplit, Eyebrow, FinalCta, SectionTitle } from "@/components/marketing/sections";
import { LetterGallery } from "@/components/marketing/LetterGallery";

export const metadata: Metadata = {
  title: "AI Cover Letter Generator — Personal, Not Generic",
  description:
    "Generate a cover letter from your CV and the job description in seconds, in 12 templates that match your CV. CForC links your real achievements to the role, matches your voice and avoids AI clichés.",
  alternates: { canonical: "/cover-letter-generator" },
};

const POINTS = [
  { icon: FileText, title: "Built from your CV", body: "Uses only your real experience — the same facts as your CV, in the same voice." },
  { icon: Building2, title: "Aimed at the company", body: "Paste the job post and anything you know about the company; the letter connects your stories to their needs." },
  { icon: MessageSquareText, title: "Chat to refine", body: "“Make it warmer”, “cut to 150 words”, “mention the Berlin office”. It updates live." },
];

export default function CoverLetterPage() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-4 pb-8 pt-20 text-center sm:px-6">
        <Eyebrow>
          <Sparkles className="size-3.5 text-brand" /> AI cover letter generator
        </Eyebrow>
        <h1 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-7xl">
          Cover letters that sound like <em className="text-gradient">you</em> wrote them.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
          Most hiring managers can tell when a letter is AI boilerplate. CForC writes from your real stories and the actual job, so yours reads like a person — because it&apos;s about one.
        </p>
        <Link href="/app/new?doc=letter" className={buttonClass("brand", "lg", "mt-8")}>
          Generate my cover letter <ArrowRight />
        </Link>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-14 sm:px-6 md:grid-cols-3">
        {POINTS.map((p) => (
          <div key={p.title} className="rounded-3xl border border-line bg-white p-7">
            <p.icon className="size-6 text-brand" />
            <h2 className="mt-4 text-lg font-semibold">{p.title}</h2>
            <p className="mt-1.5 text-sm text-muted">{p.body}</p>
          </div>
        ))}
      </section>
      <CoverLetterSplit />
      <section id="templates" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionTitle
          eyebrow="Cover letter templates"
          title={<>12 letter designs that <em>match your CV.</em></>}
          sub="Pick one, or let CForC match your letter to your CV's template, colour and font automatically. Click any design to preview it full size."
        />
        <LetterGallery />
      </section>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <SectionTitle title="What makes a good cover letter in 2026?" center={false} />
        <div className="space-y-4 text-[16px] leading-relaxed text-ink-2">
          <p>Fewer job posts require a cover letter than a few years ago — but when one is read, it carries more weight. The letters that work are short, specific and human.</p>
          <p><strong>Open with proof.</strong> A real result beats “I am writing to apply”. <strong>Connect one or two stories</strong> to what the company actually needs. <strong>Keep the voice consistent</strong> with your CV — a tone mismatch is one of the clearest signs a letter was generated.</p>
          <p>CForC does all three automatically, and gives you a 150-word email version for applications that go straight to a hiring manager.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
