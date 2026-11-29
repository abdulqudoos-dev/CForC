"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Lock, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button, Input, Label } from "@/components/ui";
import { supabase } from "@/lib/supabase/client";
import { FREE_CV_LIMIT, PLANS, SUPABASE_KEY, SUPABASE_URL, supabaseEnabled } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "magic" | "forgot";

const HASH_KEY = "cforc-login-hash";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** Whether the Google provider is switched on in Supabase (so we never send people to an error page). */
async function googleEnabled() {
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } });
    const json = await res.json();
    return Boolean(json?.external?.google);
  } catch {
    return false;
  }
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/app";
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error"));
  const [sent, setSent] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);

  async function google() {
    const sb = supabase();
    if (!sb) return;
    setError(null);
    setGoogleBusy(true);
    if (!(await googleEnabled())) {
      setGoogleBusy(false);
      setError("Google sign-in isn't switched on yet — please use your email for now.");
      return;
    }
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
    if (error) {
      setGoogleBusy(false);
      setError(error.message);
    }
    // On success the browser is redirected to Google.
  }

  // The extension sends jobs as /app/capture#<data>; keep the #data through sign-in.
  useEffect(() => {
    try {
      if (location.hash) sessionStorage.setItem(HASH_KEY, location.hash);
    } catch {}
  }, []);

  const callback = (to = safeNext) => `${location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

  function go() {
    let hash = "";
    try {
      hash = sessionStorage.getItem(HASH_KEY) || "";
      sessionStorage.removeItem(HASH_KEY);
    } catch {}
    router.replace(safeNext + hash);
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = supabase();
    if (!sb) return go();
    setBusy(true);
    setError(null);
    try {
      if (mode === "signin") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        go();
      } else if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: callback() } });
        if (error) throw error;
        if (data.session) go();
        else setSent("We sent you a confirmation link. Open it to finish creating your account.");
      } else if (mode === "magic") {
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: callback() } });
        if (error) throw error;
        setSent("Check your email for a sign-in link.");
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: callback("/auth/reset") });
        if (error) throw error;
        setSent("If that email has an account, a password reset link is on its way.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(/invalid login/i.test(msg) ? "Wrong email or password." : /not confirmed/i.test(msg) ? "Please confirm your email first — check your inbox." : msg);
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    signin: "Welcome back",
    signup: "Create your account",
    magic: "Sign in with a link",
    forgot: "Reset your password",
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col">
        <div className="bg-grid absolute inset-0 opacity-[0.12] [mask-image:radial-gradient(70%_60%_at_30%_30%,#000,transparent)]" />
        <div className="absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-brand/40 blur-3xl" />
        <div className="relative w-fit rounded-2xl bg-white px-3 py-2 text-ink">
          <Logo />
        </div>
        <div className="relative mt-auto">
          <h2 className="font-display text-5xl leading-[1.02]">
            Your CV, cover letters and applications — <em className="text-lime">saved and in sync.</em>
          </h2>
          <ul className="mt-8 space-y-3 text-white/80">
            {[
              `${FREE_CV_LIMIT} CVs free, every feature included`,
              `Premium: unlimited CVs from ${PLANS.year.perMonth}/month, cancel anytime`,
              "Your data syncs across devices and stays private to you",
            ].map((x) => (
              <li key={x} className="flex items-center gap-3">
                <span className="grid size-6 place-items-center rounded-full bg-white/10">
                  <Check className="size-3.5 text-lime" />
                </span>
                {x}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Home
          </Link>
          <div className="lg:hidden">
            <Logo />
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-sm py-10">
          <h1 className="font-display text-4xl tracking-tight">{titles[mode]}</h1>
          <p className="mt-1.5 text-sm text-muted">
            {mode === "signup" ? `Start free — your first ${FREE_CV_LIMIT} CVs are on us.` : mode === "forgot" ? "We'll email you a link to set a new password." : "Sign in to your CVs, letters and applications."}
          </p>

          {!supabaseEnabled && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              Accounts aren&apos;t configured on this deployment, so your work is saved on this device only.{" "}
              <button onClick={go} className="font-semibold underline">
                Continue
              </button>
            </div>
          )}

          {(mode === "signin" || mode === "signup") && (
            <div className="mt-6 grid grid-cols-2 rounded-xl border border-line bg-paper-2 p-1">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                    setSent(null);
                  }}
                  className={cn("rounded-lg py-2 text-sm font-medium transition", mode === m ? "bg-white shadow-sm" : "text-muted hover:text-ink")}
                >
                  {m === "signin" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
          )}

          {!sent && mode !== "forgot" && (
            <>
              <Button type="button" variant="outline" size="lg" className="mt-6 w-full" loading={googleBusy} disabled={!supabaseEnabled} onClick={google}>
                {!googleBusy && <GoogleIcon />} Continue with Google
              </Button>
              <div className="my-5 flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-line" /> or with email <span className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          {sent ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              <Mail className="mb-2 size-5" />
              <div className="font-semibold">Check your inbox</div>
              <p className="mt-1">{sent}</p>
              <p className="mt-2 text-emerald-800/80">Sent to {email}. It can take a minute — check spam too.</p>
              <button onClick={() => setSent(null)} className="mt-3 font-medium underline">
                Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
              </div>
              {(mode === "signin" || mode === "signup") && (
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    {mode === "signin" && (
                      <button type="button" onClick={() => setMode("forgot")} className="mb-1.5 text-xs font-medium text-brand hover:underline">
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    required
                    minLength={mode === "signup" ? 8 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                  />
                </div>
              )}
              {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</div>}
              <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy} disabled={!supabaseEnabled}>
                {mode === "signin" ? "Sign in" : mode === "signup" ? "Create free account" : mode === "magic" ? "Email me a sign-in link" : "Send reset link"}
              </Button>
            </form>
          )}

          <div className="mt-5 space-y-2 text-center text-sm">
            {mode === "signin" || mode === "signup" ? (
              <button onClick={() => setMode("magic")} className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
                <Sparkles className="size-4" /> Sign in with an email link instead
              </button>
            ) : (
              <button onClick={() => setMode("signin")} className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
                <Lock className="size-4" /> Back to password sign-in
              </button>
            )}
          </div>

          <p className="mt-8 flex items-start gap-2 text-xs text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <span>
              Your documents are private to your account. By continuing you agree to our{" "}
              <Link href="/terms" className="underline hover:text-ink">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-ink">
                Privacy Policy
              </Link>
              .
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
