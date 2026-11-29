import type { Profile, Resume, ResumeContent } from "./types";

export function emptyProfile(): Profile {
  return {
    name: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    website: "",
    links: [],
    workAuthorization: "",
    noticePeriod: "",
    salaryExpectation: "",
    workMode: "",
    relocation: "",
    yearsExperience: "",
    about: "",
    goals: "",
    voiceSample: "",
    preferences: "",
    defaultResumeId: null,
  };
}

/** Plain-text summary of the profile sent to the AI as extra, user-confirmed facts. */
export function profileContext(p: Profile): string {
  const lines: string[] = [];
  const add = (label: string, v: string) => v.trim() && lines.push(`${label}: ${v.trim()}`);
  add("Name", p.name);
  add("Headline", p.headline);
  add("Location", p.location);
  add("Years of experience", p.yearsExperience);
  add("Work authorization", p.workAuthorization);
  add("Notice period / availability", p.noticePeriod);
  add("Preferred work mode", p.workMode);
  add("Open to relocation", p.relocation);
  add("Career goals / target roles", p.goals);
  add("Extra facts about me (true, may be used)", p.about);
  add("Style preferences", p.preferences);
  if (p.voiceSample.trim()) lines.push(`Sample of my own writing (match this voice):\n"""\n${p.voiceSample.trim().slice(0, 2500)}\n"""`);
  return lines.join("\n");
}

export interface QuickItem {
  key: string;
  label: string;
  value: string;
  href?: string;
}

const withProto = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);

/** The things people copy-paste into application forms, in order. */
export function quickItems(p: Profile): QuickItem[] {
  const items: QuickItem[] = [
    { key: "name", label: "Full name", value: p.name },
    { key: "email", label: "Email", value: p.email, href: p.email ? `mailto:${p.email}` : undefined },
    { key: "phone", label: "Phone", value: p.phone },
    { key: "location", label: "Location", value: p.location },
    { key: "linkedin", label: "LinkedIn", value: p.linkedin, href: p.linkedin ? withProto(p.linkedin) : undefined },
    { key: "github", label: "GitHub", value: p.github, href: p.github ? withProto(p.github) : undefined },
    { key: "portfolio", label: "Portfolio", value: p.portfolio, href: p.portfolio ? withProto(p.portfolio) : undefined },
    { key: "website", label: "Website", value: p.website, href: p.website ? withProto(p.website) : undefined },
    ...p.links.map((l) => ({ key: l.id, label: l.label || "Link", value: l.url, href: l.url ? withProto(l.url) : undefined })),
    { key: "workAuthorization", label: "Work authorization", value: p.workAuthorization },
    { key: "noticePeriod", label: "Notice period", value: p.noticePeriod },
    { key: "salaryExpectation", label: "Salary expectation", value: p.salaryExpectation },
    { key: "yearsExperience", label: "Years of experience", value: p.yearsExperience },
  ];
  return items.filter((i) => i.value.trim());
}

/** Fill empty CV contact fields from the profile (never overwrites). */
export function fillBasicsFromProfile(c: ResumeContent, p: Profile): ResumeContent {
  const b = { ...c.basics };
  const map: [keyof typeof b, string][] = [
    ["name", p.name],
    ["headline", p.headline],
    ["email", p.email],
    ["phone", p.phone],
    ["location", p.location],
    ["linkedin", p.linkedin],
    ["github", p.github],
    ["website", p.portfolio || p.website],
  ];
  for (const [k, v] of map) if (!b[k]?.trim() && v.trim()) b[k] = v;
  return { ...c, basics: b };
}

/** Fill empty profile fields from a CV (first CV seeds the profile automatically). */
export function fillProfileFromResume(p: Profile, c: ResumeContent): Profile {
  const b = c.basics;
  const next = { ...p };
  const map: [keyof Profile, string][] = [
    ["name", b.name],
    ["headline", b.headline],
    ["email", b.email],
    ["phone", b.phone],
    ["location", b.location],
    ["linkedin", b.linkedin],
    ["github", b.github],
    ["website", b.website],
  ];
  for (const [k, v] of map) if (typeof next[k] === "string" && !(next[k] as string).trim() && v?.trim()) (next[k] as string) = v;
  return next;
}

export function profileCompleteness(p: Profile) {
  const keys: (keyof Profile)[] = ["name", "email", "phone", "location", "linkedin", "headline", "about", "workAuthorization"];
  const done = keys.filter((k) => String(p[k] ?? "").trim()).length;
  return Math.round((done / keys.length) * 100);
}

export function masterResume(resumes: Resume[], p: Profile): Resume | null {
  return resumes.find((r) => r.id === p.defaultResumeId) ?? resumes.find((r) => !r.targetJob?.company) ?? resumes[0] ?? null;
}
