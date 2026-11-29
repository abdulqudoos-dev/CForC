"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Crown, RefreshCw } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { PREMIUM_FEATURES } from "@/components/app/Upgrade";
import { BillingToggle } from "@/components/app/Billing";
import { Button, buttonClass } from "@/components/ui";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { refreshPlan } from "@/lib/sync";
import { FREE_CV_LIMIT, PLANS, type BillingInterval } from "@/lib/supabase/config";

/** Set NEXT_PUBLIC_BILLING_PORTAL_URL to the Stripe customer portal link so members can cancel. */
const PORTAL_URL = process.env.NEXT_PUBLIC_BILLING_PORTAL_URL ?? "";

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
  const plan = useStore((s) => s.plan);
  const premiumUntil = useStore((s) => s.premiumUntil);
  const count = useStore((s) => s.resumes.length);
  const { user } = useAuth();
  const [interval, setInterval] = useState<BillingInterval>(params.get("plan") === "month" ? "month" : "year");
  const [checking, setChecking] = useState(false);
  const p = PLANS[interval];
  const checkout = p.checkoutUrl
    ? `${p.checkoutUrl}${p.checkoutUrl.includes("?") ? "&" : "?"}prefilled_email=${encodeURIComponent(user?.email ?? "")}&client_reference_id=${user?.id ?? ""}`
    : "";

  if (plan === "premium")
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-lime">
          <Crown className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-5xl">You&apos;re on Premium</h1>
        <p className="mt-2 text-muted">Unlimited CVs, letters and everything else. Thank you for supporting CForC.</p>
        {premiumUntil && (
          <p className="mt-4 text-sm text-muted">
            Current period ends {new Date(premiumUntil).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}. It renews automatically unless you cancel.
          </p>
        )}
        {PORTAL_URL ? (
          <a href={PORTAL_URL} className={buttonClass("outline", "md", "mt-6")}>
            Manage or cancel subscription
          </a>
        ) : (
          <p className="mt-6 text-xs text-muted">Need to cancel? Reply to your receipt email and we&apos;ll cancel it the same day.</p>
        )}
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
          {checkout ? (
            <a href={checkout} className={buttonClass("secondary", "lg", "mt-6 w-full")}>
              Upgrade to Premium — {p.label}
            </a>
          ) : (
            <div className="mt-6 rounded-xl bg-white/10 p-3 text-center text-sm text-white/80">Online checkout is being set up. It&apos;ll be available here very soon.</div>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full text-white/70 hover:bg-white/10 hover:text-white"
            loading={checking}
            onClick={async () => {
              setChecking(true);
              await refreshPlan();
              setChecking(false);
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
