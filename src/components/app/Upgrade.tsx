"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check, Crown, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { FREE_CV_LIMIT, PREMIUM_LABEL, PREMIUM_PRICE } from "@/lib/supabase/config";
import { buttonClass } from "@/components/ui";

export const PREMIUM_FEATURES = [
  "Unlimited CVs and tailored copies",
  "Unlimited cover letters & messages",
  "Every template, now and future",
  "Shareable CV links with view alerts",
  "Cancel anytime — keep your CVs"
];

/** Opens automatically when a free account reaches its CV limit. */
export function UpgradeDialog() {
  const open = useStore((s) => s.upgradeOpen);
  const close = () => useStore.getState().setUpgradeOpen(false);
  const blocked = useStore((s) => s.blockedCvIds.length);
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
          <div className="flex items-baseline gap-2">
            <span className="font-display text-5xl">{PREMIUM_PRICE}</span>
            <span className="text-sm text-muted">per month · Premium</span>
          </div>
          <ul className="mt-4 space-y-2">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className="size-4 text-emerald-600" /> {f}
              </li>
            ))}
          </ul>
          <Link href="/app/upgrade" onClick={close} className={buttonClass("brand", "lg", "mt-6 w-full")}>
            Upgrade for {PREMIUM_LABEL}
          </Link>
          <p className="mt-3 text-center text-xs text-muted">Or delete a CV you no longer need to free up a slot.</p>
        </div>
      </div>
    </div>
  );
}
