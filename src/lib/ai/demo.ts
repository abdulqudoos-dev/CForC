/**
 * Demo engine: deterministic, local heuristics that mimic the AI endpoints so
 * the whole product works before an API key is added. Real quality comes from
 * Claude / OpenAI — set ANTHROPIC_API_KEY or OPENAI_API_KEY.
 */
import type { ResumeContent } from "../types";
import type {
  ChatLetterResponse,
  ChatResumeResponse,
  CoverLetterResponse,
  ImproveBulletsResponse,
  TailorResponse,
  LinkedInOut,
  OutreachOut,
} from "../schema";
import { emptyContent, sampleContent } from "../sample";
import { extractKeywords, heuristicFit, AI_CLICHES } from "../analysis";

const DEMO_NOTE = "_(Demo mode — add an API key for full AI.)_";

/* ------------------------------ parsing ------------------------------ */

const HEADINGS: Record<string, keyof ResumeContent | "summary"> = {
  summary: "summary",
  profile: "summary",
  about: "summary",
  objective: "summary",
  "professional summary": "summary",
  experience: "experience",
  "work experience": "experience",
  "professional experience": "experience",
  employment: "experience",
  "employment history": "experience",
  "work history": "experience",
  education: "education",
  skills: "skills",
  "technical skills": "skills",
  "core skills": "skills",
  competencies: "skills",
  "top skills": "skills",
  projects: "projects",
  "personal projects": "projects",
  certifications: "certifications",
  certificates: "certifications",
  licenses: "certifications",
  "licenses & certifications": "certifications",
  "licenses&certifications": "certifications",
  languages: "languages",
};

const DATE_RE =
  /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)\s*(?:-|–|—|to)\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b|present|current|now)/i;

const BULLET_RE = /^\s*(?:[•●▪■◦\-*–·]|\d+\.)\s+/;

export function demoParse(text: string): ResumeContent {
  const c = emptyContent();
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    // collapse letter-spaced headings like "E X P E R I E N C E"
    .map((l) => {
      const compact = l.replace(/ /g, "");
      const spaces = l.length - compact.length;
      return /^[A-Z&/ ]{4,}$/.test(l) && spaces >= compact.length / 2 - 1 ? compact : l;
    })
    .filter(Boolean);

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  const phone = text.match(/(\+?\d[\d\s().-]{7,}\d)/);
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+\/?/i);
  const github = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+\/?/i);
  const site = text.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.(?:dev|io|me|com|co|net|app)(?:\/[\w-]*)?/i);
  c.basics.email = email?.[0] ?? "";
  c.basics.phone = phone?.[0]?.trim() ?? "";
  c.basics.linkedin = linkedin?.[0]?.replace(/^https?:\/\/(www\.)?/, "") ?? "";
  c.basics.github = github?.[0]?.replace(/^https?:\/\/(www\.)?/, "") ?? "";
  if (site && !/linkedin|github/i.test(site[0]) && !c.basics.email.includes(site[0]))
    c.basics.website = site[0].replace(/^https?:\/\/(www\.)?/, "");

  // Name: first line that looks like a name
  const nameLine = lines.find((l) => /^[A-Za-z][A-Za-z'.-]+(?:\s+[A-Za-z][A-Za-z'.-]+){1,3}$/.test(l) && !HEADINGS[l.toLowerCase()]);
  if (nameLine) c.basics.name = nameLine.replace(/\b\w/g, (m) => m.toUpperCase());
  const nameIdx = nameLine ? lines.indexOf(nameLine) : -1;
  const maybeHeadline = lines[nameIdx + 1];
  if (maybeHeadline && maybeHeadline.length < 70 && !/@|\d{3}/.test(maybeHeadline) && !HEADINGS[maybeHeadline.toLowerCase()])
    c.basics.headline = maybeHeadline;
  const loc = text.match(/\b([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?,\s?(?:[A-Z]{2}|[A-Z][a-zA-Z]+))\b/);
  if (loc) c.basics.location = loc[1];

  // Split into sections
  let current: string | null = null;
  const buckets: Record<string, string[]> = {};
  for (const l of lines) {
    const key = HEADINGS[l.toLowerCase().replace(/[:\s]+$/, "")];
    if (key && l.length < 40) {
      current = key;
      buckets[current] = buckets[current] || [];
      continue;
    }
    if (current) buckets[current].push(l);
  }

  if (buckets.summary) c.basics.summary = buckets.summary.join(" ").slice(0, 600);

  // Experience: a date line starts a role; the line(s) before give role/company.
  const exp = buckets.experience || [];
  let cur: ResumeContent["experience"][number] | null = null;
  for (let i = 0; i < exp.length; i++) {
    const l = exp[i];
    const d = l.match(DATE_RE);
    if (d) {
      const headerText = l.replace(DATE_RE, "").replace(/[|,–—-]\s*$/, "").trim();
      const prev: string = !headerText && i > 0 && !BULLET_RE.test(exp[i - 1]) ? exp[i - 1] : headerText;
      if (cur && prev === exp[i - 1] && cur.bullets[cur.bullets.length - 1] === prev) cur.bullets.pop();
      const [a, b]: string[] = prev.split(/\s+(?:at|@|\||,|–|—|-)\s+/);
      cur = {
        id: "",
        role: (a || prev || "Role").trim(),
        company: (b || "").trim(),
        location: "",
        start: d[1],
        end: /present|current|now/i.test(d[2]) ? "" : d[2],
        current: /present|current|now/i.test(d[2]),
        bullets: [],
      };
      c.experience.push(cur);
    } else if (cur) {
      const t = l.replace(BULLET_RE, "");
      const last = cur.bullets[cur.bullets.length - 1];
      if (!BULLET_RE.test(l) && last && !/[.!?]$/.test(last) && /^[a-z0-9(]/.test(t)) cur.bullets[cur.bullets.length - 1] = `${last} ${t}`;
      else if (BULLET_RE.test(l) || t.length > 45) cur.bullets.push(t);
      else if (!cur.company) cur.company = t;
      else cur.bullets.push(t);
    }
  }

  // Education
  const edu = buckets.education || [];
  for (let i = 0; i < edu.length; i++) {
    const l = edu[i];
    if (/(university|college|institute|school|academy)/i.test(l)) {
      const yr = /((?:19|20)\d{2})(?:\s*(?:-|–|—|to)\s*((?:19|20)\d{2}|present))?/i;
      const d = l.match(yr) || (edu[i + 1] || "").match(yr) || (edu[i - 1] || "").match(yr);
      const deg = edu.slice(Math.max(0, i - 1), i + 2).find((x) => /(b\.?s|b\.?a|m\.?s|mba|bachelor|master|ph\.?d|diploma|bsc|msc)/i.test(x));
      c.education.push({
        id: "",
        school: l.replace(DATE_RE, "").replace(yr, "").trim(),
        degree: deg ? deg.replace(DATE_RE, "").replace(yr, "").trim() : "",
        field: "",
        location: "",
        start: d?.[1] ?? "",
        end: d?.[2] ?? "",
        details: "",
      });
    }
  }

  // Skills
  const skillText = (buckets.skills || []).join(", ");
  const items = skillText
    .split(/[,•|;·]|\s{2,}/)
    .map((s) => s.replace(BULLET_RE, "").replace(/^[A-Za-z ]+:\s*/, "").trim())
    .filter((s) => s && s.length < 40);
  if (items.length) c.skills.push({ id: "", name: "Skills", items: [...new Set(items)].slice(0, 30) });

  // Projects
  const prj = buckets.projects || [];
  let p: ResumeContent["projects"][number] | null = null;
  for (const l of prj) {
    if (!BULLET_RE.test(l) && l.length < 60) {
      p = { id: "", name: l, link: "", description: "", bullets: [] };
      c.projects.push(p);
    } else if (p) p.bullets.push(l.replace(BULLET_RE, ""));
  }

  (buckets.certifications || []).forEach((l) =>
    c.certifications.push({ id: "", name: l.replace(BULLET_RE, ""), issuer: "", date: (l.match(/\b(19|20)\d{2}\b/) || [""])[0] }),
  );
  (buckets.languages || [])
    .join(", ")
    .split(/[,•|;]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((l) => {
      const [name, level] = l.split(/[(\-–:]/);
      c.languages.push({ id: "", name: name.trim(), level: (level || "").replace(")", "").trim() });
    });

  if (!c.basics.summary && c.experience[0]) {
    c.basics.summary = `${c.basics.headline || c.experience[0].role} with experience at ${c.experience
      .slice(0, 2)
      .map((e) => e.company)
      .filter(Boolean)
      .join(" and ")}.`;
  }
  return c;
}

/* ----------------------------- generation ---------------------------- */

export function demoGenerate(prompt: string, role: string): ResumeContent {
  const c = sampleContent();
  const name = prompt.match(/(?:i'?m|i am|name is|my name's)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/);
  const years = prompt.match(/(\d+)\+?\s*(?:years|yrs)/i);
  c.basics.name = name?.[1] ?? "Your Name";
  c.basics.headline = role || "Professional";
  c.basics.email = "you@email.com";
  c.basics.phone = "";
  c.basics.website = "";
  c.basics.github = "";
  c.basics.linkedin = "";
  c.basics.summary = `${role || "Professional"}${years ? ` with ${years[1]} years of experience` : ""}. ${prompt
    .split(/[.!?]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20)
    .slice(0, 2)
    .join(". ")}.`.replace(/\.\./g, ".");
  const kws = extractKeywords(prompt, 12);
  if (kws.length) c.skills = [{ id: "", name: "Skills", items: kws.map((k) => k.replace(/\b\w/g, (m) => m.toUpperCase())) }];
  c.experience = c.experience.slice(0, 1).map((e) => ({
    ...e,
    id: "",
    role: role || e.role,
    company: "Company name",
    bullets: prompt
      .split(/[.!?\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 25)
      .slice(0, 4)
      .map((s) => s[0].toUpperCase() + s.slice(1)),
  }));
  if (!c.experience[0]?.bullets.length && c.experience[0])
    c.experience[0].bullets = ["Describe a result you delivered here — what changed because of your work?"];
  c.projects = [];
  c.certifications = [];
  return c;
}

/* ------------------------------- chat -------------------------------- */

const TEMPLATE_WORDS = ["aurora", "classic", "minimal", "executive", "sidebar", "compact", "harvard", "plain", "timeline", "nordic", "elegant", "tech", "corporate", "banner", "columns"] as const;
const COLOR_WORDS: Record<string, string> = {
  blue: "#2563eb",
  indigo: "#4f46e5",
  purple: "#9333ea",
  violet: "#7c3aed",
  green: "#16a34a",
  teal: "#0d9488",
  red: "#dc2626",
  rose: "#e11d48",
  pink: "#db2777",
  orange: "#ea580c",
  amber: "#d97706",
  gold: "#ca8a04",
  black: "#111827",
  slate: "#334155",
  navy: "#1e3a8a",
};

const capFirst = (t: string) => {
  const s = t.trim();
  return s ? s[0].toUpperCase() + s.slice(1) : s;
};

export function demoChatResume(message: string, content: ResumeContent): ChatResumeResponse {
  const m = message.toLowerCase();
  const next: ResumeContent = structuredClone(content);
  const changes: string[] = [];
  const design: ChatResumeResponse["design"] = { template: null, accent: null, font: null, density: null };

  const tpl = TEMPLATE_WORDS.find((t) => m.includes(t)) ?? (/\bats\b/.test(m) && /(friendly|safe|simple|proof)/.test(m) ? "plain" : undefined);
  if (tpl && /(template|layout|style|switch|use|change|make|ats)/.test(m)) {
    design.template = tpl;
    changes.push(`Switched to ${tpl} template`);
  }
  const color = Object.keys(COLOR_WORDS).find((k) => new RegExp(`\\b${k}\\b`).test(m));
  if (color && /(colou?r|accent|theme)/.test(m)) {
    design.accent = COLOR_WORDS[color];
    changes.push(`Accent colour → ${color}`);
  }
  if (/serif/.test(m) && /font/.test(m)) {
    design.font = /sans/.test(m) ? "sans" : "serif";
    changes.push(`Font → ${design.font}`);
  }
  if (/(compact|one page|1 page|fit on one)/.test(m)) {
    design.density = "compact";
    changes.push("Compact spacing");
  }

  const addSkill = message.match(/add\s+(.+?)\s+(?:to|in)\s+(?:my\s+)?skills/i);
  if (addSkill) {
    const items = addSkill[1].split(/,|\band\b/).map((s) => s.trim()).filter(Boolean);
    if (!next.skills.length) next.skills.push({ id: "", name: "Skills", items: [] });
    next.skills[0].items = [...new Set([...next.skills[0].items, ...items])];
    changes.push(`Added ${items.join(", ")} to skills`);
  }
  const removeSkill = message.match(/remove\s+(.+?)\s+from\s+(?:my\s+)?skills/i);
  if (removeSkill) {
    const target = removeSkill[1].toLowerCase();
    next.skills = next.skills.map((g) => ({ ...g, items: g.items.filter((i) => i.toLowerCase() !== target) }));
    changes.push(`Removed ${removeSkill[1]} from skills`);
  }
  const headline = message.match(/(?:headline|title)\s+(?:to|as)\s+["“]?(.+?)["”]?$/i);
  if (headline) {
    next.basics.headline = headline[1];
    changes.push("Updated headline");
  }
  if (/summary/.test(m) && /(short|concise|punch|tight|trim)/.test(m)) {
    const s = next.basics.summary.split(/(?<=\.)\s+/);
    next.basics.summary = s.slice(0, Math.max(1, Math.ceil(s.length / 2))).join(" ");
    changes.push("Tightened summary");
  }
  if (/(human|cliche|cliché|buzzword|ai.?sound|natural)/.test(m)) {
    const swap = (t: string) =>
      AI_CLICHES.reduce((acc, c) => {
        const simple = /^[a-z ]+$/.test(c.suggestion) && c.suggestion.split(" ").length <= 2 ? c.suggestion : "";
        return acc.replace(new RegExp(`\\b${c.phrase}\\b`, "gi"), simple);
      }, t).replace(/\s{2,}/g, " ");
    const swapCap = (t: string) => capFirst(swap(t));
    next.basics.summary = swapCap(next.basics.summary);
    next.experience = next.experience.map((e) => ({ ...e, bullets: e.bullets.map(swapCap) }));
    changes.push("Removed AI-sounding phrases");
  }

  const contentChanged = JSON.stringify(next) !== JSON.stringify(content);
  return {
    reply: changes.length
      ? `Done — ${changes.join(", ").toLowerCase()}. ${DEMO_NOTE}`
      : `In demo mode I can switch templates/colours, add or remove skills, tighten the summary and strip buzzwords. With an API key I can rewrite anything you ask. ${DEMO_NOTE}`,
    changes,
    updatedResume: contentChanged ? next : null,
    design,
    followUps: ["Make my summary shorter", "Switch to the classic template", "Remove AI-sounding phrases"],
  };
}

export function demoChatLetter(message: string, body: string): ChatLetterResponse {
  const m = message.toLowerCase();
  let next = body;
  const changes: string[] = [];
  if (/(short|concise|trim|150)/.test(m)) {
    const paras = body.split(/\n\s*\n/);
    next = [paras[0], paras[1], paras[paras.length - 2], paras[paras.length - 1]].filter(Boolean).join("\n\n");
    changes.push("Shortened letter");
  }
  if (/(formal)/.test(m)) {
    next = next.replace(/^Hi /m, "Dear ").replace(/Thanks,/g, "Kind regards,");
    changes.push("More formal greeting and sign-off");
  }
  const LETTER_WORDS = ["match", "modern", "classic", "harvard", "plain", "minimal", "executive", "sidebar", "banner", "elegant", "corporate", "tech", "memo"] as const;
  let template: (typeof LETTER_WORDS)[number] | null = null;
  if (/(template|design|look|style|layout|match)/.test(m)) {
    template = /match|same as (my )?cv|like my cv/.test(m) ? "match" : (LETTER_WORDS.find((w) => w !== "match" && m.includes(w)) ?? null);
    if (template) changes.push(`Letter design → ${template}`);
  }
  const bodyChanged = next !== body;
  return {
    reply: changes.length ? `Done — ${changes.join(", ").toLowerCase()}. ${DEMO_NOTE}` : `I can shorten the letter, make it more formal or change its design in demo mode. ${DEMO_NOTE}`,
    changes,
    template,
    updatedBody: bodyChanged ? next : null,
    followUps: ["Make it shorter", "Make it more formal"],
  };
}

/* ------------------------------ tailoring ----------------------------- */

export function demoTailor(content: ResumeContent, jd: string, company = ""): TailorResponse {
  const fit = heuristicFit(content, jd);
  const co = company.toLowerCase();
  if (co) fit.missing = fit.missing.filter((m) => !co.includes(m) && !m.includes(co));
  const next: ResumeContent = structuredClone(content);
  const kws = new Set(fit.matched);
  next.skills = next.skills.map((g) => ({
    ...g,
    items: [...g.items].sort((a, b) => Number(kws.has(b.toLowerCase())) - Number(kws.has(a.toLowerCase()))),
  }));
  next.experience = next.experience.map((e) => ({
    ...e,
    bullets: [...e.bullets].sort(
      (a, b) =>
        fit.matched.filter((k) => b.toLowerCase().includes(k)).length -
        fit.matched.filter((k) => a.toLowerCase().includes(k)).length,
    ),
  }));
  const title = jd.match(/^(?:job title|title|role)[:\s]+(.+)$/im)?.[1];
  if (title && !next.basics.headline) next.basics.headline = title.trim();
  return {
    updatedResume: next,
    changes: ["Moved the most relevant bullets to the top of each role", "Reordered skills to lead with job keywords"],
    unsupported: fit.missing.slice(0, 6),
    fit,
  };
}

/* ---------------------------- cover letter ---------------------------- */

export function demoCoverLetter(
  content: ResumeContent,
  opts: { company: string; role: string; hiringManager: string; tone: string; length: string },
): CoverLetterResponse {
  const b = content.basics;
  const top = content.experience[0];
  const best = top?.bullets.find((x) => /\d/.test(x)) || top?.bullets[0] || "";
  const second = content.experience[1]?.bullets.find((x) => /\d/.test(x)) || "";
  const greet = opts.tone === "formal" ? "Dear" : "Hi";
  const who = opts.hiringManager || `${opts.company || "the"} hiring team`;
  const clean = (s: string) => s.trim().replace(/\.$/, "");
  const paras = [
    `${greet} ${who},`,
    `${best ? `As ${/^[aeiou]/i.test(top.role) ? "an" : "a"} ${top.role || "member of the team"} at ${top.company}, one result I'm proud of: ${clean(best)}.` : `I've spent my career as ${b.headline ? `a ${b.headline}` : "a professional"}.`} That's the kind of work I'd like to do as ${opts.role ? `your ${opts.role}` : "part of your team"}${opts.company ? ` at ${opts.company}` : ""}.`,
    opts.length === "short"
      ? ""
      : `${second ? `Before that, at ${content.experience[1].company}: ${clean(second)}. ` : ""}I work best close to the people using what I build, and I like owning problems from first sketch to shipped result.`,
    `I'd welcome a short conversation about what you're working on and where I could help.`,
    `${opts.tone === "formal" ? "Kind regards" : "Thanks"},\n${b.name || "Your Name"}`,
  ].filter(Boolean);
  return {
    subject: `${opts.role || "Application"} — ${b.name || "Your Name"}`,
    body: paras.join("\n\n"),
    hooks: [best, second].filter(Boolean),
  };
}

/* ------------------------------ improve ------------------------------- */

const WEAK: [RegExp, string][] = [
  [/^responsible for\s+/i, "Owned "],
  [/^helped (to )?/i, "Helped "],
  [/^worked on\s+/i, "Built "],
  [/^was involved in\s+/i, "Contributed to "],
  [/^assisted (with|in)\s+/i, "Supported "],
  [/^tasked with\s+/i, "Delivered "],
  [/^in charge of\s+/i, "Led "],
];

export function demoImprove(bullets: string[]): ImproveBulletsResponse {
  const out = bullets.map((b) => {
    let t = b.trim();
    for (const [re, rep] of WEAK) t = t.replace(re, rep);
    for (const c of AI_CLICHES) {
      const simple = /^[a-z ]+$/.test(c.suggestion) && c.suggestion.split(" ").length <= 2 ? c.suggestion : "";
      t = t.replace(new RegExp(`\\b${c.phrase}\\b`, "gi"), simple).replace(/\s{2,}/g, " ");
    }
    t = t[0]?.toUpperCase() + t.slice(1);
    return t.endsWith(".") ? t : `${t}.`;
  });
  return {
    bullets: out,
    questions: bullets
      .filter((b) => !/\d/.test(b))
      .slice(0, 3)
      .map((b) => `What changed after “${b.slice(0, 40)}${b.length > 40 ? "…" : ""}”? Any number (users, %, time saved, revenue)?`),
  };
}

/* ------------------------------ outreach ------------------------------ */


function bestResult(content: ResumeContent) {
  for (const e of content.experience) {
    const b = e.bullets.find((x) => /\d/.test(x)) || e.bullets.find(Boolean);
    if (b) return { text: b.trim().replace(/\.$/, ""), company: e.company, role: e.role };
  }
  return null;
}

export function demoOutreach(
  content: ResumeContent,
  job: { company: string; role: string; contactName: string },
): OutreachOut {
  const first = (content.basics.name || "Your Name").split(/\s+/)[0];
  const hi = job.contactName ? `Hi ${job.contactName.split(/\s+/)[0]},` : "Hi there,";
  const best = bestResult(content);
  const proof = best ? `At ${best.company}, I ${best.text.charAt(0).toLowerCase()}${best.text.slice(1)}.` : `I work as ${content.basics.headline || "a professional in this field"}.`;
  const role = job.role || "the open role";
  const co = job.company || "your team";
  let note = `${hi} I applied for ${role} at ${co}. ${best ? `Recent result: ${best.text}.` : ""} Would be glad to connect. – ${first}`;
  if (note.length > 280) note = `${note.slice(0, 274).replace(/\s+\S*$/, "")}… – ${first}`;
  return {
    email: {
      subject: `${role} — ${content.basics.name || first}`,
      body: `${hi}\n\nI just applied for ${role} at ${co}. ${proof} That's the kind of work the role describes, and I'd like to do more of it with you.\n\nWould a 15-minute call next week be useful? My CV is attached.\n\nThanks,\n${first}`,
    },
    linkedinNote: { subject: "", body: note },
    linkedinMessage: {
      subject: "",
      body: `${hi} thanks for connecting. I applied for ${role} at ${co}. ${proof}\n\nIf you're the right person to talk to about the role, I'd love 15 minutes. If not, could you point me to who is?\n\n${first}`,
    },
    followUp: {
      subject: `Following up — ${role}`,
      body: `${hi}\n\nI applied for ${role} at ${co} last week and wanted to check in. I'm still very interested — ${proof.charAt(0).toLowerCase()}${proof.slice(1)}\n\nHappy to share anything else that helps.\n\nThanks,\n${first}`,
    },
    thankYou: {
      subject: `Thank you — ${role} interview`,
      body: `${hi}\n\nThanks for your time today. I enjoyed hearing about [topic we discussed], and it made me more excited about ${role} at ${co}.\n\n${proof} I'd bring the same focus to your team.\n\nLooking forward to the next steps.\n\nBest,\n${first}`,
    },
  };
}

/* ------------------------------ LinkedIn ------------------------------ */

export function demoLinkedIn(content: ResumeContent, targetRole: string): LinkedInOut {
  const b = content.basics;
  const role = targetRole || b.headline || content.experience[0]?.role || "Professional";
  const best = bestResult(content);
  const skills = content.skills.flatMap((s) => s.items).map((x) => x.trim()).filter(Boolean);
  const top = skills.slice(0, 3).join(", ");
  return {
    headlines: [
      `${role}${top ? ` · ${top}` : ""}`,
      `${role}${content.experience[0]?.company ? ` at ${content.experience[0].company}` : ""}${best ? ` — ${best.text.split(",")[0].slice(0, 90)}` : ""}`,
      `${role} helping teams ship work that users notice`,
    ].map((h) => h.slice(0, 220)),
    about: [
      b.summary || `I'm a ${role.toLowerCase()}.`,
      best ? `Recently at ${best.company}: ${best.text}.` : "",
      top ? `I work mostly with ${top}.` : "",
      `I'm open to ${role} roles — the best way to reach me is a message here${b.email ? ` or ${b.email}` : ""}.`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    experiences: content.experience.map((e) => ({
      id: e.id,
      role: e.role,
      company: e.company,
      description: [`${e.role} at ${e.company}.`, ...e.bullets.filter(Boolean).slice(0, 4).map((x) => `• ${x}`)].join("\n"),
    })),
    skills: skills.slice(0, 10),
    tips: [
      "Use a clear, friendly headshot and a simple banner related to your field.",
      "Turn on “Open to work” for recruiters only if you're job hunting quietly.",
      "Ask two former colleagues for short recommendations that mention a specific result.",
    ],
  };
}
