"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Crown, Loader2, Lock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AppPage } from "@/components/app/AppShell";
import { PREMIUM_FEATURES } from "@/components/app/Upgrade";
import { BillingToggle } from "@/components/app/Billing";
import { Button } from "@/components/ui";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { refreshPlan } from "@/lib/sync";
import { supabase } from "@/lib/supabase/client";
import { FREE_CV_LIMIT, PLANS, supabaseEnabled, type BillingInterval } from "@/lib/supabase/config";

async function post(path: string, body?: unknown) {
  const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, url: json.url as string | undefined, error: json.error as string | undefined };
}

export default function UpgradePage() {
  return (
    <AppPage title="Upgrade">
      <Suspense>
        <Inner />
      </Suspense>
    </AppPage>
  );
}

function Inner() {
  const params = useSearchParams();
  const router = useRouter();
  const plan = useStore((s) => s.plan);
  const count = useStore((s) => s.resumes.length);
  const { user } = useAuth();
  const [interval, setInterval] = useState<BillingInterval>(params.get("plan") === "month" ? "month" : "year");
  const [checking, setChecking] = useState(false);
  const [paying, setPaying] = useState(false);
  const [unavailable, setUnavailable] = useState(!supabaseEnabled);
  const [activating, setActivating] = useState(params.get("success") === "1");
  const p = PLANS[interval];

  // Back from Creem checkout: the webhook usually lands within seconds — wait for it.
  useEffect(() => {
    if (!activating || plan === "premium") return;
    let tries = 0;
    const t = window.setInterval(async () => {
      tries++;
      const now = await refreshPlan();
      if (now === "premium") {
        window.clearInterval(t);
        toast.success("Welcome to Premium!");
        router.replace("/app/upgrade");
      } else if (tries >= 30) {
        window.clearInterval(t);
        setActivating(false);
      }
    }, 2000);
    return () => window.clearInterval(t);
  }, [activating, plan, router]);

  async function upgrade() {
    setPaying(true);
    const r = await post("/api/creem/checkout", { plan: interval });
    if (r.ok && r.url) {
      window.location.href = r.url;
      return;
    }
    setPaying(false);
    if (r.status === 503) setUnavailable(true);
    else if (r.status === 401) router.push(`/login?next=${encodeURIComponent(`/app/upgrade?plan=${interval}`)}`);
    else toast.error(r.error || "Couldn't start checkout. Please try again.");
  }

  if (plan === "premium") return <PremiumView />;

  if (activating)
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <Loader2 className="mx-auto size-8 animate-spin text-brand" />
        <h1 className="mt-5 font-display text-4xl">Activating Premium…</h1>
        <p className="mt-2 text-muted">Payment received — we&apos;re confirming it with our payment provider. This usually takes a few seconds.</p>
      </main>
    );

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-5xl tracking-tight">Go Premium</h1>
        <p className="mt-2 text-muted">
          You&apos;ve used {Math.min(count, FREE_CV_LIMIT)} of your {FREE_CV_LIMIT} free CVs. Unlimited everything from {PLANS.year.perMonth}/month.
        </p>
        <BillingToggle className="mt-6" value={interval} onChange={setInterval} />
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-7">
          <div className="text-sm font-medium text-muted">Free</div>
          <div className="mt-2 font-display text-5xl">$0</div>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[`${FREE_CV_LIMIT} CVs`, "Every feature and template", "Cover letters, messages, LinkedIn", "Cloud sync across devices"].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-emerald-600" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl bg-paper-2 py-2.5 text-center text-sm font-medium text-muted">Your current plan</div>
        </div>
        <div className="relative rounded-3xl border border-ink bg-ink p-7 text-white shadow-2xl">
          <span className="absolute -top-3 left-7 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">
            {interval === "year" ? `Save ${PLANS.year.savePct}%` : "Most flexible"}
          </span>
          <div className="text-sm font-medium text-white/70">Premium · {interval === "year" ? "Yearly" : "Monthly"}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-5xl">{p.perMonth}</span>
            <span className="text-sm text-white/60">per month</span>
            {interval === "year" && <span className="text-sm text-white/40 line-through">{PLANS.month.perMonth}</span>}
          </div>
          <div className="mt-1 text-xs text-white/60">{p.note}</div>
          <ul className="mt-5 space-y-2.5 text-sm">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-lime" /> {f}
              </li>
            ))}
          </ul>
          {unavailable ? (
            <div className="mt-6 rounded-xl bg-white/10 p-3 text-center text-sm text-white/80">Online checkout is being set up. It&apos;ll be available here very soon.</div>
          ) : (
            <Button variant="secondary" size="lg" className="mt-6 w-full" loading={paying} disabled={!user} onClick={upgrade}>
              Upgrade to Premium — {p.label}
            </Button>
          )}
          <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-white/50">
            <Lock className="size-3" /> Secure checkout by Creem, our payment partner
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full text-white/70 hover:bg-white/10 hover:text-white"
            loading={checking}
            onClick={async () => {
              setChecking(true);
              const now = await refreshPlan();
              setChecking(false);
              if (now !== "premium") toast("Still on the free plan. If you just paid, give it a minute and try again.");
            }}
          >
            <RefreshCw /> Already paid? Refresh my plan
          </Button>
          <p className="mt-3 text-center text-[11px] text-white/50">
            By upgrading you agree to our{" "}
            <Link href="/terms" className="underline hover:text-white">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/refund" className="underline hover:text-white">
              Refund Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}

function PremiumView() {
  const premiumUntil = useStore((s) => s.premiumUntil);
  const [info, setInfo] = useState<{ cancel: boolean; interval: string | null; managed: boolean } | null>(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    supabase()
      ?.from("user_plans")
      .select("cancel_at_period_end,billing_interval,provider_customer_id")
      .maybeSingle()
      .then(({ data }) => {
        if (data) setInfo({ cancel: Boolean(data.cancel_at_period_end), interval: data.billing_interval, managed: Boolean(data.provider_customer_id) });
      });
  }, []);

  async function manage() {
    setOpening(true);
    const r = await post("/api/creem/portal");
    if (r.ok && r.url) {
      window.location.href = r.url;
      return;
    }
    setOpening(false);
    toast.error(r.error === "no_subscription" ? "No online subscription found for this account — email us and we'll help." : r.error || "Couldn't open billing.");
  }

  const end = premiumUntil ? new Date(premiumUntil).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : null;
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-lime">
        <Crown className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-5xl">You&apos;re on Premium</h1>
      <p className="mt-2 text-muted">Unlimited CVs, letters and everything else. Thank you for supporting CForC.</p>
      {end && (
        <p className="mt-4 text-sm text-muted">
          {info?.cancel
            ? `Your subscription is cancelled — Premium stays on until ${end}.`
            : `${info?.interval === "year" ? "Yearly" : info?.interval === "month" ? "Monthly" : "Current"} plan · renews on ${end} unless you cancel.`}
        </p>
      )}
      {info?.managed ? (
        <Button variant="outline" className="mt-6" loading={opening} onClick={manage}>
          Manage or cancel subscription
        </Button>
      ) : (
        info && <p className="mt-6 text-xs text-muted">Need help with your plan? Email us and we&apos;ll sort it out the same day.</p>
      )}
    </main>
  );
}
