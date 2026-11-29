import { z } from "zod";
import { jsonRoute, ProfileContext, ResumeIn } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { LINKEDIN_SYSTEM, withProfile } from "@/lib/ai/prompts";
import { LinkedInSchema } from "@/lib/schema";
import { demoLinkedIn } from "@/lib/ai/demo";
import type { ResumeContent } from "@/lib/types";

export const maxDuration = 120;

const Body = z.object({
  resume: ResumeIn,
  targetRole: z.string().max(200).default(""),
  profileContext: ProfileContext,
});

export const POST = jsonRoute(Body, async (body, provider) => {
  const resume = body.resume as unknown as ResumeContent;
  if (provider === "demo") return demoLinkedIn(resume, body.targetRole);
  return structured({
    name: "linkedin_profile",
    schema: LinkedInSchema,
    system: LINKEDIN_SYSTEM,
    user: withProfile(
      `Target role: ${body.targetRole || "(same direction as the CV)"}\n\nCandidate resume JSON (only source of facts):\n${JSON.stringify(resume)}`,
      body.profileContext,
    ),
    effort: "medium",
  });
});
