import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";
import type { StructuredRequest } from "./provider";
import { AIError } from "./provider";

let client: OpenAI | null = null;
function getClient() {
  client ??= new OpenAI(); // reads OPENAI_API_KEY
  return client;
}

export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5";

type InputContent = OpenAI.Responses.ResponseInputMessageContentList;

export async function openaiStructured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  const content: InputContent = [];
  if (req.pdfBase64) {
    content.push({
      type: "input_file",
      filename: "resume.pdf",
      file_data: `data:application/pdf;base64,${req.pdfBase64}`,
    });
  }
  content.push({ type: "input_text", text: req.user });

  const history = (req.history ?? []).map((m) => ({
    role: m.role,
    content: typeof m.content === "string" ? m.content : JSON.stringify(m.content),
  })) as OpenAI.Responses.ResponseInput;

  try {
    const response = await getClient().responses.parse({
      model: OPENAI_MODEL,
      instructions: req.system,
      input: [...history, { role: "user", content }],
      text: { format: zodTextFormat(req.schema, req.name) },
    });
    if (!response.output_parsed) {
      throw new AIError("The AI returned an unexpected format. Please try again.", 502);
    }
    return response.output_parsed as z.infer<S>;
  } catch (err) {
    if (err instanceof AIError) throw err;
    if (err instanceof OpenAI.AuthenticationError) {
      throw new AIError("OpenAI API key is invalid. Check OPENAI_API_KEY.", 401);
    }
    if (err instanceof OpenAI.RateLimitError) {
      throw new AIError("Rate limited by OpenAI. Please wait a moment and retry.", 429);
    }
    if (err instanceof OpenAI.APIError) {
      throw new AIError(`OpenAI API error (${err.status ?? "network"}): ${err.message}`, 502);
    }
    throw err;
  }
}
