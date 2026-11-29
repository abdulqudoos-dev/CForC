import { z } from "zod";
import { jsonRoute, ProfileContext, ResumeIn } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { COVER_LETTER_SYSTEM, withProfile } from "@/lib/ai/prompts";
import { CoverLetterResponseSchema } from "@/lib/schema";
import { demoCoverLetter } from "@/lib/ai/demo";
import type { ResumeContent } from "@/lib/types";

export const maxDuration = 120;

const Body = z.object({
  resume: ResumeIn,
  company: z.string().max(200).default(""),
  role: z.string().max(200).default(""),
  hiringManager: z.string().max(200).default(""),
  jobDescription: z.string().max(20000).default(""),
  companyNotes: z.string().max(6000).default(""),
  tone: z.enum(["warm", "confident", "formal", "concise"]).default("warm"),
  length: z.enum(["short", "standard"]).default("standard"),
  voiceSample: z.string().max(6000).default(""),
  profileContext: ProfileContext,
});

export const POST = jsonRoute(Body, async (body, provider) => {
  const resume = body.resume as unknown as ResumeContent;
  if (provider === "demo") return demoCoverLetter(resume, body);
  return structured({
    name: "cover_letter",
    schema: CoverLetterResponseSchema,
    system: COVER_LETTER_SYSTEM,
    user: withProfile([
      `Company: ${body.company || "(unknown)"}`,
      `Role: ${body.role || "(see job description)"}`,
      `Hiring manager: ${body.hiringManager || "(unknown — use a natural team greeting)"}`,
      `Tone: ${body.tone}. Length: ${body.length}.`,
      body.companyNotes && `What the candidate knows about the company:\n"""\n${body.companyNotes}\n"""`,
      body.jobDescription && `Job description:\n"""\n${body.jobDescription}\n"""`,
      body.voiceSample && `Sample of the candidate's own writing (mirror this voice):\n"""\n${body.voiceSample}\n"""`,
      `Candidate resume JSON (only source of facts):\n${JSON.stringify(resume)}`,
    ]
      .filter(Boolean)
      .join("\n\n"), body.profileContext),
    effort: "medium",
  });
});
