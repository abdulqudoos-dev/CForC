import { shareStore } from "@/lib/server/shares";

export async function GET(req: Request, ctx: RouteContext<"/api/share/[id]/stats">) {
  const store = shareStore();
  if (!store) return Response.json({ error: "not_configured" }, { status: 503 });
  const { id } = await ctx.params;
  const token = new URL(req.url).searchParams.get("token") || "";
  const stats = await store.stats(id, token).catch(() => null);
  return stats ? Response.json(stats) : Response.json({ error: "Not found" }, { status: 404 });
}
