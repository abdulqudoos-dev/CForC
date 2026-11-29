import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Briefcase,
  Check,
  FileSearch,
  FileText,
  Globe2,
  KanbanSquare,
  MessageSquareText,
  MousePointerClick,
  PenLine,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { buttonClass } from "../ui";
import { ScaledResume } from "../resume/ScaledResume";
import { TEMPLATE_META } from "../resume/ResumeDocument";
import { sampleResume } from "@/lib/sample";
import { cn } from "@/lib/utils";
import { FREE_CV_LIMIT, PREMIUM_LABEL, PREMIUM_PRICE } from "@/lib/supabase/config";

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-2 shadow-sm", className)}>
      {children}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: React.ReactNode; sub?: string; center?: boolean }) {
  return (
    <div className={cn("mb-12 max-w-3xl", center && "mx-auto text-center")}>
      {eyebrow && <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">{eyebrow}</div>}
      <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl md:text-[56px]">{title}</h2>
      {sub && <p className="mt-4 text-lg text-muted">{sub}</p>}
    </div>
  );
}

/* ------------------------------ ATS marquee ------------------------------ */

const ATS = ["Workday", "Greenhouse", "Lever", "iCIMS", "Taleo", "SmartRecruiters", "Ashby", "BambooHR", "Teamtailor", "Personio"];

export function AtsMarquee() {
  return (
    <div className="border-y border-line bg-white/60 py-6">
      <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.18em] text-muted">
        Clean, parseable output for the applicant tracking systems recruiters use
      </p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-14 pr-14">
          {[...ATS, ...ATS].map((a, i) => (
            <span key={i} className="text-xl font-semibold tracking-tight text-ink/35">
              {a}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ How it works ----------------------------- */

const STEPS = [
  {
    icon: Upload,
    title: "Drop in anything",
    body: "Upload an old CV (PDF or Word), paste your LinkedIn, or just describe yourself in a few sentences. AI turns it into a structured profile in seconds.",
  },
  {
    icon: MessageSquareText,
    title: "Chat to shape it",
    body: "Tell the AI editor what you want — “tighten my summary”, “aim this at product roles”, “one page please”. Watch the CV change live.",
  },
  {
    icon: Target,
    title: "Tailor & export",
    body: "Paste a job post. Get an honest fit score, a tailored CV and a matching cover letter. Export to PDF or Word, ATS-ready.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionTitle eyebrow="How it works" title={<>Three steps. <em className="text-gradient">Zero</em> blank pages.</>} sub="You never start from scratch, and you never fill in twenty form fields unless you want to." />
      <div className="grid gap-5 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="group relative rounded-3xl border border-line bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white transition group-hover:bg-brand">
                <s.icon className="size-5" />
              </span>
              <span className="font-display text-5xl text-ink/10">0{i + 1}</span>
            </div>
            <h3 className="text-xl font-semibold">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- Bento --------------------------------- */

export function FeatureBento() {
  return (
    <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6">
      <SectionTitle
        eyebrow="Everything, automated"
        title={<>The whole application, <em>handled.</em></>}
        sub="CV, cover letter, job match, ATS check and tracking — one place, one source of truth about you."
      />
      <div className="grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-6">
        {/* Chat editor */}
        <div className="relative overflow-hidden rounded-3xl bg-ink p-7 text-white md:col-span-4 md:row-span-2">
          <div className="absolute -right-24 -top-24 size-80 rounded-full bg-brand/40 blur-3xl" />
          <Bot className="size-6 text-lime" />
          <h3 className="mt-4 text-2xl font-semibold">An AI editor on the right of every page</h3>
          <p className="mt-2 max-w-md text-white/70">
            Ask in plain words. It rewrites, reorders, switches templates and colours, and tells you exactly what it changed.
          </p>
          <div className="relative mt-8 space-y-3">
            {[
              ["you", "Make my Ledgerly bullets more about revenue impact"],
              ["ai", "Reworded 3 bullets to lead with merchant growth. I didn't add numbers you didn't give me — how much revenue did onboarding drive?"],
              ["you", "About $2.1M ARR in the first year"],
              ["ai", "Added it to bullet 1. ✓ Verified from your answer."],
            ].map(([who, text], i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                  who === "you" ? "ml-auto rounded-br-md bg-white text-ink" : "rounded-bl-md bg-white/10 text-white/90",
                )}
              >
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* Truth lock */}
        <div id="truth-lock" className="scroll-mt-24 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-7 md:col-span-2 md:row-span-1">
          <ShieldCheck className="size-6 text-emerald-600" />
          <h3 className="mt-4 text-lg font-semibold">Truth-lock</h3>
          <p className="mt-1.5 text-sm text-muted">
            The AI only uses facts from your material. Anything it can&apos;t back up gets flagged — not invented — so you can defend every line in the interview.
          </p>
        </div>

        {/* Job fit */}
        <div className="rounded-3xl border border-line bg-white p-7 md:col-span-2">
          <Target className="size-6 text-brand" />
          <h3 className="mt-4 text-lg font-semibold">Honest job fit</h3>
          <p className="mt-1.5 text-sm text-muted">A fit score, the must-haves you&apos;re missing and a straight answer on whether to apply.</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["React ✓", "TypeScript ✓", "GraphQL ✗", "Fintech ✓"].map((t) => (
              <span key={t} className={cn("rounded-full px-2 py-0.5 text-xs", t.includes("✗") ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700")}>
                {t}
              </span>
            ))}
          </div>
        </div>

        <FeatureCard icon={PenLine} title="Sounds-human check" body="Flags “leverage”, “spearheaded” and other AI tells, plus vague bullets with no outcome. One click to fix." className="md:col-span-2" />
        <FeatureCard icon={FileSearch} title="ATS parse preview" body="See the plain text a parser extracts. No hidden keywords, no white-text tricks — just a clean read." className="md:col-span-2" />
        <FeatureCard icon={FileText} title="Cover letters that read human" body="Linked to your real stories and the job's needs. 150-word email version or a full letter, same voice as your CV." className="md:col-span-2" />
        <FeatureCard icon={KanbanSquare} title="One page per job" body="Paste a job ad once. Your tailored CV, cover letter, recruiter email, LinkedIn note and follow-up are all there, ready to copy." className="md:col-span-3" />
        <FeatureCard icon={Globe2} title="Regional formats" body="US resume, UK CV, Europass-style and Gulf formats — headings, page size and conventions handled." className="md:col-span-3" />
        <FeatureCard icon={Briefcase} title="LinkedIn profile writer" body="Headline options, About section and experience text written from your CV, in the same voice." className="md:col-span-2" />
        <FeatureCard icon={MousePointerClick} title="Chrome extension" body="Save jobs from LinkedIn, Indeed or Workday in one click and autofill application forms. You always review before submitting." className="md:col-span-2" />
        <FeatureCard icon={BadgeCheck} title="Know when it's read" body="Share a web link to your CV and get notified when someone opens it — no more wondering if a human saw it." className="md:col-span-2" />
      </div>
    </section>
  );
}

function FeatureCard({ icon: Icon, title, body, className }: { icon: typeof Sparkles; title: string; body: string; className?: string }) {
  return (
    <div className={cn("rounded-3xl border border-line bg-white p-7 transition hover:shadow-lg", className)}>
      <Icon className="size-6 text-brand" />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}

/* ------------------------------- Comparison ------------------------------ */

const COMPARE = [
  ["Invents metrics to sound impressive", "Flags missing numbers and asks you for the real ones"],
  ["Stuffs keywords, even hidden ones", "Shows an honest keyword match and blocks hidden text"],
  ["Same generic tone for everyone", "Writes in your voice, consistent across CV and letter"],
  ["$1.95 trial that becomes $25/month", `${FREE_CV_LIMIT} CVs free, then ${PREMIUM_LABEL}. Cancel anytime, in one click`],
  ["Auto-applies with wrong details", "You review every application before it's sent"],
];

export function Comparison() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <SectionTitle eyebrow="Why it's different" title={<>Recruiters can spot AI slop. <em>We built against it.</em></>} sub="Generic, AI-sounding content is now the most common reason CVs get passed over. CForC is designed to keep you specific." />
      <div className="overflow-hidden rounded-3xl border border-line bg-white">
        <div className="grid grid-cols-2 border-b border-line bg-paper-2/60 text-sm font-semibold">
          <div className="px-6 py-4 text-muted">Typical AI resume tools</div>
          <div className="flex items-center gap-2 px-6 py-4">
            <Sparkles className="size-4 text-brand" /> CForC
          </div>
        </div>
        {COMPARE.map(([a, b]) => (
          <div key={a} className="grid grid-cols-2 border-b border-line text-[15px] last:border-0">
            <div className="flex items-start gap-3 px-6 py-4 text-muted">
              <X className="mt-0.5 size-4 shrink-0 text-rose-500" /> {a}
            </div>
            <div className="flex items-start gap-3 px-6 py-4">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> {b}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------- Templates ------------------------------- */

export function TemplateShowcase() {
  return (
    <section className="overflow-hidden bg-ink py-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 flex flex-col items-end justify-between gap-6 md:flex-row">
          <div className="max-w-2xl">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-lime">Templates</div>
            <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl md:text-[56px]">
              Recruiter-approved designs. <em className="text-white/60">Parser-approved structure.</em>
            </h2>
          </div>
          <Link href="/templates" className={buttonClass("secondary", "md")}>
            Browse all {TEMPLATE_META.length} templates <ArrowRight />
          </Link>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin">
          {TEMPLATE_META.map((t, i) => (
            <Link key={t.id} href={`/app/new?template=${t.id}`} className="group shrink-0">
              <div className="overflow-hidden rounded-lg ring-1 ring-white/10 transition group-hover:-translate-y-2 group-hover:ring-lime/60">
                <ScaledResume resume={sampleResume({ template: t.id, accent: ["#4f46e5", "#0f766e", "#334155", "#1e3a8a", "#e11d48", "#9333ea", "#0d9488", "#2563eb", "#a16207"][i % 9] }, t.id)} scale={0.33} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-medium">{t.name}</span>
                <span className="text-xs text-white/50">ATS: {t.ats}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- Cover letter ---------------------------- */

export function CoverLetterSplit() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-14 overflow-x-clip px-4 py-24 sm:px-6 lg:grid-cols-2">
      <div>
        <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand">Cover letters</div>
        <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          A letter they&apos;ll actually <em>finish reading.</em>
        </h2>
        <p className="mt-4 text-lg text-muted">
          The AI picks your one or two strongest real stories and connects them to what this company needs. No “I am thrilled to apply”. No copy-paste feel.
        </p>
        <ul className="mt-6 space-y-3">
          {["Opens with a result, not a cliché", "150-word email version or full letter", "Same voice as your CV — no tone mismatch", "Chat to adjust tone: warmer, bolder, more formal"].map((x) => (
            <li key={x} className="flex items-center gap-3 text-[15px]">
              <span className="grid size-6 place-items-center rounded-full bg-brand/10 text-brand">
                <Check className="size-3.5" />
              </span>
              {x}
            </li>
          ))}
        </ul>
        <Link href="/app/new?doc=letter" className={buttonClass("brand", "lg", "mt-8")}>
          Write my cover letter <ArrowRight />
        </Link>
      </div>
      <div className="relative">
        <div className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(50%_50%_at_50%_50%,rgb(255_90_54/0.18),transparent)]" />
        <div className="paper-shadow rotate-[-1.5deg] rounded-xl bg-white p-9 text-[14px] leading-relaxed text-ink-2">
          <div className="mb-5 font-semibold text-ink">Amira Khan</div>
          <p>Hi Priya,</p>
          <p className="mt-3">
            Last year I rebuilt Ledgerly&apos;s merchant onboarding and lifted completion from 58% to 81% across 40,000 sign-ups. Your Staff Engineer post talks about making
            <span className="rounded bg-lime/70 px-1"> onboarding feel instant for new businesses</span> — that&apos;s exactly the problem I like.
          </p>
          <p className="mt-3">
            I also led our move off a legacy Angular app, which halved page load times. I&apos;d bring the same habit: measure first, ship in small steps, keep the team close to users.
          </p>
          <p className="mt-3">Could we talk next week?</p>
          <p className="mt-3">
            Thanks,
            <br />
            Amira
          </p>
          <div className="mt-6 flex flex-wrap gap-2 border-t border-dashed border-line pt-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">
              <BadgeCheck className="size-3.5" /> 2 claims from your CV
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-xs text-brand">
              <Wand2 className="size-3.5" /> Human score 94
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- Pricing ------------------------------- */

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "to start",
    blurb: `Everything, for your first ${FREE_CV_LIMIT} CVs.`,
    features: [
      `${FREE_CV_LIMIT} CVs (including tailored copies)`,
      "AI import, AI chat editor & tailoring",
      "Cover letters, outreach messages & LinkedIn writer",
      "All 15 CV & 12 cover letter templates",
      "PDF, Word & TXT export · cloud sync",
    ],
    cta: "Start free",
    href: "/login?mode=signup",
    highlight: false,
  },
  {
    name: "Premium",
    price: PREMIUM_PRICE,
    period: "per month",
    blurb: "Unlimited, for as long as you're job hunting.",
    features: [
      "Unlimited CVs and tailored copies",
      "A tailored CV for every job you apply to",
      "Unlimited cover letters & messages",
      "Shareable CV links with view alerts",
      "All future templates & features",
      "Cancel anytime — your CVs stay yours",
    ],
    cta: `Get Premium — ${PREMIUM_LABEL}`,
    href: "/app/upgrade",
    highlight: true,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6">
      <SectionTitle
        eyebrow="Honest pricing"
        title={<>Free to start. <em>{PREMIUM_LABEL}</em> when you need more.</>}
        sub={`Your first ${FREE_CV_LIMIT} CVs are free with every feature. Need more? Premium is ${PREMIUM_LABEL} for unlimited — no hidden trials, cancel anytime in one click.`}
      />
      <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
        {PLANS.map((p) => (
          <div
            key={p.name}
            className={cn(
              "relative flex flex-col rounded-3xl border p-8",
              p.highlight ? "border-ink bg-ink text-white shadow-2xl md:-translate-y-3" : "border-line bg-white",
            )}
          >
            {p.highlight && (
              <span className="absolute -top-3 left-8 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">Best value</span>
            )}
            <div className="text-sm font-medium opacity-70">{p.name}</div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-6xl">{p.price}</span>
              <span className="text-sm opacity-60">{p.period}</span>
            </div>
            <p className="mt-2 text-sm opacity-70">{p.blurb}</p>
            <ul className="mt-6 flex-1 space-y-3">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <Check className={cn("mt-0.5 size-4 shrink-0", p.highlight ? "text-lime" : "text-emerald-600")} /> {f}
                </li>
              ))}
            </ul>
            <Link href={p.href} className={buttonClass(p.highlight ? "secondary" : "primary", "lg", "mt-8 w-full")}>
              {p.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------------- FAQ --------------------------------- */

export const FAQS = [
  {
    q: "Will the AI make things up on my CV?",
    a: "No. CForC's truth-lock means the AI only uses facts from your uploaded CV, your answers and your edits. If a job asks for something you haven't shown, it's listed as a gap instead of being invented.",
  },
  {
    q: "Is the CV ATS-friendly?",
    a: "Yes. Exports use real, selectable text with standard headings (Experience, Education, Skills) and no hidden keywords. The ATS preview shows exactly what a parser extracts, and single-column templates are marked for maximum compatibility.",
  },
  {
    q: "Can I upload my existing CV or LinkedIn profile?",
    a: "Yes. Upload a PDF or Word file, or paste your LinkedIn profile text. The AI structures everything into editable sections in seconds — text extraction happens in your browser.",
  },
  {
    q: "Which AI does CForC use?",
    a: "CForC works with leading large language models from Anthropic (Claude) and OpenAI (GPT), using structured outputs so edits are applied precisely to your CV.",
  },
  {
    q: "How much does it cost? Can I cancel?",
    a: `Your first ${FREE_CV_LIMIT} CVs are free, with every feature included. After that, Premium is ${PREMIUM_LABEL} for unlimited CVs. Cancel anytime in one click — you keep access until the end of the month you paid for, and your CVs stay in your account.`,
  },
  {
    q: "Do you support UK CVs and Europass formats?",
    a: "Yes. Switch the region and CForC adjusts section names, page size (A4 vs Letter) and conventions for US resumes, UK CVs, Europass-style CVs and Gulf / Middle East CVs.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-24 sm:px-6">
      <SectionTitle eyebrow="FAQ" title="Questions, answered." />
      <div className="divide-y divide-line rounded-3xl border border-line bg-white">
        {FAQS.map((f) => (
          <details key={f.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium">
              {f.q}
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-paper-2 text-lg transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- CTA ----------------------------------- */

export function FinalCta() {
  return (
    <section className="px-4 pb-24 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-ink px-6 py-20 text-center text-white sm:px-12">
        <div className="bg-grid absolute inset-0 opacity-[0.15] [mask-image:radial-gradient(60%_60%_at_50%_50%,#000,transparent)]" />
        <div className="absolute left-1/2 top-0 h-64 w-[600px] -translate-x-1/2 rounded-full bg-brand/40 blur-3xl" />
        <div className="relative">
          <h2 className="mx-auto max-w-3xl font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">
            Your next job starts with a <em className="text-lime">better CV.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">Upload your old one. Get a sharper, truthful, tailored version in about two minutes.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/app/new?mode=upload" className={buttonClass("secondary", "lg")}>
              <Upload /> Upload my CV
            </Link>
            <Link href="/app/new?mode=ai" className={buttonClass("brand", "lg")}>
              <Sparkles /> Create with AI
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-5 text-xs text-white/50">
            <span className="flex items-center gap-1.5">
              <MousePointerClick className="size-3.5" /> No sign-up to start
            </span>
            <span className="flex items-center gap-1.5">
              <Briefcase className="size-3.5" /> Free forever plan
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
