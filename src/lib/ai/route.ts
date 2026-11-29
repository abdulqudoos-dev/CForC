import "server-only";
import { z } from "zod";
import { AIError, activeProvider, type ProviderId } from "./provider";

export const MAX_TEXT = 60_000;

/** Wraps a JSON route: validates the body, runs the handler, maps errors. */
export function jsonRoute<S extends z.ZodType, R>(
  bodySchema: S,
  handler: (body: z.infer<S>, provider: ProviderId) => Promise<R>,
) {
  return async function POST(req: Request) {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid request", issues: parsed.error.issues.slice(0, 5) }, { status: 400 });
    }
    const provider = activeProvider();
    try {
      const data = await handler(parsed.data, provider);
      return Response.json({ provider, data });
    } catch (err) {
      const status = err instanceof AIError ? err.status : 500;
      const message = err instanceof Error ? err.message : "Unexpected error";
      console.error("[ai]", message);
      return Response.json({ error: message, provider }, { status });
    }
  };
}

// Loose schemas for incoming resume content (the client is trusted to send
// its own data shape; we only bound sizes).
export const ResumeIn = z
  .object({
    basics: z.record(z.string(), z.unknown()),
    experience: z.array(z.unknown()),
    education: z.array(z.unknown()),
    skills: z.array(z.unknown()),
    projects: z.array(z.unknown()),
    certifications: z.array(z.unknown()),
    languages: z.array(z.unknown()),
  })
  .passthrough();

export const History = z
  .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) }))
  .max(30)
  .default([]);

export const ProfileContext = z.string().max(8000).default("");
