import type { JobFit, ResumeContent } from "./types";

/* ------------------------------------------------------------------ */
/* Plain-text rendering — what an ATS parser actually "sees".          */
/* ------------------------------------------------------------------ */

export function resumeToPlainText(c: ResumeContent): string {
  const b = c.basics;
  const out: string[] = [];
  if (b.name) out.push(b.name.toUpperCase());
  if (b.headline) out.push(b.headline);
  const contact = [b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean);
  if (contact.length) out.push(contact.join(" | "));
  if (b.summary) out.push("", "SUMMARY", b.summary);
  if (c.experience.length) {
    out.push("", "EXPERIENCE");
    for (const e of c.experience) {
      out.push(
        `${e.role}${e.company ? `, ${e.company}` : ""}${e.location ? ` — ${e.location}` : ""}`,
        `${e.start}${e.start || e.end || e.current ? " – " : ""}${e.current ? "Present" : e.end}`,
      );
      e.bullets.filter(Boolean).forEach((x) => out.push(`• ${x}`));
      out.push("");
    }
  }
  if (c.projects.length) {
    out.push("PROJECTS");
    for (const p of c.projects) {
      out.push(`${p.name}${p.link ? ` (${p.link})` : ""}`);
      if (p.description) out.push(p.description);
      p.bullets.filter(Boolean).forEach((x) => out.push(`• ${x}`));
      out.push("");
    }
  }
  if (c.skills.length) {
    out.push("SKILLS");
    c.skills.forEach((s) => out.push(`${s.name ? `${s.name}: ` : ""}${s.items.join(", ")}`));
    out.push("");
  }
  if (c.education.length) {
    out.push("EDUCATION");
    for (const e of c.education) {
      out.push(`${[e.degree, e.field].filter(Boolean).join(" in ")}${e.school ? `, ${e.school}` : ""}`);
      const when = [e.start, e.end].filter(Boolean).join(" – ");
      if (when || e.location) out.push([when, e.location].filter(Boolean).join(" | "));
      if (e.details) out.push(e.details);
    }
    out.push("");
  }
  if (c.certifications.length) {
    out.push("CERTIFICATIONS");
    c.certifications.forEach((x) => out.push([x.name, x.issuer, x.date].filter(Boolean).join(" — ")));
    out.push("");
  }
  if (c.languages.length) {
    out.push("LANGUAGES");
    out.push(c.languages.map((l) => `${l.name}${l.level ? ` (${l.level})` : ""}`).join(", "));
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/* ------------------------------------------------------------------ */
/* Keyword extraction                                                  */
/* ------------------------------------------------------------------ */

const STOP = new Set(
  `a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with you your yours yourself yourselves
  role team work working job position candidate candidates company we're you'll you're ability strong excellent good great years year experience experienced plus preferred required requirements responsibilities qualifications including include etc new across within using use well also must able help ensure skills skill knowledge understanding environment opportunity looking join based like make day per one two three four five every own key level high fast paced world class best global apply applicants equal employer benefits salary range offer`.split(
    /\s+/,
  ),
);

/** Multi-word phrases worth matching as a single keyword. */
const PHRASES = [
  "machine learning",
  "data analysis",
  "project management",
  "product management",
  "customer success",
  "stakeholder management",
  "user research",
  "ci/cd",
  "a/b testing",
  "design systems",
  "system design",
  "rest api",
  "react native",
  "next.js",
  "node.js",
  "google cloud",
  "power bi",
  "unit testing",
  "agile",
  "scrum",
  "cross-functional",
  "go-to-market",
  "financial modeling",
  "patient care",
  "supply chain",
  "content strategy",
  "seo",
  "b2b saas",
];

export function extractKeywords(text: string, limit = 30): string[] {
  const lower = text.toLowerCase();
  const found = new Map<string, number>();
  for (const p of PHRASES) {
    const n = lower.split(p).length - 1;
    if (n > 0) found.set(p, n * 3);
  }
  const tokens = lower
    .replace(/[^a-z0-9+#./\-\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t) && !/^\d+$/.test(t));
  for (const t of tokens) {
    if ([...found.keys()].some((k) => k.includes(" ") && k.split(" ").includes(t))) continue;
    found.set(t, (found.get(t) || 0) + 1);
  }
  // Prefer tech-ish/capitalised terms from the original text
  const proper = new Set(
    (text.match(/\b[A-Z][A-Za-z0-9+#.]{1,}\b/g) || []).map((x) => x.toLowerCase()),
  );
  return [...found.entries()]
    .map(([k, v]) => [k, v + (proper.has(k) ? 1.5 : 0) + (/[+#.]/.test(k) ? 1 : 0)] as const)
    .filter(([k, v]) => v >= 1.5 || k.includes(" "))
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k]) => k);
}

export function keywordMatch(resumeText: string, jd: string) {
  const kws = extractKeywords(jd, 28);
  const hay = resumeText.toLowerCase();
  const matched = kws.filter((k) => hay.includes(k));
  const missing = kws.filter((k) => !hay.includes(k));
  const score = kws.length ? Math.round((matched.length / kws.length) * 100) : 0;
  return { keywords: kws, matched, missing, score };
}

export function heuristicFit(c: ResumeContent, jd: string): JobFit {
  const { matched, missing, score } = keywordMatch(resumeToPlainText(c), jd);
  const adjusted = Math.min(96, Math.round(score * 0.85 + 12));
  const verdict: JobFit["verdict"] =
    adjusted >= 80 ? "strong" : adjusted >= 65 ? "good" : adjusted >= 45 ? "stretch" : "long-shot";
  return {
    score: adjusted,
    verdict,
    summary:
      verdict === "strong"
        ? "You match most of what they ask for. Apply, and lead with your most relevant result."
        : verdict === "good"
          ? "Solid overlap. Address one or two gaps in your summary or cover letter."
          : verdict === "stretch"
            ? "Worth applying if you can show adjacent experience for the missing must-haves."
            : "Big gaps against the core requirements. Consider roles closer to your background.",
    matched: matched.slice(0, 12),
    missing: missing.slice(0, 12),
    suggestions: [
      missing[0] ? `If you have real experience with “${missing[0]}”, add it to a bullet with a result.` : "Lead with your strongest quantified result.",
      "Mirror the job title in your headline if it truthfully describes you.",
      "Move the most relevant role's bullets to the top.",
    ],
  };
}

/* ------------------------------------------------------------------ */
/* ATS health checks                                                   */
/* ------------------------------------------------------------------ */

export interface Check {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export function atsChecks(c: ResumeContent): { score: number; checks: Check[] } {
  const b = c.basics;
  const bullets = [...c.experience.flatMap((e) => e.bullets), ...c.projects.flatMap((p) => p.bullets)].filter(
    Boolean,
  );
  const withNumbers = bullets.filter((x) => /\d/.test(x)).length;
  const longBullets = bullets.filter((x) => x.split(/\s+/).length > 32).length;
  const words = resumeToPlainText(c).split(/\s+/).length;
  const hidden = /[​-‍﻿]/.test(JSON.stringify(c));

  const checks: Check[] = [
    {
      id: "contact",
      label: "Contact details",
      status: b.email && b.phone ? "pass" : b.email || b.phone ? "warn" : "fail",
      detail: b.email && b.phone ? "Email and phone found." : "Add both an email and a phone number.",
    },
    {
      id: "headline",
      label: "Clear job title",
      status: b.headline ? "pass" : "warn",
      detail: b.headline ? `Headline: “${b.headline}”.` : "Add a headline that matches the roles you target.",
    },
    {
      id: "sections",
      label: "Standard section headings",
      status: c.experience.length && c.education.length && c.skills.length ? "pass" : "warn",
      detail: "Parsers look for Experience, Education and Skills headings.",
    },
    {
      id: "dates",
      label: "Dates on every role",
      status: c.experience.every((e) => e.start && (e.end || e.current)) ? "pass" : "warn",
      detail: "Each role should have a start and end (or Present).",
    },
    {
      id: "metrics",
      label: "Quantified results",
      status: bullets.length === 0 ? "fail" : withNumbers / bullets.length >= 0.5 ? "pass" : "warn",
      detail: `${withNumbers} of ${bullets.length} bullets include a number. Aim for at least half.`,
    },
    {
      id: "length",
      label: "Length",
      status: words >= 250 && words <= 900 ? "pass" : "warn",
      detail: `${words} words. 350–750 is typical for 1–2 pages.`,
    },
    {
      id: "bullets",
      label: "Scannable bullets",
      status: longBullets === 0 ? "pass" : "warn",
      detail: longBullets ? `${longBullets} bullets are over 32 words — tighten them.` : "Bullets are a readable length.",
    },
    {
      id: "hidden",
      label: "No hidden text tricks",
      status: hidden ? "fail" : "pass",
      detail: hidden
        ? "Invisible characters found. Recruiters treat hidden keywords as a red flag."
        : "No hidden or invisible keyword stuffing.",
    },
  ];
  const pts = checks.reduce((s, x) => s + (x.status === "pass" ? 1 : x.status === "warn" ? 0.5 : 0), 0);
  return { score: Math.round((pts / checks.length) * 100), checks };
}

/* ------------------------------------------------------------------ */
/* "Sounds human" checker                                              */
/* ------------------------------------------------------------------ */

export const AI_CLICHES: { phrase: string; suggestion: string }[] = [
  { phrase: "i am thrilled", suggestion: "Say what specifically draws you to them." },
  { phrase: "i am excited to apply", suggestion: "Open with a result or a reason instead." },
  { phrase: "leverage", suggestion: "use" },
  { phrase: "leveraged", suggestion: "used" },
  { phrase: "leveraging", suggestion: "using" },
  { phrase: "dynamic", suggestion: "Cut it, or name what changes." },
  { phrase: "synergy", suggestion: "Describe the actual collaboration." },
  { phrase: "results-driven", suggestion: "Show a result instead of claiming it." },
  { phrase: "detail-oriented", suggestion: "Show an example of the detail." },
  { phrase: "passionate about", suggestion: "Show what you did about it." },
  { phrase: "proven track record", suggestion: "Give the track record: numbers, outcomes." },
  { phrase: "team player", suggestion: "Describe a specific collaboration." },
  { phrase: "spearheaded", suggestion: "led / started" },
  { phrase: "utilize", suggestion: "use" },
  { phrase: "utilized", suggestion: "used" },
  { phrase: "seamless", suggestion: "Be concrete about what improved." },
  { phrase: "cutting-edge", suggestion: "Name the technology." },
  { phrase: "fast-paced environment", suggestion: "Say what the pace actually was." },
  { phrase: "in today's", suggestion: "Cut the scene-setting." },
  { phrase: "delve", suggestion: "dig into / look at" },
  { phrase: "tapestry", suggestion: "Cut it." },
  { phrase: "testament to", suggestion: "shows" },
  { phrase: "go-getter", suggestion: "Show initiative with an example." },
  { phrase: "think outside the box", suggestion: "Describe the unusual approach." },
  { phrase: "responsible for", suggestion: "Start with a verb: built, ran, cut, grew." },
  { phrase: "helped to", suggestion: "Say what you did directly." },
  { phrase: "various", suggestion: "Name them or cut it." },
  { phrase: "robust", suggestion: "Say how: faster, fewer errors, more users." },
  { phrase: "unwavering", suggestion: "Cut it." },
  { phrase: "esteemed", suggestion: "Cut it." },
  { phrase: "furthermore", suggestion: "Also / cut it." },
  { phrase: "moreover", suggestion: "Also / cut it." },
];

export interface HumanFlag {
  phrase: string;
  suggestion: string;
  where: string;
  context: string;
}

export function humanCheck(fields: { where: string; text: string }[]) {
  const flags: HumanFlag[] = [];
  let vague = 0;
  let total = 0;
  const openers = new Map<string, number>();
  for (const f of fields) {
    const lower = f.text.toLowerCase();
    if (!f.text.trim()) continue;
    total++;
    for (const c of AI_CLICHES) {
      const idx = lower.indexOf(c.phrase);
      if (idx >= 0) {
        flags.push({
          phrase: c.phrase,
          suggestion: c.suggestion,
          where: f.where,
          context: f.text.slice(Math.max(0, idx - 30), idx + c.phrase.length + 40),
        });
      }
    }
    if (!/\d/.test(f.text) && f.where.startsWith("Bullet")) vague++;
    const first = lower.split(/\s+/)[0];
    if (first && f.where.startsWith("Bullet")) openers.set(first, (openers.get(first) || 0) + 1);
  }
  const repeated = [...openers.entries()].filter(([, n]) => n >= 3).map(([w, n]) => `${n} bullets start with “${w}”`);
  const penalty = flags.length * 7 + repeated.length * 6 + Math.min(vague, 8) * 3;
  const score = Math.max(0, Math.min(100, 100 - penalty));
  return { score, flags, repeated, vague, total };
}

export function resumeHumanFields(c: ResumeContent) {
  const fields: { where: string; text: string }[] = [{ where: "Summary", text: c.basics.summary }];
  c.experience.forEach((e) =>
    e.bullets.forEach((b, i) => fields.push({ where: `Bullet ${i + 1} · ${e.company || e.role}`, text: b })),
  );
  c.projects.forEach((p) =>
    p.bullets.forEach((b, i) => fields.push({ where: `Bullet ${i + 1} · ${p.name}`, text: b })),
  );
  return fields;
}
