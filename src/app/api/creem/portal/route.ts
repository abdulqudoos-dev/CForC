import { serverSupabase } from "@/lib/supabase/server";
import { createPortalLink } from "@/lib/server/creem";

/** Link to Creem's customer portal (update card, see invoices, cancel) for the signed-in user. */
export async function POST() {
  const sb = await serverSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (!sb || !user) return Response.json({ error: "Please sign in first." }, { status: 401 });

  // Row-level security: users can only read their own plan.
  const { data } = await sb.from("user_plans").select("provider_customer_id").eq("user_id", user.id).maybeSingle();
  const customerId = data?.provider_customer_id as string | undefined;
  if (!customerId) return Response.json({ error: "no_subscription" }, { status: 404 });

  try {
    return Response.json({ url: await createPortalLink(customerId) });
  } catch (e) {
    console.error("[creem portal]", e);
    return Response.json({ error: "Couldn't open billing right now. Please try again in a minute." }, { status: 502 });
  }
}
