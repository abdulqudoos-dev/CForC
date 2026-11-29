import { z } from "zod";
import { serverSupabase } from "@/lib/supabase/server";
import { createCheckout, creemConfigured } from "@/lib/server/creem";

const Body = z.object({ plan: z.enum(["month", "year"]) });

/** Start a Creem checkout for the signed-in user and return its URL. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid plan" }, { status: 400 });
  const { plan } = parsed.data;
  if (!creemConfigured(plan)) return Response.json({ error: "not_configured" }, { status: 503 });

  const sb = await serverSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (!user) return Response.json({ error: "Please sign in first." }, { status: 401 });

  try {
    const origin = new URL(req.url).origin;
    const url = await createCheckout({ plan, userId: user.id, email: user.email, successUrl: `${origin}/app/upgrade?success=1` });
    return Response.json({ url });
  } catch (e) {
    console.error("[creem checkout]", e);
    return Response.json({ error: "Couldn't start checkout. Please try again in a minute." }, { status: 502 });
  }
}
