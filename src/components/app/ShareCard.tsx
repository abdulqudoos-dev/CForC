"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, Globe, Link2, RefreshCw, Trash2 } from "lucide-react";
import type { Resume } from "@/lib/types";
import { useStore } from "@/lib/store";
import { createShare, deleteShare, fetchStats, syncShare } from "@/lib/client/share";
import { Button } from "@/components/ui";
import { CopyButton } from "./Copy";
import { timeAgo, cn } from "@/lib/utils";

/** Polls view stats for a shared CV and toasts when someone new opens it. */
export function useShareStats(resumeId: string | null | undefined, poll = true) {
  const share = useStore((s) => (resumeId ? s.shares[resumeId] : undefined));
  const setShare = useStore((s) => s.setShare);
  useEffect(() => {
    if (!poll || !resumeId || !share || share.mode !== "tracked") return;
    let alive = true;
    const run = async () => {
      const st = await fetchStats(share).catch(() => null);
      if (!alive || !st) return;
      const current = useStore.getState().shares[resumeId];
      if (!current) return;
      const views = st.views;
      if (views > current.seenViews) {
        const n = views - current.seenViews;
        toast(`Your CV was opened ${n === 1 ? "once" : `${n} times`}`, { description: "Someone viewed your shared CV link." });
      }
      setShare(resumeId, { ...current, views, seenViews: views, lastViewedAt: st.lastViewedAt ? Date.parse(st.lastViewedAt) : null });
    };
    void run();
    const t = setInterval(run, 60_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, share?.id, poll]);
  return share;
}

export function ShareCard({ resume, compact = false, poll = true }: { resume: Resume; compact?: boolean; poll?: boolean }) {
  const setShare = useStore((s) => s.setShare);
  const share = useShareStats(resume.id, poll);
  const [busy, setBusy] = useState(false);
  const outdated = !!share && resume.updatedAt > share.syncedAt + 1000;

  async function create() {
    setBusy(true);
    try {
      const s = await createShare(resume);
      setShare(resume.id, s);
      toast.success("Public link ready", { description: s.mode === "tracked" ? "You'll see when someone opens it." : "View tracking needs a database — see README." });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create link");
    } finally {
      setBusy(false);
    }
  }
  async function sync() {
    if (!share) return;
    setBusy(true);
    try {
      setShare(resume.id, await syncShare(resume, share));
      toast.success("Link updated with your latest CV");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update link");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!share || !confirm("Turn off this link? Anyone with it will no longer see your CV.")) return;
    await deleteShare(share).catch(() => {});
    setShare(resume.id, null);
  }

  return (
    <div className={cn("rounded-2xl border border-line bg-white", compact ? "p-3" : "p-4")}>
      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-brand/10 text-brand">
          <Globe className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold">Shareable CV link</div>
          <div className="text-[11px] text-muted">
            {!share
              ? "A web version of your CV with view alerts."
              : share.mode === "tracked"
                ? share.views
                  ? `Opened ${share.views} time${share.views === 1 ? "" : "s"}${share.lastViewedAt ? ` · last ${timeAgo(share.lastViewedAt)}` : ""}`
                  : "Not opened yet — you'll be notified"
                : "Link only (view tracking off)"}
          </div>
        </div>
        {share?.mode === "tracked" && share.views > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <Eye className="size-3" /> {share.views}
          </span>
        )}
      </div>
      {!share ? (
        <Button size="sm" variant="outline" className="mt-3 w-full" loading={busy} onClick={create}>
          <Link2 /> Create public link
        </Button>
      ) : (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <input readOnly value={share.url} onFocus={(e) => e.target.select()} className="h-8 min-w-0 flex-1 truncate rounded-lg border border-line bg-paper px-2 font-mono text-[11px] text-ink-2" />
            <CopyButton text={share.url} label="Link copied">
              Copy
            </CopyButton>
          </div>
          <div className="flex items-center gap-1">
            <a href={share.url} target="_blank" rel="noreferrer" className="rounded-lg px-2 py-1 text-[11px] font-medium text-brand hover:bg-brand/5">
              Open
            </a>
            {outdated && (
              <button onClick={sync} disabled={busy} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-50">
                <RefreshCw className={cn("size-3", busy && "animate-spin")} /> Update with latest edits
              </button>
            )}
            <button onClick={remove} className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-muted hover:bg-rose-50 hover:text-rose-600">
              <Trash2 className="size-3" /> Turn off
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
