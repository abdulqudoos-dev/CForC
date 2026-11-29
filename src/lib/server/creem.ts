import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { BillingInterval } from "@/lib/supabase/config";

/**
 * Creem (merchant of record) — checkout, customer portal and webhook verification.
 * Test keys (creem_test_…) talk to the test API; live keys (creem_…) to the live API.
 */
const KEY = process.env.CREEM_API_KEY ?? "";
const API = KEY.startsWith("creem_test_") ? "https://test-api.creem.io" : "https://api.creem.io";

export const PRODUCTS: Record<BillingInterval, string> = {
  month: process.env.CREEM_PRODUCT_MONTHLY ?? "",
  year: process.env.CREEM_PRODUCT_YEARLY ?? "",
};

export const creemConfigured = (plan: BillingInterval) => Boolean(KEY && PRODUCTS[plan]);
export const creemTestMode = KEY.startsWith("creem_test_");

async function call<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "x-api-key": KEY, "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(json?.message) ? json.message.join(", ") : json?.message || json?.error || res.statusText;
    throw new Error(`Creem ${path} failed (${res.status}): ${msg}`);
  }
  return json as T;
}

export async function createCheckout(opts: { plan: BillingInterval; userId: string; email?: string | null; successUrl: string }) {
  const json = await call<{ checkout_url: string; id: string }>("/v1/checkouts", {
    product_id: PRODUCTS[opts.plan],
    request_id: `${opts.userId}:${Date.now()}`,
    success_url: opts.successUrl,
    ...(opts.email ? { customer: { email: opts.email } } : {}),
    metadata: { user_id: opts.userId, plan: opts.plan },
  });
  return json.checkout_url;
}

export async function createPortalLink(customerId: string) {
  const json = await call<{ customer_portal_link: string }>("/v1/customers/billing", { customer_id: customerId });
  return json.customer_portal_link;
}

/** creem-signature = hex HMAC-SHA256 of the raw request body, keyed with the webhook secret. */
export function verifySignature(raw: string, signature: string | null, secret: string) {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.trim(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export type Access = "grant" | "schedule_cancel" | "status" | "revoke" | "info";

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === "object" ? (v as Obj) : null);
const str = (v: unknown) => (typeof v === "string" && v ? v : null);
const idOf = (v: unknown) => str(v) ?? str(obj(v)?.id);

/** Turn a Creem webhook event into what it means for the user's plan. */
export function interpretEvent(event: { id?: string; eventType?: string; created_at?: number | string; object?: unknown }) {
  const type = event.eventType ?? "";
  const o = obj(event.object) ?? {};

  // The subscription object lives at object (subscription.*), object.subscription (checkout, refund, dispute).
  const sub = type.startsWith("subscription.") ? o : obj(o.subscription);
  const product = obj(sub?.product) ?? obj(o.product);
  const meta = obj(o.metadata) ?? obj(sub?.metadata) ?? {};
  const customerId = idOf(o.customer) ?? idOf(sub?.customer) ?? idOf(obj(o.transaction)?.customer);
  const productId = idOf(sub?.product) ?? idOf(o.product);
  const period = str(product?.billing_period);
  const interval: BillingInterval | null =
    period === "every-year" || productId === PRODUCTS.year ? "year" : period === "every-month" || productId === PRODUCTS.month ? "month" : null;
  const periodEnd = str(sub?.current_period_end_date);

  let access: Access = "info";
  switch (type) {
    case "checkout.completed":
      access = sub ? "grant" : "info";
      break;
    case "subscription.active":
    case "subscription.paid":
    case "subscription.trialing":
      access = "grant";
      break;
    case "subscription.scheduled_cancel":
      access = "schedule_cancel";
      break;
    case "subscription.past_due":
      access = "status";
      break;
    case "subscription.canceled":
    case "subscription.expired":
    case "subscription.paused":
    case "subscription.unpaid":
    case "dispute.created":
      access = "revoke";
      break;
    case "refund.created": {
      // A full refund ends Premium (see the Refund Policy); a partial refund doesn't.
      const t = obj(o.transaction);
      const paid = Number(t?.amount_paid ?? 0);
      const refunded = Number(t?.refunded_amount ?? o.refund_amount ?? 0);
      access = paid > 0 && refunded >= paid ? "revoke" : "info";
      break;
    }
  }

  const created = typeof event.created_at === "number" ? event.created_at : Date.parse(String(event.created_at ?? ""));
  const userId = str(meta.user_id);
  return {
    id: event.id ?? "",
    type,
    access,
    userId: userId && /^[0-9a-f-]{36}$/i.test(userId) ? userId : null,
    customerId,
    subscriptionId: idOf(sub) ?? null,
    status: str(sub?.status),
    interval,
    periodEnd: periodEnd && !Number.isNaN(Date.parse(periodEnd)) ? new Date(periodEnd).toISOString() : null,
    eventAt: Number.isFinite(created) ? new Date(created).toISOString() : new Date().toISOString(),
  };
}
