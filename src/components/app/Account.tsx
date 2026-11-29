"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Cloud, CloudOff, Crown, Loader2, LogOut, Monitor, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { signOutEverywhere } from "@/lib/sync";
import { FREE_CV_LIMIT, supabaseEnabled } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

/** "Saved" / "Saving…" indicator driven by the sync engine. */
export function SyncBadge({ className }: { className?: string }) {
  const sync = useStore((s) => s.sync);
  const map = {
    local: { icon: Monitor, label: "Saved on this device", cls: "text-muted" },
    syncing: { icon: Loader2, label: "Syncing…", cls: "text-muted [&_svg]:animate-spin" },
    saving: { icon: Loader2, label: "Saving…", cls: "text-muted [&_svg]:animate-spin" },
    saved: { icon: Cloud, label: "Saved", cls: "text-emerald-700" },
    offline: { icon: CloudOff, label: "Offline — will sync", cls: "text-amber-700" },
    error: { icon: AlertTriangle, label: "Not synced — retrying", cls: "text-rose-700" },
  } as const;
  const m = map[sync];
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs [&_svg]:size-3.5", m.cls, className)} title={m.label}>
      <m.icon /> <span className="hidden md:inline">{m.label}</span>
    </span>
  );
}

export function PlanMeter({ compact = false }: { compact?: boolean }) {
  const plan = useStore((s) => s.plan);
  const count = useStore((s) => s.resumes.length);
  const owner = useStore((s) => s.ownerId);
  if (!supabaseEnabled || !owner) return null;
  if (plan === "premium")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[11px] font-semibold text-ink">
        <Crown className="size-3" /> Premium
      </span>
    );
  const used = Math.min(count, FREE_CV_LIMIT);
  return (
    <Link href="/app/upgrade" className="block rounded-xl border border-line bg-white p-2.5 hover:border-brand/40">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium">
          {used}/{FREE_CV_LIMIT} free CVs
        </span>
        {!compact && <span className="font-semibold text-brand">Upgrade</span>}
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2">
        <div className={cn("h-full rounded-full", used >= FREE_CV_LIMIT ? "bg-rose-500" : "bg-brand")} style={{ width: `${(used / FREE_CV_LIMIT) * 100}%` }} />
      </div>
    </Link>
  );
}

export function AccountMenu({ align = "left" }: { align?: "left" | "right" }) {
  const router = useRouter();
  const { user } = useAuth();
  const plan = useStore((s) => s.plan);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  if (!supabaseEnabled || !user) return null;
  const email = user.email ?? "Account";
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left hover:bg-paper-2" title={email}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold uppercase text-white">{email[0]}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">{email}</span>
          <span className="block text-[11px] capitalize text-muted">{plan} plan</span>
        </span>
      </button>
      {open && (
        <div className={cn("absolute bottom-full z-50 mb-2 w-56 rounded-2xl border border-line bg-white p-1.5 shadow-2xl", align === "right" ? "right-0" : "left-0")}>
          <Link href="/app/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2">
            <UserRound className="size-4" /> Profile
          </Link>
          {plan !== "premium" && (
            <Link href="/app/upgrade" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2">
              <Crown className="size-4 text-amber-500" /> Upgrade to Premium
            </Link>
          )}
          <button
            onClick={async () => {
              setOpen(false);
              await signOutEverywhere();
              router.replace("/login");
              router.refresh();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
