import { z } from "zod";
import { shareStore } from "@/lib/server/shares";

const Update = z.object({ token: z.string().min(10).max(200), resume: z.record(z.string(), z.unknown()) });
const Remove = z.object({ token: z.string().min(10).max(200) });

export async function PUT(req: Request, ctx: RouteContext<"/api/share/[id]">) {
  const store = shareStore();
  if (!store) return Response.json({ error: "not_configured" }, { status: 503 });
  const { id } = await ctx.params;
  const parsed = Update.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const ok = await store.update(id, parsed.data.token, parsed.data.resume);
  return ok ? Response.json({ ok }) : Response.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/share/[id]">) {
  const store = shareStore();
  if (!store) return Response.json({ error: "not_configured" }, { status: 503 });
  const { id } = await ctx.params;
  const parsed = Remove.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const ok = await store.remove(id, parsed.data.token);
  return ok ? Response.json({ ok }) : Response.json({ error: "Not found" }, { status: 404 });
}
