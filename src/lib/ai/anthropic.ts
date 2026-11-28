import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import type { StructuredRequest } from "./provider";
import { AIError } from "./provider";

let client: Anthropic | null = null;
function getClient() {
  // Resolves ANTHROPIC_API_KEY (or other SDK credentials) from the environment.
  client ??= new Anthropic();
  return client;
}

export const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

export async function anthropicStructured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (req.pdfBase64) {
    content.push({
      type: "document",
      source: { type: "base64", media_type: "application/pdf", data: req.pdfBase64 },
    });
  }
  content.push({ type: "text", text: req.user });

  try {
    const response = await getClient().beta.messages.parse({
      model: ANTHROPIC_MODEL,
      max_tokens: req.maxTokens ?? 16000,
      // Server-side refusal fallback: if the primary model declines, the API
      // re-runs the request on a suitable fallback model inside the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: req.system, cache_control: { type: "ephemeral" } }],
      messages: [...(req.history ?? []), { role: "user", content }],
      output_config: {
        effort: req.effort ?? "medium",
        format: betaZodOutputFormat(req.schema),
      },
    });

    if (response.stop_reason === "refusal") {
      throw new AIError("The AI declined this request. Try rephrasing it.", 422);
    }
    if (response.stop_reason === "max_tokens") {
      throw new AIError("The response was too long and got cut off. Try a smaller request.", 502);
    }
    if (!response.parsed_output) {
      throw new AIError("The AI returned an unexpected format. Please try again.", 502);
    }
    return response.parsed_output as z.infer<S>;
  } catch (err) {
    if (err instanceof AIError) throw err;
    if (err instanceof Anthropic.AuthenticationError) {
      throw new AIError("Anthropic API key is invalid. Check ANTHROPIC_API_KEY.", 401);
    }
    if (err instanceof Anthropic.RateLimitError) {
      throw new AIError("Rate limited by Anthropic. Please wait a moment and retry.", 429);
    }
    if (err instanceof Anthropic.APIError) {
      throw new AIError(`Anthropic API error (${err.status ?? "network"}): ${err.message}`, 502);
    }
    throw err;
  }
}
