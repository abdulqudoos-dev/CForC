"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export async function copyText(text: string, label = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(label, { duration: 1400 });
    return true;
  } catch {
    toast.error("Couldn't copy — select and copy manually");
    return false;
  }
}

export function CopyButton({ text, label, className, children, size = "sm" }: { text: string; label?: string; className?: string; children?: React.ReactNode; size?: "sm" | "xs" }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        if (await copyText(text, label)) {
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        }
      }}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-lg font-medium transition disabled:opacity-40",
        size === "sm" ? "h-8 px-2.5 text-xs" : "h-7 px-2 text-[11px]",
        done ? "bg-emerald-50 text-emerald-700" : "bg-paper-2 text-ink-2 hover:bg-brand/10 hover:text-brand",
        className,
      )}
      aria-label={children ? undefined : "Copy"}
    >
      {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {children}
    </button>
  );
}

/** A labelled value you can click anywhere to copy. */
export function CopyRow({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <button
      type="button"
      onClick={() => copyText(value, `${label} copied`)}
      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-paper-2"
      title={`Copy ${label}`}
    >
      <span className="w-28 shrink-0 text-xs text-muted">{label}</span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{value}</span>
      {href && (
        <a href={href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hidden text-[11px] text-brand hover:underline group-hover:inline">
          open
        </a>
      )}
      <Copy className="size-3.5 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />
    </button>
  );
}
