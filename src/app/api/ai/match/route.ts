import { z } from "zod";
import { jsonRoute, ResumeIn } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { MATCH_SYSTEM } from "@/lib/ai/prompts";
import { JobFitSchema } from "@/lib/schema";
import { heuristicFit } from "@/lib/analysis";
import type { ResumeContent } from "@/lib/types";

export const maxDuration = 90;

const Body = z.object({ resume: ResumeIn, jobDescription: z.string().min(40).max(20000) });

export const POST = jsonRoute(Body, async (body, provider) => {
  const resume = body.resume as unknown as ResumeContent;
  if (provider === "demo") return heuristicFit(resume, body.jobDescription);
  return structured({
    name: "job_fit",
    schema: JobFitSchema,
    system: MATCH_SYSTEM,
    user: `Job description:\n"""\n${body.jobDescription}\n"""\n\nResume JSON:\n${JSON.stringify(resume)}`,
    effort: "low",
  });
});
