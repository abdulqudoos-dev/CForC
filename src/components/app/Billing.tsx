"use client";

import type { BillingInterval } from "@/lib/supabase/config";
import { PLANS } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

/** Monthly / Yearly switch with the yearly saving called out. */
export function BillingToggle({
  value,
  onChange,
  dark = false,
  className,
}: {
  value: BillingInterval;
  onChange: (v: BillingInterval) => void;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className={cn("inline-flex items-center rounded-full border p-1", dark ? "border-white/15 bg-white/5" : "border-line bg-white", className)}
    >
      {(["month", "year"] as const).map((v) => (
        <button
          key={v}
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition",
            value === v ? (dark ? "bg-white text-ink" : "bg-ink text-white") : dark ? "text-white/70 hover:text-white" : "text-muted hover:text-ink",
          )}
        >
          {v === "month" ? "Monthly" : "Yearly"}
          {v === "year" && (
            <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-bold", value === v ? "bg-lime text-ink" : "bg-lime/80 text-ink")}>
              Save {PLANS.year.savePct}%
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
