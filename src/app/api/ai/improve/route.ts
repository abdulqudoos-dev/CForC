import { z } from "zod";
import { jsonRoute } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { IMPROVE_SYSTEM } from "@/lib/ai/prompts";
import { ImproveBulletsSchema } from "@/lib/schema";
import { demoImprove } from "@/lib/ai/demo";

export const maxDuration = 60;

const Body = z.object({
  bullets: z.array(z.string().max(1000)).min(1).max(20),
  role: z.string().max(200).default(""),
  company: z.string().max(200).default(""),
  instruction: z.string().max(500).default(""),
});

export const POST = jsonRoute(Body, async (body, provider) => {
  if (provider === "demo") return demoImprove(body.bullets);
  return structured({
    name: "improved_bullets",
    schema: ImproveBulletsSchema,
    system: IMPROVE_SYSTEM,
    user: `Role: ${body.role}\nCompany: ${body.company}\n${body.instruction ? `Extra instruction: ${body.instruction}\n` : ""}Bullets:\n${body.bullets.map((b, i) => `${i + 1}. ${b}`).join("\n")}`,
    effort: "low",
  });
});
