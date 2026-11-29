import { z } from "zod";
import { jsonRoute, ProfileContext } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { GENERATE_SYSTEM, withProfile } from "@/lib/ai/prompts";
import { ResumeContentSchema } from "@/lib/schema";
import { demoGenerate } from "@/lib/ai/demo";

export const maxDuration = 120;

const Body = z.object({
  prompt: z.string().min(10).max(8000),
  role: z.string().max(200).default(""),
  level: z.string().max(60).default(""),
  region: z.string().max(10).default("us"),
  profileContext: ProfileContext,
});

export const POST = jsonRoute(Body, async (body, provider) => {
  if (provider === "demo") return demoGenerate(body.prompt, body.role);
  return structured({
    name: "resume",
    schema: ResumeContentSchema,
    system: GENERATE_SYSTEM,
    user: withProfile(
      `Target role: ${body.role || "(not specified)"}\nSeniority: ${body.level || "(not specified)"}\nRegion format: ${body.region}\n\nAbout me (the main source of facts):\n"""\n${body.prompt}\n"""`,
      body.profileContext,
    ),
    effort: "medium",
  });
});
