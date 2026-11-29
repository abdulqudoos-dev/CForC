import { interpretEvent, verifySignature } from "@/lib/server/creem";
import { applyBillingEvent, billingDbConfigured } from "@/lib/server/billing";

/**
 * Creem webhook: verifies the creem-signature header, then updates the user's plan in Supabase.
 * Creem retries failed deliveries, so anything other than 2xx means "try again later".
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const secret = process.env.CREEM_WEBHOOK_SECRET ?? "";
  if (!secret || !billingDbConfigured) {
    console.error("[creem webhook] CREEM_WEBHOOK_SECRET or SUPABASE_SECRET_KEY is not set");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  if (!verifySignature(raw, req.headers.get("creem-signature"), secret)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }

  let event: Parameters<typeof interpretEvent>[0];
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }
  const e = interpretEvent(event);
  if (!e.id || !e.type) return Response.json({ error: "missing event id/type" }, { status: 400 });

  try {
    const result = await applyBillingEvent(e, event);
    console.log(`[creem webhook] ${e.type} ${e.id} → ${e.access}: ${result}`);
    return Response.json({ ok: true, result });
  } catch (err) {
    console.error("[creem webhook]", err);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
