"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { BillingToggle } from "@/components/app/Billing";
import { FREE_CV_LIMIT, PLANS, type BillingInterval } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

const FREE_FEATURES = [
  `${FREE_CV_LIMIT} CVs (including tailored copies)`,
  "AI import, AI chat editor & tailoring",
  "Cover letters, outreach messages & LinkedIn writer",
  "All 15 CV & 12 cover letter templates",
  "PDF, Word & TXT export · cloud sync",
];

const PREMIUM_FEATURES = [
  "Unlimited CVs and tailored copies",
  "A tailored CV for every job you apply to",
  "Unlimited cover letters & messages",
  "Shareable CV links with view alerts",
  "All future templates & features",
  "Cancel anytime — your CVs stay yours",
];

export function PricingCards() {
  const [interval, setInterval] = useState<BillingInterval>("year");
  const plan = PLANS[interval];
  return (
    <>
      <div className="mb-10 flex justify-center">
        <BillingToggle value={interval} onChange={setInterval} />
      </div>
      <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
        <div className="relative flex flex-col rounded-3xl border border-line bg-white p-8">
          <div className="text-sm font-medium opacity-70">Free</div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-6xl">$0</span>
            <span className="text-sm opacity-60">to start</span>
          </div>
          <p className="mt-2 text-sm opacity-70">Everything, for your first {FREE_CV_LIMIT} CVs.</p>
          <ul className="mt-6 flex-1 space-y-3">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> {f}
              </li>
            ))}
          </ul>
          <Link href="/login?mode=signup" className={buttonClass("primary", "lg", "mt-8 w-full")}>
            Start free
          </Link>
        </div>

        <div className="relative flex flex-col rounded-3xl border border-ink bg-ink p-8 text-white shadow-2xl md:-translate-y-3">
          <span className="absolute -top-3 left-8 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">
            {interval === "year" ? `Best value · save ${PLANS.year.savePct}%` : "Most flexible"}
          </span>
          <div className="text-sm font-medium opacity-70">Premium</div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-6xl">{plan.perMonth}</span>
            <span className="text-sm opacity-60">per month</span>
            {interval === "year" && <span className="text-sm text-white/40 line-through">{PLANS.month.perMonth}</span>}
          </div>
          <p className="mt-2 text-sm opacity-70">{interval === "year" ? `${PLANS.year.price} billed yearly. Unlimited, all year.` : "Billed monthly. Unlimited, for as long as you're job hunting."}</p>
          <ul className="mt-6 flex-1 space-y-3">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-lime" /> {f}
              </li>
            ))}
          </ul>
          <Link href={`/app/upgrade?plan=${interval}`} className={buttonClass("secondary", "lg", "mt-8 w-full")}>
            Upgrade to Premium — {plan.label}
          </Link>
          <p className={cn("mt-3 text-center text-xs text-white/50")}>{plan.note}</p>
        </div>
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        14-day money-back guarantee on your first payment. See our{" "}
        <Link href="/refund" className="font-medium text-ink underline">
          Refund Policy
        </Link>{" "}
        and{" "}
        <Link href="/terms" className="font-medium text-ink underline">
          Terms
        </Link>
        .
      </p>
    </>
  );
}
