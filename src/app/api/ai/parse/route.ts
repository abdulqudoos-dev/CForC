import { z } from "zod";
import { jsonRoute, MAX_TEXT } from "@/lib/ai/route";
import { structured } from "@/lib/ai/provider";
import { PARSE_SYSTEM } from "@/lib/ai/prompts";
import { ResumeContentSchema } from "@/lib/schema";
import { demoParse } from "@/lib/ai/demo";

export const maxDuration = 120;

const Body = z.object({
  text: z.string().max(MAX_TEXT).default(""),
  pdfBase64: z.string().max(12_000_000).optional(),
  source: z.enum(["pdf", "docx", "text", "linkedin"]).default("text"),
});

export const POST = jsonRoute(Body, async (body, provider) => {
  if (provider === "demo") return demoParse(body.text);
  // Send the original PDF too when text extraction was poor (scans, columns).
  const sendPdf = body.pdfBase64 && body.text.trim().length < 400 ? body.pdfBase64 : undefined;
  return structured({
    name: "resume",
    schema: ResumeContentSchema,
    system: PARSE_SYSTEM,
    user: `Source: ${body.source}\n\nExtracted text:\n"""\n${body.text}\n"""`,
    pdfBase64: sendPdf,
    effort: "low",
  });
});
