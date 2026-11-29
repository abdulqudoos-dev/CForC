import { recordSharedView } from "@/lib/server/shares";

export async function POST(req: Request, ctx: RouteContext<"/api/share/[id]/view">) {
  const { id } = await ctx.params;
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|slack|whatsapp|facebookexternalhit|linkedinbot/i.test(ua)) return Response.json({ ok: false });
  await recordSharedView(id, req.headers.get("referer") || "");
  return Response.json({ ok: true });
}
