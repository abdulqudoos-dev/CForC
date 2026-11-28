export type TemplateId = "aurora" | "classic" | "minimal" | "executive" | "sidebar" | "compact";
export type FontId = "sans" | "serif" | "grotesk" | "mono";
export type RegionId = "us" | "uk" | "eu" | "gulf";
export type SectionKey =
  | "summary"
  | "experience"
  | "projects"
  | "education"
  | "skills"
  | "certifications"
  | "languages";

export interface Basics {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  location: string;
  start: string;
  end: string;
  current: boolean;
  bullets: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  start: string;
  end: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  items: string[];
}

export interface Project {
  id: string;
  name: string;
  link: string;
  description: string;
  bullets: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface Language {
  id: string;
  name: string;
  level: string;
}

/** The content portion of a resume — what the AI reads and writes. */
export interface ResumeContent {
  basics: Basics;
  experience: Experience[];
  education: Education[];
  skills: SkillGroup[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
}

export interface ResumeDesign {
  template: TemplateId;
  accent: string;
  font: FontId;
  region: RegionId;
  density: "comfortable" | "compact";
  sectionOrder: SectionKey[];
  hidden: SectionKey[];
}

export interface Resume extends ResumeContent {
  id: string;
  title: string;
  design: ResumeDesign;
  targetJob?: { company: string; role: string; description: string };
  createdAt: number;
  updatedAt: number;
}

export interface CoverLetter {
  id: string;
  title: string;
  resumeId: string | null;
  company: string;
  role: string;
  hiringManager: string;
  jobDescription: string;
  tone: "warm" | "confident" | "formal" | "concise";
  length: "short" | "standard";
  body: string;
  accent: string;
  createdAt: number;
  updatedAt: number;
}

export type JobStatus = "saved" | "applied" | "interview" | "offer" | "rejected";

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  url: string;
  location: string;
  description: string;
  status: JobStatus;
  resumeId: string | null;
  coverLetterId: string | null;
  notes: string;
  fitScore: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Short list of what the assistant changed, shown as chips. */
  changes?: string[];
  createdAt: number;
}

export interface JobFit {
  score: number;
  verdict: "strong" | "good" | "stretch" | "long-shot";
  summary: string;
  matched: string[];
  missing: string[];
  suggestions: string[];
}
