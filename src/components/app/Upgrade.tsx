"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Crown, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { FREE_CV_LIMIT, PLANS, supabaseEnabled, type BillingInterval } from "@/lib/supabase/config";
import { buttonClass } from "@/components/ui";
import { cn } from "@/lib/utils";

export const PREMIUM_FEATURES = [
  "Unlimited CVs and tailored copies",
  "Unlimited cover letters & messages",
  "Every template, now and future",
  "Shareable CV links with view alerts",
  "Cancel anytime — keep your CVs",
];

/** True for signed-in accounts that aren't Premium (where upgrade prompts make sense). */
export function useCanUpgrade() {
  const { user } = useAuth();
  const plan = useStore((s) => s.plan);
  return supabaseEnabled && !!user && plan !== "premium";
}

/** "Upgrade to Premium" button for top bars and pages; hidden for Premium and signed-out users. */
export function UpgradeButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const show = useCanUpgrade();
  if (!show) return null;
  return (
    <Link
      href="/app/upgrade"
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-300 to-lime px-2.5 text-[13px] font-semibold text-ink shadow-sm transition hover:brightness-105",
        className,
      )}
      title="Upgrade to Premium"
    >
      <Crown className="size-4" />
      <span className={compact ? "hidden xl:inline" : "hidden sm:inline"}>Upgrade to Premium</span>
    </Link>
  );
}

/** Opens automatically when a free account reaches its CV limit. */
export function UpgradeDialog() {
  const open = useStore((s) => s.upgradeOpen);
  const close = () => useStore.getState().setUpgradeOpen(false);
  const blocked = useStore((s) => s.blockedCvIds.length);
  const [interval, setInterval] = useState<BillingInterval>("year");
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm" onClick={close}>
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-white/80 hover:bg-white/10" aria-label="Close">
          <X className="size-4" />
        </button>
        <div className="bg-ink px-6 pb-6 pt-7 text-white">
          <span className="grid size-11 place-items-center rounded-2xl bg-lime text-ink">
            <Crown className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-3xl">You&apos;ve used your {FREE_CV_LIMIT} free CVs</h2>
          <p className="mt-1 text-sm text-white/70">
            {blocked
              ? `${blocked} CV${blocked === 1 ? " is" : "s are"} only saved on this device until you upgrade.`
              : "Upgrade to keep creating CVs and tailoring one for every job."}
          </p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Billing period">
            {(["year", "month"] as const).map((v) => (
              <button
                key={v}
                role="radio"
                aria-checked={interval === v}
                onClick={() => setInterval(v)}
                className={cn("relative rounded-2xl border p-3 text-left transition", interval === v ? "border-brand bg-brand/[0.05] ring-2 ring-brand/20" : "border-line hover:border-ink/30")}
              >
                {v === "year" && <span className="absolute -top-2 right-2 rounded-full bg-lime px-1.5 py-0.5 text-[10px] font-bold text-ink">Save {PLANS.year.savePct}%</span>}
                <div className="text-xs font-medium text-muted">{v === "year" ? "Yearly" : "Monthly"}</div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="font-display text-3xl">{PLANS[v].perMonth}</span>
                  <span className="text-xs text-muted">/month</span>
                </div>
                <div className="text-[11px] text-muted">{v === "year" ? `${PLANS.year.price} billed yearly` : "Billed monthly"}</div>
              </button>
            ))}
          </div>
          <ul className="mt-5 space-y-2">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className="size-4 text-emerald-600" /> {f}
              </li>
            ))}
          </ul>
          <Link href={`/app/upgrade?plan=${interval}`} onClick={close} className={buttonClass("brand", "lg", "mt-6 w-full")}>
            Upgrade to Premium — {PLANS[interval].label}
          </Link>
          <p className="mt-3 text-center text-xs text-muted">Or delete a CV you no longer need to free up a slot.</p>
        </div>
      </div>
    </div>
  );
}

/** Slim banner for Home / documents, shown to free accounts. */
export function PremiumBanner({ className }: { className?: string }) {
  const show = useCanUpgrade();
  const count = useStore((s) => s.resumes.length);
  if (!show) return null;
  const left = Math.max(0, FREE_CV_LIMIT - count);
  return (
    <div className={cn("flex flex-col gap-3 rounded-3xl bg-ink p-5 text-white sm:flex-row sm:items-center", className)}>
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-lime text-ink">
        <Crown className="size-5" />
      </span>
      <div className="flex-1">
        <div className="font-semibold">{left > 0 ? `${left} free CV${left === 1 ? "" : "s"} left` : "You've used your free CVs"}</div>
        <div className="text-sm text-white/70">
          Premium gives you unlimited CVs, a tailored CV for every job, and unlimited letters — from {PLANS.year.perMonth}/month.
        </div>
      </div>
      <Link href="/app/upgrade?plan=year" className={buttonClass("secondary", "md", "shrink-0")}>
        <Crown /> Upgrade to Premium
      </Link>
    </div>
  );
}
