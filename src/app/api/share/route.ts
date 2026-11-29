import { z } from "zod";
import { shareStore } from "@/lib/server/shares";

const Body = z.object({ resume: z.record(z.string(), z.unknown()) });

export async function POST(req: Request) {
  const store = shareStore();
  if (!store) return Response.json({ error: "not_configured" }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (JSON.stringify(parsed.data.resume).length > 200_000) return Response.json({ error: "CV too large" }, { status: 413 });
  try {
    const { id, token } = await store.create(parsed.data.resume);
    return Response.json({ id, token });
  } catch (e) {
    console.error("[share]", e);
    return Response.json({ error: "Could not create link" }, { status: 500 });
  }
}
