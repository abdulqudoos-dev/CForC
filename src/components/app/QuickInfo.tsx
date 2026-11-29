"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ClipboardList, Pencil } from "lucide-react";
import { useStore } from "@/lib/store";
import { quickItems } from "@/lib/profile";
import { CopyButton, CopyRow } from "./Copy";
import { cn } from "@/lib/utils";

/** "My info" — one click from anywhere to copy links and details into application forms. */
export function QuickInfo({ className, align = "right" }: { className?: string; align?: "right" | "left" }) {
  const profile = useStore((s) => s.profile);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const items = quickItems(profile);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium transition",
          open ? "border-brand/40 bg-brand/5 text-brand" : "border-line bg-white text-ink-2 hover:bg-paper-2",
        )}
        title="Copy your details"
      >
        <ClipboardList className="size-4" /> <span className="hidden sm:inline">My info</span>
      </button>
      {open && (
        <div className={cn("absolute z-50 mt-2 w-[340px] max-w-[calc(100vw-24px)] rounded-2xl border border-line bg-white p-2 shadow-2xl", align === "right" ? "right-0" : "left-0")}>
          <div className="flex items-center justify-between px-3 py-2">
            <div className="text-sm font-semibold">Click to copy</div>
            <div className="flex items-center gap-1">
              {items.length > 0 && <CopyButton size="xs" text={items.map((i) => `${i.label}: ${i.value}`).join("\n")} label="All details copied">All</CopyButton>}
              <Link href="/app/profile" onClick={() => setOpen(false)} className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-muted hover:bg-paper-2 hover:text-ink">
                <Pencil className="size-3" /> Edit
              </Link>
            </div>
          </div>
          {items.length === 0 ? (
            <div className="px-3 pb-3 text-sm text-muted">
              Add your email, phone and links once in{" "}
              <Link href="/app/profile" className="font-medium text-brand">
                your profile
              </Link>{" "}
              and copy them from here while applying.
            </div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto">
              {items.map((i) => (
                <CopyRow key={i.key} label={i.label} value={i.value} href={i.href} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
