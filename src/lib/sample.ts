import type { Resume, ResumeContent, ResumeDesign, CoverLetter } from "./types";
import { uid } from "./utils";

export const DEFAULT_DESIGN: ResumeDesign = {
  template: "aurora",
  accent: "#4f46e5",
  font: "sans",
  region: "us",
  density: "comfortable",
  sectionOrder: ["summary", "experience", "projects", "skills", "education", "certifications", "languages"],
  hidden: [],
};

export const ACCENTS = [
  "#4f46e5",
  "#0ea5e9",
  "#0d9488",
  "#16a34a",
  "#ca8a04",
  "#ea580c",
  "#e11d48",
  "#9333ea",
  "#1e293b",
];

export function emptyContent(): ResumeContent {
  return {
    basics: {
      name: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      summary: "",
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  };
}

export function sampleContent(): ResumeContent {
  return {
    basics: {
      name: "Amira Khan",
      headline: "Senior Product Engineer",
      email: "amira.khan@email.com",
      phone: "+1 (415) 555-0142",
      location: "San Francisco, CA",
      website: "amirakhan.dev",
      linkedin: "linkedin.com/in/amirakhan",
      github: "github.com/amirakhan",
      summary:
        "Product engineer with 7 years building customer-facing web apps at fintech and B2B SaaS companies. Shipped a payments onboarding flow used by 40k merchants and led a 5-person team through a Next.js migration that cut page load times by half.",
    },
    experience: [
      {
        id: "exp_s1",
        company: "Ledgerly",
        role: "Senior Product Engineer",
        location: "San Francisco, CA",
        start: "Mar 2022",
        end: "",
        current: true,
        bullets: [
          "Rebuilt merchant onboarding in Next.js and TypeScript, lifting completion from 58% to 81% across 40k sign-ups.",
          "Led a 5-engineer migration off a legacy Angular app; median page load dropped from 3.8s to 1.6s.",
          "Introduced feature-flagged releases and Playwright tests, cutting production incidents by 35% quarter over quarter.",
        ],
      },
      {
        id: "exp_s2",
        company: "Northwind Analytics",
        role: "Frontend Engineer",
        location: "Remote",
        start: "Jul 2019",
        end: "Feb 2022",
        current: false,
        bullets: [
          "Designed a reusable chart component library adopted by 6 product teams.",
          "Owned the dashboard builder used by 1,200 enterprise accounts; reduced support tickets by 22%.",
          "Mentored 3 junior engineers through code review and pairing sessions.",
        ],
      },
    ],
    education: [
      {
        id: "edu_s3",
        school: "University of California, Davis",
        degree: "B.S.",
        field: "Computer Science",
        location: "Davis, CA",
        start: "2015",
        end: "2019",
        details: "Dean's List, ACM chapter lead",
      },
    ],
    skills: [
      { id: "sk_s4", name: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL"] },
      { id: "sk_s5", name: "Frameworks", items: ["React", "Next.js", "Node.js", "Tailwind CSS"] },
      { id: "sk_s6", name: "Tools", items: ["PostgreSQL", "Supabase", "Playwright", "Figma", "AWS"] },
    ],
    projects: [
      {
        id: "prj_s7",
        name: "Splitwise-style expense app",
        link: "github.com/amirakhan/split",
        description: "Open-source side project",
        bullets: ["Real-time sync with Supabase; 2.3k GitHub stars and 40 contributors."],
      },
    ],
    certifications: [
      { id: "cert_s8", name: "AWS Certified Developer – Associate", issuer: "Amazon Web Services", date: "2023" },
    ],
    languages: [
      { id: "lang_s9", name: "English", level: "Native" },
      { id: "lang_s10", name: "Urdu", level: "Fluent" },
    ],
  };
}

/** Deterministic preview resume (safe for server prerendering). */
export function sampleResume(design: Partial<ResumeDesign> = {}, id = "sample"): Resume {
  return {
    id,
    title: "Sample CV",
    ...sampleContent(),
    design: { ...DEFAULT_DESIGN, ...design },
    createdAt: 0,
    updatedAt: 0,
  };
}

export function newResume(content: ResumeContent, title?: string, design?: Partial<ResumeDesign>): Resume {
  const now = Date.now();
  return {
    id: uid("cv"),
    title: title || (content.basics.name ? `${content.basics.name} — CV` : "Untitled CV"),
    ...content,
    design: { ...DEFAULT_DESIGN, ...design },
    createdAt: now,
    updatedAt: now,
  };
}

export function newCoverLetter(partial: Partial<CoverLetter> = {}): CoverLetter {
  const now = Date.now();
  return {
    id: uid("cl"),
    title: partial.company ? `Cover letter — ${partial.company}` : "Untitled cover letter",
    resumeId: null,
    company: "",
    role: "",
    hiringManager: "",
    jobDescription: "",
    tone: "warm",
    length: "standard",
    body: "",
    accent: "#4f46e5",
    template: "match",
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

/** Ensure every list item has an id (AI returns "" for new items). */
export function normalizeContent(c: ResumeContent): ResumeContent {
  const fix = <T extends { id: string }>(arr: T[], p: string) =>
    (arr || []).map((x) => ({ ...x, id: x.id && x.id.length > 2 ? x.id : uid(p) }));
  return {
    basics: { ...emptyContent().basics, ...(c.basics || {}) },
    experience: fix(c.experience, "exp").map((e) => ({ ...e, bullets: e.bullets || [] })),
    education: fix(c.education, "edu"),
    skills: fix(c.skills, "sk").map((s) => ({ ...s, items: s.items || [] })),
    projects: fix(c.projects, "prj").map((p) => ({ ...p, bullets: p.bullets || [] })),
    certifications: fix(c.certifications, "cert"),
    languages: fix(c.languages, "lang"),
  };
}

export function contentOf(r: Resume): ResumeContent {
  return {
    basics: r.basics,
    experience: r.experience,
    education: r.education,
    skills: r.skills,
    projects: r.projects,
    certifications: r.certifications,
    languages: r.languages,
  };
}

/** Deterministic preview letter (safe for server prerendering). */
export function sampleLetter(partial: Partial<CoverLetter> = {}): CoverLetter {
  return {
    id: "sample-letter",
    title: "Cover letter — Stripe",
    resumeId: "sample",
    company: "Stripe",
    role: "Staff Frontend Engineer",
    hiringManager: "Priya Patel",
    jobDescription: "",
    tone: "warm",
    length: "standard",
    accent: "#4f46e5",
    template: "modern",
    createdAt: 0,
    updatedAt: Date.UTC(2026, 10, 28),
    body: `Hi Priya,

Last year I rebuilt Ledgerly's merchant onboarding and lifted completion from 58% to 81% across 40,000 sign-ups. Your post talks about making onboarding feel instant for new businesses — that's exactly the problem I like working on.

I also led our move off a legacy Angular app, which cut median page load from 3.8s to 1.6s. The habits that made it work are the ones I'd bring to Stripe: measure first, ship in small steps, and keep the team close to the people using what we build.

Before Ledgerly, I owned the dashboard builder at Northwind Analytics, used by 1,200 enterprise accounts, and reduced support tickets by 22% by fixing the parts customers actually struggled with.

Could we find 20 minutes next week to talk about the role?

Thanks,
Amira Khan`,
    ...partial,
  };
}
