"use client";

import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import type { Basics, CoverLetter, LetterTemplateId, Resume, TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { pageFor } from "./ResumeDocument";

export type LetterLayoutId = Exclude<LetterTemplateId, "match">;

/** Which letter design goes with each CV template ("Match my CV"). */
export const CV_TO_LETTER: Record<TemplateId, LetterLayoutId> = {
  aurora: "modern",
  timeline: "modern",
  classic: "classic",
  compact: "classic",
  harvard: "harvard",
  plain: "plain",
  minimal: "minimal",
  nordic: "minimal",
  executive: "executive",
  sidebar: "sidebar",
  columns: "corporate",
  banner: "banner",
  elegant: "elegant",
  corporate: "corporate",
  tech: "tech",
};

export const LETTER_TEMPLATE_META: {
  id: LetterLayoutId;
  name: string;
  blurb: string;
  category: "ats" | "modern" | "creative";
  pairs: string;
}[] = [
  { id: "plain", name: "Plain", blurb: "Simple block letter, no colour", category: "ats", pairs: "Plain ATS" },
  { id: "harvard", name: "Harvard", blurb: "Monochrome serif, formal", category: "ats", pairs: "Harvard" },
  { id: "classic", name: "Classic", blurb: "Centred serif letterhead", category: "ats", pairs: "Classic, Compact" },
  { id: "memo", name: "Memo", blurb: "To / From / Re header, crisp", category: "ats", pairs: "Any template" },
  { id: "modern", name: "Modern", blurb: "Accent bar, clean letterhead", category: "modern", pairs: "Aurora, Timeline" },
  { id: "minimal", name: "Minimal", blurb: "Airy, details in the footer", category: "modern", pairs: "Minimal, Nordic" },
  { id: "corporate", name: "Corporate", blurb: "Shaded reference strip", category: "modern", pairs: "Corporate, Columns" },
  { id: "elegant", name: "Elegant", blurb: "Spaced serif name, double rule", category: "modern", pairs: "Elegant" },
  { id: "tech", name: "Tech", blurb: "Mono accents, developer feel", category: "modern", pairs: "Tech" },
  { id: "executive", name: "Executive", blurb: "Bold colour band header", category: "creative", pairs: "Executive" },
  { id: "banner", name: "Banner", blurb: "Gradient header, initials badge", category: "creative", pairs: "Banner" },
  { id: "sidebar", name: "Sidebar", blurb: "Details in a tinted side column", category: "creative", pairs: "Sidebar" },
];

const FONT_CLASS: Record<string, string> = {
  sans: "font-cv-sans",
  serif: "font-cv-serif",
  grotesk: "font-cv-grotesk",
  mono: "font-cv-mono",
};

export function resolveLetterLayout(letter: Pick<CoverLetter, "template">, resume: Resume | null): LetterLayoutId {
  const t = letter.template ?? "match";
  if (t !== "match") return t;
  return CV_TO_LETTER[resume?.design.template ?? "aurora"] ?? "modern";
}

interface Parts {
  b: Partial<Basics>;
  letter: CoverLetter;
  date: string;
  body: ReactNode;
  contact: string[];
}

const initials = (n?: string) =>
  (n || "Your Name")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** Date, recipient and "Re:" line — shared by most layouts. */
function Meta({ letter, date, className, accentRe = false }: { letter: CoverLetter; date: string; className?: string; accentRe?: boolean }) {
  return (
    <div className={cn("mb-8 text-[0.93em]", className)}>
      <div className="opacity-70">{date}</div>
      {(letter.hiringManager || letter.company) && (
        <div className="mt-3">
          {letter.hiringManager && <div className="font-medium">{letter.hiringManager}</div>}
          {letter.company && <div className="opacity-75">{letter.company}</div>}
        </div>
      )}
      {letter.role && (
        <div className={cn("mt-3 font-semibold", accentRe && "text-[var(--cv-accent)]")}>
          Re: {letter.role}
          {letter.company ? `, ${letter.company}` : ""}
        </div>
      )}
    </div>
  );
}

/* --------------------------------- layouts --------------------------------- */

function Modern({ b, letter, date, body, contact }: Parts) {
  return (
    <>
      <div className="h-2 bg-[var(--cv-accent)]" />
      <div className="px-[64px] py-[52px]">
        <header className="mb-10 flex items-end justify-between gap-6 border-b border-black/10 pb-6">
          <div>
            <div className="text-[2em] font-bold leading-none tracking-tight">{b.name || "Your Name"}</div>
            {b.headline && <div className="mt-1.5 font-medium text-[var(--cv-accent)]">{b.headline}</div>}
          </div>
          <div className="text-right text-[0.86em] leading-snug opacity-70">
            {contact.map((x, i) => (
              <div key={i}>{x}</div>
            ))}
          </div>
        </header>
        <Meta letter={letter} date={date} />
        {body}
      </div>
    </>
  );
}

function Classic({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="px-[72px] py-[56px]">
      <header className="mb-10 text-center">
        <div className="text-[2.1em] font-semibold tracking-wide">{b.name || "Your Name"}</div>
        {b.headline && <div className="mt-0.5 italic opacity-80">{b.headline}</div>}
        <div className="mt-2 text-[0.86em] opacity-75">{contact.join("  •  ")}</div>
        <div className="mt-4 h-px bg-[var(--cv-accent)]" />
      </header>
      <Meta letter={letter} date={date} />
      {body}
    </div>
  );
}

function Harvard({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="px-[72px] py-[56px]" style={{ "--cv-accent": "#1d1d24" } as CSSProperties}>
      <header className="mb-10 border-b border-[#1d1d24] pb-3 text-center">
        <div className="text-[1.9em] font-bold">{b.name || "Your Name"}</div>
        <div className="mt-1 text-[0.9em]">{contact.join("  •  ")}</div>
      </header>
      <Meta letter={letter} date={date} />
      {body}
    </div>
  );
}

function Plain({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="px-[72px] py-[60px]" style={{ "--cv-accent": "#1d1d24" } as CSSProperties}>
      <header className="mb-8">
        <div className="text-[1.6em] font-bold">{b.name || "Your Name"}</div>
        <div className="mt-1 text-[0.92em]">{contact.join(" | ")}</div>
      </header>
      <Meta letter={letter} date={date} />
      {body}
    </div>
  );
}

function Memo({ b, letter, date, body, contact }: Parts) {
  const rows: [string, string][] = [
    ["To", [letter.hiringManager, letter.company].filter(Boolean).join(", ") || "Hiring team"],
    ["From", [b.name || "Your Name", contact[0]].filter(Boolean).join(" · ")],
    ["Date", date],
    ["Re", letter.role ? `Application — ${letter.role}` : "Application"],
  ];
  return (
    <div className="px-[64px] py-[56px]">
      <div className="text-[2.6em] font-black uppercase leading-none tracking-tight text-[var(--cv-accent)]">Letter</div>
      <div className="mt-6 border-y-2 border-[#1d1d24] py-3">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[72px_1fr] py-0.5 text-[0.95em]">
            <span className="font-bold uppercase tracking-wider opacity-60">{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-8">{body}</div>
      {contact.length > 1 && <div className="mt-10 border-t border-black/10 pt-3 text-[0.82em] opacity-60">{contact.slice(1).join("  ·  ")}</div>}
    </div>
  );
}

function Minimal({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="flex min-h-[inherit] flex-col px-[80px] py-[72px]">
      <header className="mb-14">
        <div className="text-[2.1em] font-light tracking-tight">{b.name || "Your Name"}</div>
        {b.headline && <div className="mt-1 text-[var(--cv-accent)]">{b.headline}</div>}
      </header>
      <Meta letter={letter} date={date} className="opacity-90" />
      <div className="flex-1">{body}</div>
      <footer className="mt-12 flex flex-wrap gap-x-5 gap-y-1 border-t border-black/10 pt-4 text-[0.82em] opacity-60">
        {contact.map((x, i) => (
          <span key={i}>{x}</span>
        ))}
      </footer>
    </div>
  );
}

function Corporate({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="px-[60px] py-[52px]">
      <header className="mb-6 flex items-start justify-between gap-6">
        <div>
          <div className="text-[2em] font-bold leading-none">{b.name || "Your Name"}</div>
          {b.headline && <div className="mt-1.5 font-medium text-[var(--cv-accent)]">{b.headline}</div>}
        </div>
        <div className="space-y-0.5 text-right text-[0.84em] opacity-80">
          {contact.map((x, i) => (
            <div key={i}>{x}</div>
          ))}
        </div>
      </header>
      <div className="mb-8 grid grid-cols-3 gap-4 border-l-4 border-[var(--cv-accent)] bg-[color-mix(in_oklab,var(--cv-accent)_8%,white)] px-4 py-3 text-[0.86em]">
        <div>
          <div className="text-[0.8em] font-bold uppercase tracking-wider opacity-60">Date</div>
          {date}
        </div>
        <div>
          <div className="text-[0.8em] font-bold uppercase tracking-wider opacity-60">To</div>
          {[letter.hiringManager, letter.company].filter(Boolean).join(", ") || "Hiring team"}
        </div>
        <div>
          <div className="text-[0.8em] font-bold uppercase tracking-wider opacity-60">Role</div>
          {letter.role || "—"}
        </div>
      </div>
      {body}
    </div>
  );
}

function Elegant({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="px-[72px] py-[60px]">
      <header className="mb-10 text-center">
        <div className="font-cv-serif text-[2.3em] uppercase tracking-[0.14em]">{b.name || "Your Name"}</div>
        {b.headline && <div className="mt-1 text-[0.86em] uppercase tracking-[0.3em] text-[var(--cv-accent)]">{b.headline}</div>}
        <div className="mx-auto my-3 h-[3px] border-y border-[var(--cv-accent)]" />
        <div className="text-[0.84em] opacity-70">{contact.join("  ·  ")}</div>
      </header>
      <Meta letter={letter} date={date} />
      {body}
    </div>
  );
}

function Tech({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="px-[60px] py-[52px]">
      <header className="mb-8">
        <div className="font-cv-mono text-[0.8em] text-[var(--cv-accent)]">~/letters $ cat {(letter.company || "application").toLowerCase().replace(/\s+/g, "-")}.md</div>
        <div className="mt-1 text-[2em] font-bold leading-none tracking-tight">{b.name || "Your Name"}</div>
        {b.headline && <div className="mt-1.5 font-cv-mono text-[0.92em] opacity-80">{b.headline}</div>}
        <div className="mt-2 font-cv-mono text-[0.76em] opacity-65">{contact.join("  ·  ")}</div>
      </header>
      <div className="mb-8 rounded border border-[color-mix(in_oklab,var(--cv-accent)_30%,transparent)] px-4 py-3 font-cv-mono text-[0.8em]">
        <div>
          <span className="text-[var(--cv-accent)]">date:</span> {date}
        </div>
        <div>
          <span className="text-[var(--cv-accent)]">to:</span> {[letter.hiringManager, letter.company].filter(Boolean).join(" @ ") || "hiring team"}
        </div>
        {letter.role && (
          <div>
            <span className="text-[var(--cv-accent)]">role:</span> {letter.role}
          </div>
        )}
      </div>
      {body}
    </div>
  );
}

function Executive({ b, letter, date, body, contact }: Parts) {
  return (
    <>
      <header className="bg-[var(--cv-accent)] px-[64px] pb-7 pt-10 text-white">
        <div className="text-[2.2em] font-extrabold uppercase leading-none tracking-wide">{b.name || "Your Name"}</div>
        {b.headline && <div className="mt-2 opacity-90">{b.headline}</div>}
        <div className="mt-3 text-[0.84em] opacity-85">{contact.join("   ·   ")}</div>
      </header>
      <div className="px-[64px] py-[44px]">
        <Meta letter={letter} date={date} accentRe />
        {body}
      </div>
    </>
  );
}

function Banner({ b, letter, date, body, contact }: Parts) {
  return (
    <>
      <header
        className="relative overflow-hidden px-[60px] pb-8 pt-10 text-white"
        style={{ background: "linear-gradient(120deg, var(--cv-accent), color-mix(in oklab, var(--cv-accent) 55%, #0f0e17))" }}
      >
        <div className="absolute -right-14 -top-14 size-48 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white/60 text-[1.4em] font-bold">{initials(b.name)}</div>
          <div>
            <div className="text-[2em] font-extrabold leading-none">{b.name || "Your Name"}</div>
            {b.headline && <div className="mt-1 opacity-90">{b.headline}</div>}
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-1.5 text-[0.78em]">
          {contact.map((x, i) => (
            <span key={i} className="rounded-full bg-white/15 px-2.5 py-0.5">
              {x}
            </span>
          ))}
        </div>
      </header>
      <div className="px-[60px] py-[44px]">
        <Meta letter={letter} date={date} accentRe />
        {body}
      </div>
    </>
  );
}

function Sidebar({ b, letter, date, body, contact }: Parts) {
  return (
    <div className="grid min-h-[inherit] grid-cols-[30%_1fr]">
      <aside className="space-y-6 bg-[color-mix(in_oklab,var(--cv-accent)_9%,white)] px-7 py-12">
        <div className="grid size-16 place-items-center rounded-full bg-[var(--cv-accent)] text-[1.4em] font-bold text-white">{initials(b.name)}</div>
        <div>
          <div className="text-[1.35em] font-bold leading-tight">{b.name || "Your Name"}</div>
          {b.headline && <div className="mt-1 text-[0.9em] text-[var(--cv-accent)]">{b.headline}</div>}
        </div>
        <div className="space-y-1 break-all text-[0.82em] opacity-80">
          {contact.map((x, i) => (
            <div key={i}>{x}</div>
          ))}
        </div>
        <div className="text-[0.82em]">
          <div className="mb-1 text-[0.8em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">Date</div>
          {date}
        </div>
      </aside>
      <main className="px-10 py-12">
        {(letter.hiringManager || letter.company) && (
          <div className="mb-3 text-[0.93em]">
            {letter.hiringManager && <div className="font-medium">{letter.hiringManager}</div>}
            {letter.company && <div className="opacity-75">{letter.company}</div>}
          </div>
        )}
        {letter.role && <div className="mb-8 font-semibold text-[var(--cv-accent)]">Re: {letter.role}</div>}
        {body}
      </main>
    </div>
  );
}

const LAYOUTS: Record<LetterLayoutId, (p: Parts) => ReactNode> = {
  modern: Modern,
  classic: Classic,
  harvard: Harvard,
  plain: Plain,
  memo: Memo,
  minimal: Minimal,
  corporate: Corporate,
  elegant: Elegant,
  tech: Tech,
  executive: Executive,
  banner: Banner,
  sidebar: Sidebar,
};

const SERIF_LAYOUTS: LetterLayoutId[] = ["classic", "harvard"];

export function LetterDocument({
  letter,
  resume,
  editable,
  onBody,
  style,
}: {
  letter: CoverLetter;
  resume: Resume | null;
  editable?: boolean;
  onBody?: (b: string) => void;
  style?: CSSProperties;
}) {
  const b: Partial<Basics> = resume?.basics ?? {};
  const ta = useRef<HTMLTextAreaElement>(null);
  const layout = resolveLetterLayout(letter, resume);
  const matching = (letter.template ?? "match") === "match";
  // "Match my CV" takes the CV's colour and font too, so both documents look like a set.
  const accent = matching && resume ? resume.design.accent : letter.accent;
  const baseFont = matching && resume ? resume.design.font : "sans";
  const font = SERIF_LAYOUTS.includes(layout) && baseFont === "sans" ? "serif" : baseFont;
  const page = pageFor(resume?.design.region ?? "uk");

  useEffect(() => {
    if (ta.current) {
      ta.current.style.height = "auto";
      ta.current.style.height = `${ta.current.scrollHeight}px`;
    }
  }, [letter.body, layout]);

  const date = useMemo(
    () => new Date(letter.updatedAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }),
    [letter.updatedAt],
  );
  const contact = [b.email, b.phone, b.location, b.linkedin, b.website].filter((x): x is string => !!x);

  const body = editable ? (
    <textarea
      ref={ta}
      value={letter.body}
      onChange={(e) => onBody?.(e.target.value)}
      placeholder="Your letter will appear here. Click Generate, or start typing…"
      className="block w-full resize-none overflow-hidden bg-transparent leading-[inherit] outline-none placeholder:text-black/30"
      spellCheck
    />
  ) : (
    <div className="whitespace-pre-wrap">{letter.body}</div>
  );

  const Layout = LAYOUTS[layout] ?? Modern;
  return (
    <div
      className={cn("cv-page bg-white text-left text-[#1d1d24]", FONT_CLASS[font])}
      style={{ width: page.w, minHeight: page.h, fontSize: 14, lineHeight: 1.65, "--cv-accent": accent, ...style } as CSSProperties}
    >
      <Layout b={b} letter={letter} date={date} body={body} contact={contact} />
    </div>
  );
}

/** Small, non-editable render at a fixed scale (thumbnails). */
export function ScaledLetter({ letter, resume, scale = 0.3, className }: { letter: CoverLetter; resume: Resume | null; scale?: number; className?: string }) {
  const page = pageFor(resume?.design.region ?? "uk");
  return (
    <div className={cn("relative overflow-hidden bg-white", className)} style={{ width: page.w * scale, height: page.h * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: page.w }}>
        <LetterDocument letter={letter} resume={resume} />
      </div>
    </div>
  );
}
