"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Share2 } from "lucide-react";
import type { Resume } from "@/lib/types";
import { ShareCard, useShareStats } from "./ShareCard";
import { cn } from "@/lib/utils";

export function ShareMenu({ resume }: { resume: Resume }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const share = useShareStats(resume.id);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium transition",
          open ? "border-brand/40 bg-brand/5 text-brand" : "border-line bg-white text-ink-2 hover:bg-paper-2",
        )}
        title="Share a link to this CV"
      >
        <Share2 className="size-4" />
        <span className="hidden md:inline">Share</span>
        {share?.views ? (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-1.5 text-[10px] font-semibold text-white">
            <Eye className="size-2.5" /> {share.views}
          </span>
        ) : null}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[340px] max-w-[calc(100vw-24px)] shadow-2xl">
          <ShareCard resume={resume} poll={false} />
        </div>
      )}
    </div>
  );
}
