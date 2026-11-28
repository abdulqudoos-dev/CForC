"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Plus, Trash2, X } from "lucide-react";
import { AppTopBar, HydrationGate } from "@/components/app/AppShell";
import { Badge, Button, Field, Input, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { JobApplication, JobStatus } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const COLUMNS: { id: JobStatus; label: string; dot: string }[] = [
  { id: "saved", label: "Saved", dot: "bg-slate-400" },
  { id: "applied", label: "Applied", dot: "bg-brand" },
  { id: "interview", label: "Interview", dot: "bg-amber-500" },
  { id: "offer", label: "Offer", dot: "bg-emerald-500" },
  { id: "rejected", label: "Closed", dot: "bg-rose-400" },
];

export default function TrackerPage() {
  return (
    <>
      <AppTopBar />
      <HydrationGate>
        <Board />
      </HydrationGate>
    </>
  );
}

function Board() {
  const { jobs, moveJob, addJob, resumes } = useStore();
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<JobStatus | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const editingJob = jobs.find((j) => j.id === editing) ?? null;

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-5xl tracking-tight">Application tracker</h1>
          <p className="mt-1 text-muted">Drag cards between columns. Every job remembers which CV and letter you sent.</p>
        </div>
        <Button onClick={() => setEditing(addJob({ company: "", role: "" }))}>
          <Plus /> Add job
        </Button>
      </div>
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
                    onClick={() => setEditing(j.id)}
                    className={cn("cursor-grab rounded-2xl border border-line bg-white p-3.5 shadow-sm transition hover:shadow-md active:cursor-grabbing", drag === j.id && "opacity-50")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{j.role || "Untitled role"}</div>
                        <div className="truncate text-xs text-muted">{j.company || "Company"}</div>
                      </div>
                      {j.fitScore !== null && <Badge tone={j.fitScore >= 75 ? "green" : j.fitScore >= 55 ? "amber" : "rose"}>{j.fitScore}</Badge>}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 text-[11px] text-muted">
                      {j.resumeId && resumes.some((r) => r.id === j.resumeId) && (
                        <span className="inline-flex items-center gap-1">
                          <FileText className="size-3" /> CV linked
                        </span>
                      )}
                      <span className="ml-auto">{timeAgo(j.updatedAt)}</span>
                    </div>
                  </div>
                ))}
                {items.length === 0 && <div className="rounded-2xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">Drop here</div>}
              </div>
            </div>
          );
        })}
      </div>
      {editingJob && <JobDrawer job={editingJob} onClose={() => setEditing(null)} />}
    </main>
  );
}

function JobDrawer({ job, onClose }: { job: JobApplication; onClose: () => void }) {
  const { updateJob, deleteJob, resumes, letters } = useStore();
  const set = (p: Partial<JobApplication>) => updateJob(job.id, p);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-sm" onClick={onClose}>
      <div className="scrollbar-thin h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Job details</h2>
          <button onClick={onClose} className="grid size-8 place-items-center rounded-lg hover:bg-paper-2" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role">
              <Input value={job.role} onChange={(e) => set({ role: e.target.value })} autoFocus />
            </Field>
            <Field label="Company">
              <Input value={job.company} onChange={(e) => set({ company: e.target.value })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Location">
              <Input value={job.location} onChange={(e) => set({ location: e.target.value })} />
            </Field>
            <Field label="Status">
              <select value={job.status} onChange={(e) => set({ status: e.target.value as JobStatus })} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Job URL">
            <div className="flex gap-2">
              <Input value={job.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" />
              {job.url && (
                <a href={job.url} target="_blank" rel="noreferrer" className="grid size-10 shrink-0 place-items-center rounded-xl border border-line hover:bg-paper-2">
                  <ExternalLink className="size-4" />
                </a>
              )}
            </div>
          </Field>
          <Field label="CV sent">
            <select value={job.resumeId ?? ""} onChange={(e) => set({ resumeId: e.target.value || null })} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
              <option value="">—</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Cover letter sent">
            <select value={job.coverLetterId ?? ""} onChange={(e) => set({ coverLetterId: e.target.value || null })} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
              <option value="">—</option>
              {letters.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Job description">
            <Textarea rows={5} value={job.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <Field label="Notes">
            <Textarea rows={4} value={job.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Recruiter name, interview dates, follow-ups…" />
          </Field>
          <div className="flex flex-wrap gap-2 pt-2">
            {job.resumeId && (
              <Link href={`/app/resume/${job.resumeId}`} className="text-sm font-medium text-brand hover:underline">
                Open CV →
              </Link>
            )}
            {job.coverLetterId && (
              <Link href={`/app/letter/${job.coverLetterId}`} className="text-sm font-medium text-brand hover:underline">
                Open letter →
              </Link>
            )}
          </div>
          <Button
            variant="ghost"
            className="w-full text-rose-600 hover:bg-rose-50"
            onClick={() => {
              if (confirm("Delete this job?")) {
                deleteJob(job.id);
                onClose();
              }
            }}
          >
            <Trash2 /> Delete job
          </Button>
        </div>
      </div>
    </div>
  );
}
