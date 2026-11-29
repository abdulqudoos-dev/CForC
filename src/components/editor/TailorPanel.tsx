"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Check, CopyPlus, FileText, Gauge, KanbanSquare, Sparkles, Target, X } from "lucide-react";
import type { JobFit, Resume } from "@/lib/types";
import { Badge, Button, Field, Input, ScoreRing, Textarea } from "@/components/ui";
import { api } from "@/lib/client/api";
import { contentOf } from "@/lib/sample";
import { useStore } from "@/lib/store";

const VERDICT: Record<JobFit["verdict"], { label: string; tone: "green" | "brand" | "amber" | "rose" }> = {
  strong: { label: "Strong fit — apply", tone: "green" },
  good: { label: "Good fit", tone: "brand" },
  stretch: { label: "Stretch", tone: "amber" },
  "long-shot": { label: "Long shot", tone: "rose" },
};

export function TailorPanel({
  resume,
  applyContent,
}: {
  resume: Resume;
  applyContent: (c: ReturnType<typeof contentOf>, label: string) => void;
}) {
  const router = useRouter();
  const { updateResume, createResume, addJob, createLetter } = useStore();
  const [company, setCompany] = useState(resume.targetJob?.company ?? "");
  const [role, setRole] = useState(resume.targetJob?.role ?? "");
  const [jd, setJd] = useState(resume.targetJob?.description ?? "");
  const [fit, setFit] = useState<JobFit | null>(null);
  const [unsupported, setUnsupported] = useState<string[]>([]);
  const [changes, setChanges] = useState<string[]>([]);
  const [busy, setBusy] = useState<"match" | "tailor" | null>(null);

  const saveTarget = () => updateResume(resume.id, { targetJob: { company, role, description: jd } });

  async function analyze() {
    saveTarget();
    setBusy("match");
    try {
      const { data } = await api.match({ resume: contentOf(resume), jobDescription: jd });
      setFit(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't analyse");
    } finally {
      setBusy(null);
    }
  }

  async function tailor(asCopy: boolean) {
    if (asCopy && !useStore.getState().canCreateCv()) return;
    saveTarget();
    setBusy("tailor");
    try {
      const { data } = await api.tailor({ resume: contentOf(resume), jobDescription: jd, company, role });
      setFit(data.fit);
      setUnsupported(data.unsupported);
      setChanges(data.changes);
      if (asCopy) {
        const id = createResume(data.updatedResume, `${resume.basics.name || "CV"} — ${company || role || "tailored"}`, resume.design);
        useStore.getState().updateResume(id, { targetJob: { company, role, description: jd } });
        toast.success("Tailored copy created", { description: "Your original CV is unchanged." });
        router.push(`/app/resume/${id}`);
      } else {
        applyContent(data.updatedResume, "Tailored to job");
        toast.success("CV tailored", { description: `${data.changes.length} changes. Use undo to revert.` });
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't tailor");
    } finally {
      setBusy(null);
    }
  }

  const ready = jd.trim().length >= 40;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-brand/[0.08] to-transparent p-4 text-sm text-ink-2">
        <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
          <Target className="size-4 text-brand" /> Tailor to a job
        </div>
        Paste a job post. Get an honest fit score, then let AI aim your CV at it — using only your real experience.
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Company">
          <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Stripe" />
        </Field>
        <Field label="Role">
          <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Staff Engineer" />
        </Field>
      </div>
      <Field label="Job description">
        <Textarea rows={8} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the full job description…" />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" disabled={!ready} loading={busy === "match"} onClick={analyze}>
          <Gauge /> Check fit
        </Button>
        <Button variant="brand" disabled={!ready} loading={busy === "tailor"} onClick={() => tailor(false)}>
          <Sparkles /> Tailor CV
        </Button>
      </div>
      <Button variant="ghost" size="sm" className="w-full" disabled={!ready || !!busy} onClick={() => tailor(true)}>
        <CopyPlus /> Tailor as a new copy (keep this one)
      </Button>

      {fit && (
        <div className="space-y-4 rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center gap-4">
            <ScoreRing score={fit.score} size={72} label="fit" />
            <div className="min-w-0">
              <Badge tone={VERDICT[fit.verdict].tone}>{VERDICT[fit.verdict].label}</Badge>
              <p className="mt-1.5 text-[13px] leading-snug text-ink-2">{fit.summary}</p>
            </div>
          </div>
          {fit.matched.length > 0 && (
            <div>
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">You match</div>
              <div className="flex flex-wrap gap-1">
                {fit.matched.map((m) => (
                  <Badge key={m} tone="green">
                    <Check className="size-3" /> {m}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {fit.missing.length > 0 && (
            <div>
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">Missing</div>
              <div className="flex flex-wrap gap-1">
                {fit.missing.map((m) => (
                  <Badge key={m} tone="rose">
                    <X className="size-3" /> {m}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {fit.suggestions.length > 0 && (
            <ul className="space-y-1.5 text-[13px] text-ink-2">
              {fit.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-brand">→</span> {s}
                </li>
              ))}
            </ul>
          )}
          {changes.length > 0 && (
            <div className="border-t border-line pt-3">
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">What changed</div>
              <ul className="space-y-1 text-[13px]">
                {changes.map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" /> {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {unsupported.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <AlertTriangle className="size-3.5" /> Truth-lock: not added
              </div>
              <p className="text-xs text-amber-900/80">The job asks for these, but your CV has no evidence. Add them yourself only if they&apos;re true:</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {unsupported.map((u) => (
                  <span key={u} className="rounded-full bg-white px-2 py-0.5 text-[11px] text-amber-900 ring-1 ring-amber-200">
                    {u}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const id = createLetter({ resumeId: resume.id, company, role, jobDescription: jd, title: `Cover letter — ${company || role}` });
                router.push(`/app/letter/${id}?generate=1`);
              }}
            >
              <FileText /> Cover letter
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                addJob({ company, role, description: jd, resumeId: resume.id, fitScore: fit.score });
                toast.success("Added to your tracker");
              }}
            >
              <KanbanSquare /> Track job
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
