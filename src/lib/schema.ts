import { z } from "zod";

/**
 * Zod schemas for every structured AI response. All fields are required (use
 * empty strings / arrays for "unknown") so the same schema works with both
 * Claude structured outputs and OpenAI strict JSON schema.
 */

export const BasicsSchema = z.object({
  name: z.string(),
  headline: z.string().describe("Short professional title, e.g. 'Senior Frontend Engineer'"),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  website: z.string(),
  linkedin: z.string(),
  github: z.string(),
  summary: z.string().describe("2-4 sentence professional summary in first-person-implied voice"),
});

export const ExperienceSchema = z.object({
  id: z.string().describe("Keep existing ids unchanged; use empty string for new items"),
  company: z.string(),
  role: z.string(),
  location: z.string(),
  start: z.string().describe("e.g. 'Mar 2021'"),
  end: z.string().describe("e.g. 'Jun 2023' or empty when current"),
  current: z.boolean(),
  bullets: z.array(z.string()),
});

export const EducationSchema = z.object({
  id: z.string(),
  school: z.string(),
  degree: z.string(),
  field: z.string(),
  location: z.string(),
  start: z.string(),
  end: z.string(),
  details: z.string(),
});

export const SkillGroupSchema = z.object({
  id: z.string(),
  name: z.string().describe("Group label, e.g. 'Languages', 'Tools'"),
  items: z.array(z.string()),
});

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  link: z.string(),
  description: z.string(),
  bullets: z.array(z.string()),
});

export const CertificationSchema = z.object({
  id: z.string(),
  name: z.string(),
  issuer: z.string(),
  date: z.string(),
});

export const LanguageSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.string(),
});

export const ResumeContentSchema = z.object({
  basics: BasicsSchema,
  experience: z.array(ExperienceSchema),
  education: z.array(EducationSchema),
  skills: z.array(SkillGroupSchema),
  projects: z.array(ProjectSchema),
  certifications: z.array(CertificationSchema),
  languages: z.array(LanguageSchema),
});

export const DesignPatchSchema = z.object({
  template: z
    .enum(["aurora", "classic", "minimal", "executive", "sidebar", "compact", "harvard", "plain", "timeline", "nordic", "elegant", "tech", "corporate", "banner", "columns"])
    .nullable()
    .describe("Set only if the user asked to change the template"),
  accent: z.string().nullable().describe("Hex colour like #4f46e5, only if asked"),
  font: z.enum(["sans", "serif", "grotesk", "mono"]).nullable(),
  density: z.enum(["comfortable", "compact"]).nullable(),
});

export const ChatResumeResponseSchema = z.object({
  reply: z.string().describe("Friendly, brief reply to the user explaining what you did (markdown allowed)"),
  changes: z.array(z.string()).describe("Short labels of each change made, e.g. 'Rewrote summary'"),
  updatedResume: ResumeContentSchema.nullable().describe(
    "The FULL updated resume content if anything changed, otherwise null",
  ),
  design: DesignPatchSchema,
  followUps: z.array(z.string()).describe("2-3 short suggested next prompts"),
});

export const ChatLetterResponseSchema = z.object({
  reply: z.string(),
  changes: z.array(z.string()),
  updatedBody: z.string().nullable().describe("FULL updated letter body if changed, otherwise null"),
  template: z
    .enum(["match", "modern", "classic", "harvard", "plain", "minimal", "executive", "sidebar", "banner", "elegant", "corporate", "tech", "memo"])
    .nullable()
    .describe("Set only if the user asked to change the letter's look; 'match' = same design as their CV"),
  followUps: z.array(z.string()),
});

export const JobFitSchema = z.object({
  score: z.number().describe("0-100 honest fit score"),
  verdict: z.enum(["strong", "good", "stretch", "long-shot"]),
  summary: z.string().describe("One or two sentence honest verdict on whether to apply"),
  matched: z.array(z.string()).describe("Requirements the candidate clearly meets"),
  missing: z.array(z.string()).describe("Must-haves or keywords missing from the resume"),
  suggestions: z.array(z.string()).describe("Concrete, truthful actions to improve fit"),
});

export const TailorResponseSchema = z.object({
  updatedResume: ResumeContentSchema,
  changes: z.array(z.string()),
  unsupported: z
    .array(z.string())
    .describe("Job requirements you could NOT claim because the resume has no evidence for them"),
  fit: JobFitSchema,
});

export const CoverLetterResponseSchema = z.object({
  subject: z.string(),
  body: z
    .string()
    .describe("Letter body only: greeting, paragraphs, sign-off. Paragraphs separated by blank lines."),
  hooks: z.array(z.string()).describe("Which real resume stories you linked to the job's needs"),
});

export const ImproveBulletsSchema = z.object({
  bullets: z.array(z.string()),
  questions: z
    .array(z.string())
    .describe("Follow-up questions to get real metrics where numbers are missing"),
});

export type ResumeContentOut = z.infer<typeof ResumeContentSchema>;
export type ChatResumeResponse = z.infer<typeof ChatResumeResponseSchema>;
export type ChatLetterResponse = z.infer<typeof ChatLetterResponseSchema>;
export type TailorResponse = z.infer<typeof TailorResponseSchema>;
export type CoverLetterResponse = z.infer<typeof CoverLetterResponseSchema>;
export type ImproveBulletsResponse = z.infer<typeof ImproveBulletsSchema>;
export type JobFitOut = z.infer<typeof JobFitSchema>;

const MessageSchema = z.object({
  subject: z.string().describe("Email subject line; empty string for LinkedIn messages"),
  body: z.string(),
});

export const OutreachSchema = z.object({
  email: MessageSchema.describe("Short email to the recruiter / hiring manager, 90-140 words"),
  linkedinNote: MessageSchema.describe("LinkedIn connection request note. Body MUST be under 280 characters. Subject empty."),
  linkedinMessage: MessageSchema.describe("LinkedIn direct message after connecting, 60-110 words. Subject empty."),
  followUp: MessageSchema.describe("Polite follow-up email ~7 days after applying, 60-100 words"),
  thankYou: MessageSchema.describe("Thank-you email after an interview, 70-120 words, with a placeholder like [topic we discussed]"),
});

export const LinkedInSchema = z.object({
  headlines: z.array(z.string()).describe("3 headline options, each under 220 characters"),
  about: z.string().describe("LinkedIn About section, 150-300 words, first person, short paragraphs"),
  experiences: z
    .array(
      z.object({
        id: z.string().describe("Same id as the resume experience item"),
        role: z.string(),
        company: z.string(),
        description: z.string().describe("LinkedIn experience description: 1 short intro line + 2-4 bullets starting with •"),
      }),
    )
    .describe("One entry per resume experience item, same order"),
  skills: z.array(z.string()).describe("Top 10 skills for the LinkedIn Skills section, most important first"),
  tips: z.array(z.string()).describe("2-4 short, specific tips to improve the profile"),
});

export type OutreachOut = z.infer<typeof OutreachSchema>;
export type LinkedInOut = z.infer<typeof LinkedInSchema>;
