"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Briefcase, Plus } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { Badge, buttonClass } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { JobStatus } from "@/lib/types";
import { COLUMNS, KitProgress, followUpDue } from "@/components/app/jobs";
import { cn, timeAgo } from "@/lib/utils";

export default function JobsPage() {
  return (
    <AppPage title="Jobs">
      <Board />
    </AppPage>
  );
}

function Board() {
  const router = useRouter();
  const { jobs, moveJob } = useStore();
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<JobStatus | null>(null);

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Jobs</h1>
          <p className="mt-1 text-muted">Every job keeps its own CV, cover letter and messages. Drag cards as you progress.</p>
        </div>
        <Link href="/app/jobs/new" className={buttonClass("brand", "md")}>
          <Plus /> New application
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto size-8 text-muted" />
          <div className="mt-3 text-lg font-semibold">No jobs yet</div>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">Paste a job description and get a tailored CV, cover letter and outreach messages in one place.</p>
          <Link href="/app/jobs/new" className={buttonClass("primary", "md", "mt-5")}>
            <Plus /> Add your first job
          </Link>
        </div>
      ) : (
        <div className="scrollbar-thin flex gap-4 overflow-x-auto pb-6">
          {COLUMNS.map((col) => {
            const items = jobs.filter((j) => j.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(col.id);
                }}
                onDragLeave={() => setOver(null)}
                onDrop={() => {
                  if (drag) moveJob(drag, col.id);
                  setDrag(null);
                  setOver(null);
                }}
                className={cn("flex w-72 shrink-0 flex-col rounded-3xl border bg-paper-2/60 p-3 transition", over === col.id ? "border-brand bg-brand/5" : "border-line")}
              >
                <div className="mb-3 flex items-center gap-2 px-1">
                  <span className={cn("size-2 rounded-full", col.dot)} />
                  <span className="text-sm font-semibold">{col.label}</span>
                  <span className="ml-auto rounded-full bg-white px-2 text-xs text-muted">{items.length}</span>
                </div>
                <div className="min-h-24 space-y-2">
                  {items.map((j) => (
                    <div
                      key={j.id}
                      draggable
                      onDragStart={() => setDrag(j.id)}
                      onClick={() => router.push(`/app/jobs/${j.id}`)}
                      className={cn("cursor-pointer rounded-2xl border border-line bg-white p-3.5 shadow-sm transition hover:shadow-md", drag === j.id && "opacity-50")}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{j.role || "Untitled role"}</div>
                          <div className="truncate text-xs text-muted">{j.company || "Company"}</div>
                        </div>
                        {j.fitScore !== null && <Badge tone={j.fitScore >= 75 ? "green" : j.fitScore >= 55 ? "amber" : "rose"}>{j.fitScore}</Badge>}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <KitProgress job={j} />
                        <span className="shrink-0 text-[10px] text-muted">{timeAgo(j.updatedAt)}</span>
                      </div>
                      {followUpDue(j) && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                          <Bell className="size-3" /> Time to follow up
                        </div>
                      )}
                    </div>
                  ))}
                  {items.length === 0 && <div className="rounded-2xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">Drop here</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
