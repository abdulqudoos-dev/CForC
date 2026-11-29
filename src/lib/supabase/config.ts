export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Without these env vars the app runs local-only (no sign-in, data stays in the browser). */
export const supabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const FREE_CV_LIMIT = 3;

export type BillingInterval = "month" | "year";

/** Single source of truth for prices shown anywhere in the app. */
export const PLANS: Record<
  BillingInterval,
  { price: string; per: string; label: string; perMonth: string; note: string; savePct: number; checkoutUrl: string }
> = {
  month: {
    price: "$15",
    per: "per month",
    label: "$15/month",
    perMonth: "$15",
    note: "Billed monthly · cancel anytime",
    savePct: 0,
    checkoutUrl: process.env.NEXT_PUBLIC_CHECKOUT_URL_MONTHLY ?? process.env.NEXT_PUBLIC_CHECKOUT_URL ?? "",
  },
  year: {
    price: "$144",
    per: "per year",
    label: "$144/year",
    perMonth: "$12",
    note: "Billed yearly — $12/month · cancel anytime",
    savePct: 20,
    checkoutUrl: process.env.NEXT_PUBLIC_CHECKOUT_URL_YEARLY ?? "",
  },
};
