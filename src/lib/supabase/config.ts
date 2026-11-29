export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Without these env vars the app runs local-only (no sign-in, data stays in the browser). */
export const supabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const FREE_CV_LIMIT = 3;
export const PREMIUM_PRICE = "$15";
export const PREMIUM_PERIOD = "month";
/** e.g. "$15/month" */
export const PREMIUM_LABEL = `${PREMIUM_PRICE}/${PREMIUM_PERIOD}`;
