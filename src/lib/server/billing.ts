import "server-only";
import type { interpretEvent } from "./creem";

/** Supabase server key: the new secret key (sb_secret_…) or the legacy service_role JWT. */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const billingDbConfigured = Boolean(URL_ && KEY);

/** Record a verified payment event and update the user's plan (idempotent, see apply_billing_event in schema.sql). */
export async function applyBillingEvent(e: ReturnType<typeof interpretEvent>, payload: unknown): Promise<string> {
  const headers: Record<string, string> = { apikey: KEY, "content-type": "application/json" };
  // Legacy keys are JWTs and also go in Authorization; new secret keys must not.
  if (KEY.split(".").length === 3) headers.authorization = `Bearer ${KEY}`;
  const res = await fetch(`${URL_}/rest/v1/rpc/apply_billing_event`, {
    method: "POST",
    headers,
    cache: "no-store",
    body: JSON.stringify({
      p_event_id: e.id,
      p_provider: "creem",
      p_type: e.type,
      p_access: e.access,
      p_user_id: e.userId,
      p_customer_id: e.customerId,
      p_subscription_id: e.subscriptionId,
      p_status: e.status,
      p_interval: e.interval,
      p_period_end: e.periodEnd,
      p_event_at: e.eventAt,
      p_payload: payload,
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`apply_billing_event failed (${res.status}): ${text.slice(0, 300)}`);
  try {
    return String(JSON.parse(text));
  } catch {
    return text;
  }
}
