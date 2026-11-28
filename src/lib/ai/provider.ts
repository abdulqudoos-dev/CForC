import "server-only";
import type { z } from "zod";

export type ProviderId = "anthropic" | "openai" | "demo";

export class AIError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}

export interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StructuredRequest<S extends z.ZodType> {
  name: string;
  schema: S;
  system: string;
  user: string;
  history?: HistoryMessage[];
  pdfBase64?: string;
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
}

/**
 * Picks the provider:
 *  - AI_PROVIDER=anthropic|openai forces one,
 *  - otherwise whichever API key is present (Claude first),
 *  - otherwise "demo" — a local heuristic engine so the UI works with no keys.
 */
export function activeProvider(): ProviderId {
  const forced = process.env.AI_PROVIDER?.toLowerCase();
  if (forced === "anthropic" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (forced === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (forced === "demo") return "demo";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.OPENAI_API_KEY) return "openai";
  return "demo";
}

export async function structured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  const provider = activeProvider();
  if (provider === "anthropic") {
    const { anthropicStructured } = await import("./anthropic");
    return anthropicStructured(req);
  }
  if (provider === "openai") {
    const { openaiStructured } = await import("./openai");
    return openaiStructured(req);
  }
  throw new AIError("No AI provider configured", 503);
}
