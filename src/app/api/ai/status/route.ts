import { connection } from "next/server";
import { activeProvider } from "@/lib/ai/provider";

export async function GET() {
  await connection();
  const provider = activeProvider();
  const model =
    provider === "anthropic"
      ? process.env.ANTHROPIC_MODEL || "claude-opus-5-5"
      : provider === "openai"
        ? process.env.OPENAI_MODEL || "gpt-5"
        : "demo";
  return Response.json({ provider, model });
}
