import { z } from "zod";
import { jsonRoute, ProfileContext, ResumeIn } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { OUTREACH_SYSTEM, withProfile } from "@/lib/ai/prompts";
import { OutreachSchema } from "@/lib/schema";
import { demoOutreach } from "@/lib/ai/demo";
import type { ResumeContent } from "@/lib/types";

export const maxDuration = 120;

const Body = z.object({
  resume: ResumeIn,
  company: z.string().max(200).default(""),
  role: z.string().max(200).default(""),
  jobDescription: z.string().max(20000).default(""),
  contactName: z.string().max(200).default(""),
  contactRole: z.string().max(200).default(""),
  instruction: z.string().max(500).default(""),
  profileContext: ProfileContext,
});

export const POST = jsonRoute(Body, async (body, provider) => {
  const resume = body.resume as unknown as ResumeContent;
  if (provider === "demo") return demoOutreach(resume, body);
  const user = [
    `Company: ${body.company || "(see job description)"}`,
    `Role: ${body.role || "(see job description)"}`,
    `Contact: ${body.contactName || "(unknown)"}${body.contactRole ? `, ${body.contactRole}` : ""}`,
    body.instruction && `Extra instruction from the user: ${body.instruction}`,
    body.jobDescription && `Job description:\n"""\n${body.jobDescription}\n"""`,
    `Candidate resume JSON (source of facts):\n${JSON.stringify(resume)}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return structured({
    name: "outreach_messages",
    schema: OutreachSchema,
    system: OUTREACH_SYSTEM,
    user: withProfile(user, body.profileContext),
    effort: "low",
  });
});
