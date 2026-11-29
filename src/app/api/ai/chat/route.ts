import { z } from "zod";
import { History, jsonRoute, ProfileContext, ResumeIn } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { CHAT_LETTER_SYSTEM, CHAT_RESUME_SYSTEM, withProfile } from "@/lib/ai/prompts";
import { ChatLetterResponseSchema, ChatResumeResponseSchema } from "@/lib/schema";
import { demoChatLetter, demoChatResume } from "@/lib/ai/demo";
import type { ResumeContent } from "@/lib/types";

export const maxDuration = 120;

const Body = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("resume"),
    message: z.string().min(1).max(4000),
    history: History,
    resume: ResumeIn,
    design: z.record(z.string(), z.unknown()).optional(),
    jobDescription: z.string().max(20000).optional(),
    profileContext: ProfileContext,
  }),
  z.object({
    kind: z.literal("letter"),
    message: z.string().min(1).max(4000),
    history: History,
    body: z.string().max(20000),
    resume: ResumeIn.nullable().optional(),
    company: z.string().max(200).default(""),
    role: z.string().max(200).default(""),
    jobDescription: z.string().max(20000).default(""),
    profileContext: ProfileContext,
  }),
]);

export const POST = jsonRoute(Body, async (body, provider) => {
  const history = body.history.slice(-12);
  if (body.kind === "resume") {
    const resume = body.resume as unknown as ResumeContent;
    if (provider === "demo") return demoChatResume(body.message, resume);
    const user = [
      `Current resume JSON:\n${JSON.stringify(resume)}`,
      `Current design: ${JSON.stringify(body.design ?? {})}`,
      body.jobDescription && `Target job description:\n"""\n${body.jobDescription}\n"""`,
      `User request: ${body.message}`,
    ]
      .filter(Boolean)
      .join("\n\n");
    return structured({
      name: "resume_edit",
      schema: ChatResumeResponseSchema,
      system: CHAT_RESUME_SYSTEM,
      history,
      user: withProfile(user, body.profileContext),
      effort: "low",
    });
  }
  if (provider === "demo") return demoChatLetter(body.message, body.body);
  const user = [
    `Company: ${body.company}\nRole: ${body.role}`,
    body.jobDescription && `Job description:\n"""\n${body.jobDescription}\n"""`,
    body.resume && `Candidate resume JSON (source of truth):\n${JSON.stringify(body.resume)}`,
    `Current letter:\n"""\n${body.body}\n"""`,
    `User request: ${body.message}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return structured({
    name: "letter_edit",
    schema: ChatLetterResponseSchema,
    system: CHAT_LETTER_SYSTEM,
    history,
    user: withProfile(user, body.profileContext),
    effort: "low",
  });
});
