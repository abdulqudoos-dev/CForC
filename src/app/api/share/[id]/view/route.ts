import { shareStore } from "@/lib/server/shares";

export async function POST(req: Request, ctx: RouteContext<"/api/share/[id]/view">) {
  const store = shareStore();
  if (!store) return Response.json({ ok: false });
  const { id } = await ctx.params;
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|slack|whatsapp|facebookexternalhit|linkedinbot/i.test(ua)) return Response.json({ ok: false });
  try {
    if (await store.get(id)) await store.recordView(id, req.headers.get("referer") || "");
  } catch (e) {
    console.error("[share view]", e);
  }
  return Response.json({ ok: true });
}
