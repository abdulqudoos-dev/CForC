import { z } from "zod";
import { jsonRoute, ProfileContext, ResumeIn } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { TAILOR_SYSTEM, withProfile } from "@/lib/ai/prompts";
import { TailorResponseSchema } from "@/lib/schema";
import { demoTailor } from "@/lib/ai/demo";
import type { ResumeContent } from "@/lib/types";

export const maxDuration = 180;

const Body = z.object({
  resume: ResumeIn,
  jobDescription: z.string().min(40).max(20000),
  company: z.string().max(200).default(""),
  role: z.string().max(200).default(""),
  profileContext: ProfileContext,
});

export const POST = jsonRoute(Body, async (body, provider) => {
  const resume = body.resume as unknown as ResumeContent;
  if (provider === "demo") return demoTailor(resume, body.jobDescription, body.company);
  return structured({
    name: "tailored_resume",
    schema: TailorResponseSchema,
    system: TAILOR_SYSTEM,
    user: withProfile(`Company: ${body.company || "(unknown)"}\nRole: ${body.role || "(see JD)"}\n\nJob description:\n"""\n${body.jobDescription}\n"""\n\nCandidate resume JSON (main source of facts):\n${JSON.stringify(resume)}`, body.profileContext),
    effort: "medium",
  });
});
