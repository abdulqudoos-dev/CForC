import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { serverSupabase } from "@/lib/supabase/server";

/** Email confirmation, magic links and password-reset links land here. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const next = url.searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
  const sb = await serverSupabase();
  if (!sb) return NextResponse.redirect(new URL(safeNext, url.origin));

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let error: string | null = url.searchParams.get("error_description");
  if (!error && code) {
    const res = await sb.auth.exchangeCodeForSession(code);
    error = res.error?.message ?? null;
  } else if (!error && tokenHash && type) {
    const res = await sb.auth.verifyOtp({ type, token_hash: tokenHash });
    error = res.error?.message ?? null;
  }
  if (error) {
    const to = new URL("/login", url.origin);
    to.searchParams.set("error", error);
    return NextResponse.redirect(to);
  }
  return NextResponse.redirect(new URL(type === "recovery" ? "/auth/reset" : safeNext, url.origin));
}
