import type { JobApplication, JobStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const COLUMNS: { id: JobStatus; label: string; dot: string }[] = [
  { id: "saved", label: "To apply", dot: "bg-slate-400" },
  { id: "applied", label: "Applied", dot: "bg-brand" },
  { id: "interview", label: "Interview", dot: "bg-amber-500" },
  { id: "offer", label: "Offer", dot: "bg-emerald-500" },
  { id: "rejected", label: "Closed", dot: "bg-rose-400" },
];

export function followUpDue(j: JobApplication) {
  return j.status === "applied" && !!j.appliedAt && Date.now() - j.appliedAt > 7 * 864e5;
}

export function KitProgress({ job }: { job: JobApplication }) {
  const items = [
    { ok: !!job.tailoredResumeId, label: "CV" },
    { ok: !!job.coverLetterId, label: "Letter" },
    { ok: Object.keys(job.messages).length > 0, label: "Messages" },
  ];
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((i) => (
        <span key={i.label} className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-medium", i.ok ? "bg-emerald-50 text-emerald-700" : "bg-paper-2 text-muted")}>
          {i.ok ? "✓ " : ""}
          {i.label}
        </span>
      ))}
    </div>
  );
}

