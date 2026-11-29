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

/* ----------------------------- more templates ----------------------------- */

const INK = { "--cv-accent": "#1d1d24" } as CSSProperties;

function initialsOf(name: string) {
  return (
    (name || "Your Name")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "CV"
  );
}

/** Harvard / Ivy style: the format careers offices recommend. Monochrome, serif, strict. */
function HarvardBody({ r, k }: { r: Resume; k: SectionKey }) {
  if (k === "experience")
    return (
      <div className="space-y-[var(--cv-gap)]">
        {r.experience.map((e) => (
          <div key={e.id} className="break-inside-avoid">
            <div className="flex justify-between gap-3">
              <span className="font-bold">{e.company || e.role}</span>
              <span>{e.location}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="italic">{e.company ? e.role : ""}</span>
              <span className="shrink-0 italic tabular-nums">{dateRange(e)}</span>
            </div>
            <Bullets items={e.bullets} />
          </div>
        ))}
      </div>
    );
  if (k === "education")
    return (
      <div className="space-y-[calc(var(--cv-gap)*0.7)]">
        {r.education.map((e) => (
          <div key={e.id} className="break-inside-avoid">
            <div className="flex justify-between gap-3">
              <span className="font-bold">{e.school}</span>
              <span>{e.location}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="italic">{[e.degree, e.field].filter(Boolean).join(", ")}</span>
              <span className="shrink-0 italic tabular-nums">{[e.start, e.end].filter(Boolean).join(" – ")}</span>
            </div>
            {e.details && <div>{e.details}</div>}
          </div>
        ))}
      </div>
    );
  return <SectionBody r={r} k={k} />;
}

function Harvard({ r, titles }: T) {
  return (
    <div className="px-[64px] py-[52px]" style={INK}>
      <header className="mb-4 text-center">
        <h1 className="text-[2em] font-bold">{r.basics.name || "Your Name"}</h1>
        <Contact r={r} icons={false} sep="•" className="mt-1 justify-center text-[0.9em]" />
      </header>
      <div className="space-y-[var(--cv-gap)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-1.5 border-b border-[#1d1d24] text-[0.95em] font-bold uppercase tracking-wide">{titles[k]}</h2>
            <HarvardBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

/** Plain ATS: no colour, no icons, no columns — maximum parser compatibility. */
function Plain({ r, titles }: T) {
  const b = r.basics;
  return (
    <div className="px-[60px] py-[52px]" style={INK}>
      <header className="mb-5">
        <h1 className="text-[1.9em] font-bold">{b.name || "Your Name"}</h1>
        {b.headline && <div className="text-[1.05em]">{b.headline}</div>}
        <div className="mt-1 text-[0.92em]">{[b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean).join(" | ")}</div>
      </header>
      <div className="space-y-[var(--cv-gap)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-1 text-[1em] font-bold uppercase">{titles[k]}</h2>
            {k === "experience" ? (
              <div className="space-y-[var(--cv-gap)]">
                {r.experience.map((e) => (
                  <div key={e.id} className="break-inside-avoid">
                    <div className="font-bold">
                      {[e.role, e.company].filter(Boolean).join(", ")}
                      {e.location ? ` — ${e.location}` : ""}
                    </div>
                    <div>{dateRange(e)}</div>
                    <Bullets items={e.bullets} />
                  </div>
                ))}
              </div>
            ) : (
              <SectionBody r={r} k={k} />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function Timeline({ r, titles }: T) {
  return (
    <div className="px-[56px] py-[48px]">
      <header className="mb-7 flex items-center gap-5">
        <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[var(--cv-accent)] text-[1.5em] font-bold text-white">{initialsOf(r.basics.name)}</div>
        <div>
          <h1 className="text-[2.2em] font-bold leading-none tracking-tight">{r.basics.name || "Your Name"}</h1>
          {r.basics.headline && <div className="mt-1 font-medium text-[var(--cv-accent)]">{r.basics.headline}</div>}
          <Contact r={r} className="mt-2 text-[0.84em] opacity-75" />
        </div>
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.3)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2.5 text-[0.82em] font-bold uppercase tracking-[0.16em] text-[var(--cv-accent)]">{titles[k]}</h2>
            {k === "experience" ? (
              <div className="ml-1.5 space-y-[var(--cv-gap)] border-l-2 border-[color-mix(in_oklab,var(--cv-accent)_25%,transparent)] pl-5">
                {r.experience.map((e) => (
                  <div key={e.id} className="relative break-inside-avoid">
                    <span className="absolute -left-[27px] top-[0.25em] size-3 rounded-full border-2 border-white bg-[var(--cv-accent)]" />
                    <div className="text-[0.78em] font-semibold uppercase tracking-wide text-[var(--cv-accent)]">{dateRange(e)}</div>
                    <div className="font-semibold">
                      {e.role}
                      {e.company && <span className="font-normal opacity-75"> · {e.company}</span>}
                      {e.location && <span className="font-normal opacity-55"> · {e.location}</span>}
                    </div>
                    <Bullets items={e.bullets} />
                  </div>
                ))}
              </div>
            ) : (
              <SectionBody r={r} k={k} />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

/** Nordic: dates live in a quiet left column, content on the right. */
function Nordic({ r, titles }: T) {
  const row = "grid grid-cols-[112px_1fr] gap-5";
  return (
    <div className="px-[56px] py-[56px]">
      <header className="mb-8">
        <h1 className="text-[2.3em] font-light tracking-tight">{r.basics.name || "Your Name"}</h1>
        {r.basics.headline && <div className="mt-0.5 text-[1.05em] text-[var(--cv-accent)]">{r.basics.headline}</div>}
        <Contact r={r} icons={false} sep="/" className="mt-3 text-[0.84em] opacity-65" />
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.5)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 border-b border-black/10 pb-1 text-[0.8em] font-semibold uppercase tracking-[0.18em] opacity-60">{titles[k]}</h2>
            {k === "experience" ? (
              <div className="space-y-[var(--cv-gap)]">
                {r.experience.map((e) => (
                  <div key={e.id} className={cn(row, "break-inside-avoid")}>
                    <div className="pt-[0.1em] text-[0.84em] tabular-nums opacity-60">{dateRange(e)}</div>
                    <div>
                      <div className="font-semibold">
                        {e.role}
                        {e.company && <span className="font-normal text-[var(--cv-accent)]"> — {e.company}</span>}
                      </div>
                      {e.location && <div className="text-[0.86em] opacity-55">{e.location}</div>}
                      <Bullets items={e.bullets} />
                    </div>
                  </div>
                ))}
              </div>
            ) : k === "education" ? (
              <div className="space-y-2">
                {r.education.map((e) => (
                  <div key={e.id} className={row}>
                    <div className="text-[0.84em] tabular-nums opacity-60">{[e.start, e.end].filter(Boolean).join(" – ")}</div>
                    <div>
                      <div className="font-semibold">{[e.degree, e.field].filter(Boolean).join(" in ") || e.school}</div>
                      {(e.degree || e.field) && <div className="opacity-75">{[e.school, e.location].filter(Boolean).join(", ")}</div>}
                      {e.details && <div className="text-[0.92em] opacity-65">{e.details}</div>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={row}>
                <div />
                <SectionBody r={r} k={k} />
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function Elegant({ r, titles }: T) {
  return (
    <div className="px-[64px] py-[56px]">
      <header className="mb-6 text-center">
        <h1 className="font-cv-serif text-[2.5em] uppercase tracking-[0.12em]">{r.basics.name || "Your Name"}</h1>
        {r.basics.headline && <div className="mt-1 text-[0.95em] uppercase tracking-[0.3em] text-[var(--cv-accent)]">{r.basics.headline}</div>}
        <div className="mx-auto my-3 h-[3px] w-full border-y border-[var(--cv-accent)]" />
        <Contact r={r} icons={false} sep="·" className="justify-center text-[0.86em] opacity-75" />
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.4)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 flex items-center gap-3 font-cv-serif text-[1.05em] italic text-[var(--cv-accent)]">
              <span className="h-px flex-1 bg-black/10" />
              {titles[k]}
              <span className="h-px flex-1 bg-black/10" />
            </h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

function Tech({ r, titles }: T) {
  const skills = r.skills.flatMap((s) => s.items).filter((x) => x.trim()).slice(0, 14);
  const keys = visibleSections(r);
  return (
    <div className="px-[52px] py-[46px]">
      <header className="mb-6">
        <div className="font-cv-mono text-[0.8em] text-[var(--cv-accent)]">~/cv $ whoami</div>
        <h1 className="mt-1 text-[2.2em] font-bold leading-none tracking-tight">{r.basics.name || "Your Name"}</h1>
        {r.basics.headline && <div className="mt-1.5 font-cv-mono text-[0.95em] opacity-80">{r.basics.headline}</div>}
        <Contact r={r} className="mt-3 font-cv-mono text-[0.78em] opacity-75" />
        {skills.length > 0 && keys.includes("skills") && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.map((s, i) => (
              <span key={i} className="rounded border border-[color-mix(in_oklab,var(--cv-accent)_35%,transparent)] px-1.5 py-0.5 font-cv-mono text-[0.78em] text-[var(--cv-accent)]">
                {s}
              </span>
            ))}
          </div>
        )}
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.3)]">
        {keys
          .filter((k) => !(k === "skills" && skills.length > 0))
          .map((k) => (
            <section key={k}>
              <h2 className="mb-2 font-cv-mono text-[0.86em] font-semibold text-[var(--cv-accent)]">
                <span className="opacity-60">## </span>
                {titles[k].toLowerCase()}
              </h2>
              <SectionBody r={r} k={k} />
            </section>
          ))}
      </div>
    </div>
  );
}

function Corporate({ r, titles }: T) {
  return (
    <div className="px-[50px] py-[46px]">
      <header className="mb-5 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[2.2em] font-bold leading-none">{r.basics.name || "Your Name"}</h1>
          {r.basics.headline && <div className="mt-1.5 text-[1.05em] font-medium text-[var(--cv-accent)]">{r.basics.headline}</div>}
        </div>
        <div className="space-y-0.5 text-right text-[0.84em] opacity-80">
          {[r.basics.email, r.basics.phone, r.basics.location, r.basics.linkedin, r.basics.website, r.basics.github].filter(Boolean).map((x, i) => (
            <div key={i}>{x}</div>
          ))}
        </div>
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.1)]">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 border-l-4 border-[var(--cv-accent)] bg-[color-mix(in_oklab,var(--cv-accent)_9%,white)] px-2.5 py-1 text-[0.88em] font-bold uppercase tracking-wider">
              {titles[k]}
            </h2>
            <div className="px-1">
              <SectionBody r={r} k={k} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function Banner({ r, titles }: T) {
  const b = r.basics;
  return (
    <div>
      <header
        className="relative overflow-hidden px-[52px] pb-8 pt-10 text-white"
        style={{ background: "linear-gradient(120deg, var(--cv-accent), color-mix(in oklab, var(--cv-accent) 55%, #0f0e17))" }}
      >
        <div className="absolute -right-16 -top-16 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-24 size-40 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-5">
          <div className="grid size-[72px] shrink-0 place-items-center rounded-full border-2 border-white/60 text-[1.6em] font-bold">{initialsOf(b.name)}</div>
          <div>
            <h1 className="text-[2.3em] font-extrabold leading-none tracking-tight">{b.name || "Your Name"}</h1>
            {b.headline && <div className="mt-1.5 text-[1.05em] opacity-90">{b.headline}</div>}
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-1.5 text-[0.8em]">
          {[b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean).map((x, i) => (
            <span key={i} className="rounded-full bg-white/15 px-2.5 py-0.5">
              {x}
            </span>
          ))}
        </div>
      </header>
      <div className="space-y-[calc(var(--cv-gap)*1.3)] px-[52px] py-8">
        {visibleSections(r).map((k) => (
          <section key={k}>
            <h2 className="mb-2 flex items-center gap-2 text-[0.95em] font-bold">
              <span className="size-2.5 rounded-full bg-[var(--cv-accent)]" />
              {titles[k]}
            </h2>
            <SectionBody r={r} k={k} />
          </section>
        ))}
      </div>
    </div>
  );
}

/** Main column left, details column right. */
function Columns({ r, titles }: T) {
  const main = visibleSections(r).filter((k) => !SIDE_KEYS.includes(k));
  const side = visibleSections(r, SIDE_KEYS);
  const b = r.basics;
  return (
    <div className="px-[46px] py-[46px]">
      <header className="mb-6 border-b-2 border-[var(--cv-accent)] pb-4">
        <h1 className="text-[2.3em] font-bold leading-none tracking-tight">{b.name || "Your Name"}</h1>
        {b.headline && <div className="mt-1.5 text-[1.08em] font-medium text-[var(--cv-accent)]">{b.headline}</div>}
      </header>
      <div className="grid grid-cols-[1fr_31%] gap-8">
        <div className="space-y-[calc(var(--cv-gap)*1.3)]">
          {main.map((k) => (
            <section key={k}>
              <h2 className="mb-2 text-[0.82em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">{titles[k]}</h2>
              <SectionBody r={r} k={k} />
            </section>
          ))}
        </div>
        <aside className="space-y-5 border-l border-black/10 pl-6">
          <section>
            <h3 className="mb-2 text-[0.78em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">Contact</h3>
            <div className="space-y-1 break-all text-[0.86em] opacity-85">
              {[b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean).map((x, i) => (
                <div key={i}>{x}</div>
              ))}
            </div>
          </section>
          {side.map((k) => (
            <section key={k}>
              <h3 className="mb-2 text-[0.78em] font-bold uppercase tracking-[0.14em] text-[var(--cv-accent)]">{titles[k]}</h3>
              <SectionBody r={r} k={k} variant="side" />
            </section>
          ))}
        </aside>
      </div>
    </div>
  );
}

const TEMPLATES = {
  aurora: Aurora,
  classic: Classic,
  minimal: Minimal,
  executive: Executive,
  sidebar: Sidebar,
  compact: Compact,
  harvard: Harvard,
  plain: Plain,
  timeline: Timeline,
  nordic: Nordic,
  elegant: Elegant,
  tech: Tech,
  corporate: Corporate,
  banner: Banner,
  columns: Columns,
};

export type TemplateCategory = "ats" | "modern" | "creative";

export const TEMPLATE_CATEGORIES: { id: TemplateCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ats", label: "ATS-safe" },
  { id: "modern", label: "Modern" },
  { id: "creative", label: "Creative" },
];

export const TEMPLATE_META: {
  id: keyof typeof TEMPLATES;
  name: string;
  blurb: string;
  ats: "Excellent" | "Great" | "Good";
  category: TemplateCategory;
  bestFor: string;
}[] = [
  { id: "plain", name: "Plain ATS", blurb: "No colour, no icons, pure text", ats: "Excellent", category: "ats", bestFor: "Large companies, government, strict portals (Workday, Taleo)" },
  { id: "harvard", name: "Harvard", blurb: "The careers-office classic", ats: "Excellent", category: "ats", bestFor: "Finance, consulting, law, graduates" },
  { id: "classic", name: "Classic", blurb: "Timeless serif, centred", ats: "Excellent", category: "ats", bestFor: "Any industry, traditional employers" },
  { id: "compact", name: "Compact", blurb: "Dense, fits one page", ats: "Excellent", category: "ats", bestFor: "Experienced people who need one page" },
  { id: "aurora", name: "Aurora", blurb: "Modern, accent headings", ats: "Excellent", category: "modern", bestFor: "Tech, product, startups" },
  { id: "corporate", name: "Corporate", blurb: "Shaded section bars", ats: "Great", category: "modern", bestFor: "Operations, sales, management" },
  { id: "nordic", name: "Nordic", blurb: "Dates in a quiet left column", ats: "Great", category: "modern", bestFor: "Design, research, Europe" },
  { id: "minimal", name: "Minimal", blurb: "Airy, gutter headings", ats: "Great", category: "modern", bestFor: "Design-aware roles" },
  { id: "timeline", name: "Timeline", blurb: "Career as a vertical timeline", ats: "Great", category: "modern", bestFor: "Showing progression and promotions" },
  { id: "elegant", name: "Elegant", blurb: "Serif, centred, refined", ats: "Great", category: "modern", bestFor: "Hospitality, luxury, communications" },
  { id: "tech", name: "Tech", blurb: "Mono accents, stack up top", ats: "Great", category: "modern", bestFor: "Engineers, data, DevOps" },
  { id: "executive", name: "Executive", blurb: "Bold colour band", ats: "Great", category: "creative", bestFor: "Senior leaders, directors" },
  { id: "banner", name: "Banner", blurb: "Gradient header, initials badge", ats: "Good", category: "creative", bestFor: "Marketing, creative, direct email" },
  { id: "sidebar", name: "Sidebar", blurb: "Two columns, tinted side", ats: "Good", category: "creative", bestFor: "Sending directly to a person" },
  { id: "columns", name: "Columns", blurb: "Details column on the right", ats: "Good", category: "creative", bestFor: "Skills-heavy profiles, networking" },
];

export const ATS_NOTE: Record<"Excellent" | "Great" | "Good", string> = {
  Excellent: "Single column, standard headings, real text. Parses cleanly in every ATS we know of.",
  Great: "Single column with light styling. Parses well in modern ATS; very old systems may drop some decoration.",
  Good: "Two columns or a coloured header. Great for sending to a person; for strict job portals, prefer an ATS-safe template.",
};

export function ResumeDocument({ resume, className, style }: { resume: Resume; className?: string; style?: CSSProperties }) {
  const Tpl = TEMPLATES[resume.design.template] ?? Aurora;
  const page = pageFor(resume.design.region);
  const titles = SECTION_TITLES[resume.design.region] ?? SECTION_TITLES.us;
  const compact = resume.design.density === "compact";
  const t = resume.design.template;
  const fontDefault = (t === "classic" || t === "harvard") && resume.design.font === "sans" ? "serif" : resume.design.font;
  return (
    <div
      className={cn("cv-page bg-white text-left text-[#1d1d24]", FONT_CLASS[fontDefault], className)}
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
