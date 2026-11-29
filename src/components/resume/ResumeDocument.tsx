import type { CSSProperties, ReactNode } from "react";
import type { Experience, Resume, SectionKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { GithubIcon as Github, LinkedinIcon as Linkedin } from "../icons";

export const PAGE = {
  a4: { w: 794, h: 1123 },
  letter: { w: 816, h: 1056 },
};
export const pageFor = (region: string) => (region === "us" ? PAGE.letter : PAGE.a4);

const FONT_CLASS: Record<string, string> = {
  sans: "font-cv-sans",
  serif: "font-cv-serif",
  grotesk: "font-cv-grotesk",
  mono: "font-cv-mono",
};

const SECTION_TITLES: Record<string, Record<SectionKey, string>> = {
  us: {
    summary: "Summary",
    experience: "Experience",
    projects: "Projects",
    education: "Education",
    skills: "Skills",
    certifications: "Certifications",
    languages: "Languages",
  },
  uk: {
    summary: "Personal Profile",
    experience: "Employment History",
    projects: "Projects",
    education: "Education",
    skills: "Key Skills",
    certifications: "Qualifications",
    languages: "Languages",
  },
  eu: {
    summary: "About Me",
    experience: "Work Experience",
    projects: "Projects",
    education: "Education and Training",
    skills: "Skills",
    certifications: "Certificates",
    languages: "Language Skills",
  },
  gulf: {
    summary: "Professional Summary",
    experience: "Professional Experience",
    projects: "Key Projects",
    education: "Education",
    skills: "Core Competencies",
    certifications: "Certifications",
    languages: "Languages",
  },
};

export function dateRange(e: Pick<Experience, "start" | "end" | "current">) {
  const end = e.current ? "Present" : e.end;
  if (!e.start && !end) return "";
  return [e.start, end].filter(Boolean).join(" – ");
}

function hasContent(r: Resume, k: SectionKey) {
  switch (k) {
    case "summary":
      return !!r.basics.summary;
    case "experience":
      return r.experience.length > 0;
    case "projects":
      return r.projects.length > 0;
    case "education":
      return r.education.length > 0;
    case "skills":
      return r.skills.some((s) => s.items.length);
    case "certifications":
      return r.certifications.length > 0;
    case "languages":
      return r.languages.length > 0;
  }
}

function visibleSections(r: Resume, only?: SectionKey[]) {
  return r.design.sectionOrder.filter(
    (k) => !r.design.hidden.includes(k) && hasContent(r, k) && (!only || only.includes(k)),
  );
}

function Contact({ r, className, icons = true, sep }: { r: Resume; className?: string; icons?: boolean; sep?: string }) {
  const b = r.basics;
  const items: [ReactNode, string][] = [
    [<Mail key="m" />, b.email],
    [<Phone key="p" />, b.phone],
    [<MapPin key="l" />, b.location],
    [<Globe key="w" />, b.website],
    [<Linkedin key="li" />, b.linkedin],
    [<Github key="g" />, b.github],
  ];
  const shown = items.filter(([, v]) => v);
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      {shown.map(([icon, v], i) => (
        <span key={i} className="inline-flex items-center gap-1 [&_svg]:size-[0.95em] [&_svg]:opacity-70">
          {icons && icon}
          <span>{v}</span>
          {sep && i < shown.length - 1 && <span className="ml-2 opacity-40">{sep}</span>}
        </span>
      ))}
    </div>
  );
}

/* ---------------------------- section bodies ---------------------------- */

function Bullets({ items, className }: { items: string[]; className?: string }) {
  const list = items.filter(Boolean);
  if (!list.length) return null;
  return (
    <ul className={cn("mt-1 space-y-[0.2em] pl-[1.1em]", className)}>
      {list.map((b, i) => (
        <li key={i} className="list-disc marker:text-[var(--cv-accent)]">
          {b}
        </li>
      ))}
    </ul>
  );
}

function SectionBody({ r, k, variant = "default" }: { r: Resume; k: SectionKey; variant?: "default" | "side" }) {
  const side = variant === "side";
  switch (k) {
    case "summary":
      return <p className="leading-relaxed">{r.basics.summary}</p>;
    case "experience":
      return (
        <div className="space-y-[var(--cv-gap)]">
          {r.experience.map((e) => (
            <div key={e.id} className="break-inside-avoid">
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-semibold text-[1.04em]">
                  {e.role}
                  {e.company && <span className="font-normal opacity-80"> · {e.company}</span>}
                </div>
                <div className="shrink-0 text-[0.86em] tabular-nums opacity-70">{dateRange(e)}</div>
              </div>
              {e.location && <div className="text-[0.86em] opacity-60">{e.location}</div>}
              <Bullets items={e.bullets} />
            </div>
          ))}
        </div>
      );
    case "projects":
      return (
        <div className="space-y-[var(--cv-gap)]">
          {r.projects.map((p) => (
            <div key={p.id} className="break-inside-avoid">
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-semibold">{p.name}</div>
                {p.link && <div className="text-[0.86em] opacity-60">{p.link}</div>}
              </div>
              {p.description && <p className="opacity-80">{p.description}</p>}
              <Bullets items={p.bullets} />
            </div>
          ))}
        </div>
      );
    case "education":
      return (
        <div className="space-y-[calc(var(--cv-gap)*0.7)]">
          {r.education.map((e) => (
            <div key={e.id} className="break-inside-avoid">
              <div className={cn("flex justify-between gap-3", side ? "flex-col gap-0" : "items-baseline")}>
                <div className="font-semibold">{[e.degree, e.field].filter(Boolean).join(" in ") || e.school}</div>
                <div className="shrink-0 text-[0.86em] tabular-nums opacity-70">
                  {[e.start, e.end].filter(Boolean).join(" – ")}
                </div>
              </div>
              {(e.degree || e.field) && e.school && (
                <div className="opacity-80">
                  {e.school}
                  {e.location && <span className="opacity-70">, {e.location}</span>}
                </div>
              )}
              {e.details && <div className="text-[0.92em] opacity-70">{e.details}</div>}
            </div>
          ))}
        </div>
      );
    case "skills":
      return side ? (
        <div className="space-y-2">
          {r.skills.map((s) => (
            <div key={s.id}>
              {s.name && !(r.skills.length === 1 && /^skills?$/i.test(s.name)) && (
                <div className="mb-1 text-[0.82em] font-semibold uppercase tracking-wide opacity-70">{s.name}</div>
              )}
              <div className="flex flex-wrap gap-1">
                {s.items.map((it, i) => (
                  <span key={i} className="rounded bg-[color-mix(in_oklab,var(--cv-accent)_12%,transparent)] px-1.5 py-0.5 text-[0.86em]">
                    {it}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-1">
          {r.skills.map((s) => (
            <div key={s.id}>
              {s.name && !(r.skills.length === 1 && /^skills?$/i.test(s.name)) && <span className="font-semibold">{s.name}: </span>}
              <span className="opacity-90">{s.items.join(", ")}</span>
            </div>
          ))}
        </div>
      );
    case "certifications":
      return (
        <div className="space-y-1">
          {r.certifications.map((c) => (
            <div key={c.id} className={cn("flex justify-between gap-3", side && "flex-col gap-0")}>
              <span>
                <span className="font-medium">{c.name}</span>
                {c.issuer && <span className="opacity-70"> · {c.issuer}</span>}
              </span>
              {c.date && <span className="shrink-0 text-[0.86em] opacity-60">{c.date}</span>}
            </div>
          ))}
        </div>
      );
    case "languages":
      return (
        <div className={cn(side ? "space-y-0.5" : "flex flex-wrap gap-x-4 gap-y-1")}>
          {r.languages.map((l) => (
            <span key={l.id} className={side ? "block" : undefined}>
              <span className="font-medium">{l.name}</span>
              {l.level && <span className="opacity-60"> — {l.level}</span>}
            </span>
          ))}
        </div>
      );
  }
}

/* ------------------------------- templates ------------------------------ */

type T = { r: Resume; titles: Record<SectionKey, string> };

function Aurora({ r, titles }: T) {
  return (
    <div className="px-[56px] py-[48px]">
      <header className="mb-6">
        <h1 className="text-[2.35em] font-bold leading-none tracking-tight">{r.basics.name || "Your Name"}</h1>
        {r.basics.headline && <div className="mt-1.5 text-[1.15em] font-medium text-[var(--cv-accent)]">{r.basics.headline}</div>}
        <Contact r={r} className="mt-3 text-[0.86em] opacity-75" />
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.3)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 flex items-center gap-3 text-[0.8em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">
              {titles[k]}
              <span className="h-px flex-1 bg-[color-mix(in_oklab,var(--cv-accent)_30%,transparent)]" />
            </h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

function Classic({ r, titles }: T) {
  return (
    <div className="px-[60px] py-[52px]">
      <header className="mb-5 text-center">
        <h1 className="text-[2.2em] font-semibold tracking-wide">{r.basics.name || "Your Name"}</h1>
        {r.basics.headline && <div className="mt-0.5 text-[1.05em] italic opacity-80">{r.basics.headline}</div>}
        <Contact r={r} icons={false} sep="•" className="mt-2 justify-center text-[0.86em] opacity-75" />
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.2)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 border-b border-[var(--cv-accent)] pb-0.5 text-[0.95em] font-semibold uppercase tracking-[0.12em] text-[var(--cv-accent)]">
              {titles[k]}
            </h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

function Minimal({ r, titles }: T) {
  return (
    <div className="px-[56px] py-[56px]">
      <header className="mb-8 grid grid-cols-[150px_1fr] gap-6">
        <div />
        <div>
          <h1 className="text-[2.1em] font-light tracking-tight">{r.basics.name || "Your Name"}</h1>
          {r.basics.headline && <div className="mt-1 text-[1em] opacity-70">{r.basics.headline}</div>}
          <Contact r={r} icons={false} className="mt-3 text-[0.84em] opacity-70" />
        </div>
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.4)]">
        {visibleSections(r).map((k) => (
          <section key={k} className="grid grid-cols-[150px_1fr] gap-6">
            <h2 className="pt-[0.15em] text-[0.78em] font-semibold uppercase tracking-[0.16em] text-[var(--cv-accent)]">{titles[k]}</h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

function Executive({ r, titles }: T) {
  return (
    <div>
      <header className="bg-[var(--cv-accent)] px-[56px] pb-7 pt-10 text-white">
        <h1 className="text-[2.4em] font-extrabold uppercase leading-none tracking-wide">{r.basics.name || "Your Name"}</h1>
        {r.basics.headline && <div className="mt-2 text-[1.1em] font-medium opacity-90">{r.basics.headline}</div>}
        <Contact r={r} className="mt-4 text-[0.86em] opacity-90" />
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.3)] px-[56px] py-8">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 border-l-4 border-[var(--cv-accent)] pl-2.5 text-[1em] font-bold uppercase tracking-wider">{titles[k]}</h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

const SIDE_KEYS: SectionKey[] = ["skills", "education", "certifications", "languages"];

function Sidebar({ r, titles }: T) {
  const main = visibleSections(r).filter((k) => !SIDE_KEYS.includes(k));
  const side = visibleSections(r, SIDE_KEYS);
  const b = r.basics;
  return (
    <div className="grid min-h-[inherit] grid-cols-[34%_1fr]">
      <aside className="space-y-6 bg-[color-mix(in_oklab,var(--cv-accent)_9%,white)] px-7 py-10">
        <div>
          <div className="mb-4 grid size-16 place-items-center rounded-full bg-[var(--cv-accent)] text-[1.5em] font-bold text-white">
            {(b.name || "Y N")
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0])
              .join("")}
          </div>
          <h3 className="mb-2 text-[0.78em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">Contact</h3>
          <div className="space-y-1 break-all text-[0.88em] opacity-85">
            {[b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean).map((x, i) => (
              <div key={i}>{x}</div>
            ))}
          </div>
        </div>
        {side.map((k) => (
          <section key={k}>
            <h3 className="mb-2 text-[0.78em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">{titles[k]}</h3>
            <SectionBody r={r} k={k} variant="side" />
          </section>
        ))}
      </aside>
      <main className="px-9 py-10">
        <h1 className="text-[2.2em] font-bold leading-none tracking-tight">{b.name || "Your Name"}</h1>
        {b.headline && <div className="mt-1.5 text-[1.1em] font-medium text-[var(--cv-accent)]">{b.headline}</div>}
        <div className="mt-6 space-y-[calc(var(--cv-gap)*1.3)]">
          {main.map((k) => (
            <section key={k}>
              <h2 className="mb-2 text-[0.82em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">{titles[k]}</h2>
              <SectionBody r={r} k={k} />
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

function Compact({ r, titles }: T) {
  return (
    <div className="px-[44px] py-[38px] text-[0.94em]">
      <header className="mb-4 flex items-end justify-between gap-6 border-b-2 border-[var(--cv-accent)] pb-3">
        <div>
          <h1 className="text-[2em] font-bold leading-none">{r.basics.name || "Your Name"}</h1>
          {r.basics.headline && <div className="mt-1 font-medium text-[var(--cv-accent)]">{r.basics.headline}</div>}
        </div>
        <div className="text-right text-[0.84em] leading-snug opacity-75">
          {[r.basics.email, r.basics.phone, r.basics.location].filter(Boolean).map((x, i) => (
            <div key={i}>{x}</div>
          ))}
          {[r.basics.website, r.basics.linkedin, r.basics.github].filter(Boolean).length > 0 && (
            <div>{[r.basics.website, r.basics.linkedin, r.basics.github].filter(Boolean).join(" · ")}</div>
          )}
        </div>
      </header>
      <div className="space-y-[var(--cv-gap)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-1 text-[0.86em] font-bold uppercase tracking-wider text-[var(--cv-accent)]">{titles[k]}</h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

const TEMPLATES = { aurora: Aurora, classic: Classic, minimal: Minimal, executive: Executive, sidebar: Sidebar, compact: Compact };

export const TEMPLATE_META: { id: keyof typeof TEMPLATES; name: string; blurb: string; ats: "Excellent" | "Great" | "Good" }[] = [
  { id: "aurora", name: "Aurora", blurb: "Modern, accent headings", ats: "Excellent" },
  { id: "classic", name: "Classic", blurb: "Timeless serif, centred", ats: "Excellent" },
  { id: "minimal", name: "Minimal", blurb: "Airy, gutter headings", ats: "Great" },
  { id: "executive", name: "Executive", blurb: "Bold colour band", ats: "Great" },
  { id: "sidebar", name: "Sidebar", blurb: "Two columns, tinted side", ats: "Good" },
  { id: "compact", name: "Compact", blurb: "Dense, fits one page", ats: "Excellent" },
];

export function ResumeDocument({ resume, className, style }: { resume: Resume; className?: string; style?: CSSProperties }) {
  const Tpl = TEMPLATES[resume.design.template] ?? Aurora;
  const page = pageFor(resume.design.region);
  const titles = SECTION_TITLES[resume.design.region] ?? SECTION_TITLES.us;
  const compact = resume.design.density === "compact";
  const fontDefault = resume.design.template === "classic" && resume.design.font === "sans" ? "serif" : resume.design.font;
  return (
    <div
      className={cn("cv-page bg-white text-[#1d1d24]", FONT_CLASS[fontDefault], className)}
      style={
        {
          width: page.w,
          minHeight: page.h,
          fontSize: compact ? 12.2 : 13.2,
          lineHeight: 1.45,
          "--cv-accent": resume.design.accent,
          "--cv-gap": compact ? "9px" : "14px",
          ...style,
        } as CSSProperties
      }
    >
      <Tpl r={resume} titles={titles} />
    </div>
  );
}
