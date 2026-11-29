"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Copy, FileSearch, PenLine, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { Resume } from "@/lib/types";
import { atsChecks, humanCheck, resumeHumanFields, resumeToPlainText } from "@/lib/analysis";
import { contentOf } from "@/lib/sample";
import { Button, ScoreRing, Segmented, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ChecksPanel({ resume, askAI }: { resume: Resume; askAI: (prompt: string) => void }) {
  const [tab, setTab] = useState<"ats" | "human" | "text">("ats");
  const content = contentOf(resume);
  const ats = useMemo(() => atsChecks(content), [content]);
  const human = useMemo(() => humanCheck(resumeHumanFields(content)), [content]);
  const text = useMemo(() => resumeToPlainText(content), [content]);
  const voice = useStore((s) => s.profile.voiceSample);
  const updateProfile = useStore((s) => s.updateProfile);
  const setVoice = (voiceSample: string) => updateProfile({ voiceSample });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => setTab("ats")} className={cn("flex items-center gap-3 rounded-2xl border p-3 text-left", tab === "ats" ? "border-brand bg-brand/[0.04]" : "border-line bg-white")}>
          <ScoreRing score={ats.score} size={48} stroke={5} />
          <div>
            <div className="text-[13px] font-semibold">ATS health</div>
            <div className="text-[11px] text-muted">{ats.checks.filter((c) => c.status === "pass").length}/{ats.checks.length} passing</div>
          </div>
        </button>
        <button onClick={() => setTab("human")} className={cn("flex items-center gap-3 rounded-2xl border p-3 text-left", tab === "human" ? "border-brand bg-brand/[0.04]" : "border-line bg-white")}>
          <ScoreRing score={human.score} size={48} stroke={5} />
          <div>
            <div className="text-[13px] font-semibold">Sounds human</div>
            <div className="text-[11px] text-muted">{human.flags.length} AI-isms</div>
          </div>
        </button>
      </div>

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "ats", label: "ATS checks" },
          { value: "human", label: "Human check" },
          { value: "text", label: "Parser view" },
        ]}
      />

      {tab === "ats" && (
        <div className="space-y-2">
          {ats.checks.map((c) => (
            <div key={c.id} className="flex gap-3 rounded-xl border border-line bg-white p-3">
              {c.status === "pass" ? (
                <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
              ) : c.status === "warn" ? (
                <AlertCircle className="size-5 shrink-0 text-amber-500" />
              ) : (
                <XCircle className="size-5 shrink-0 text-rose-500" />
              )}
              <div>
                <div className="text-[13px] font-medium">{c.label}</div>
                <div className="text-xs text-muted">{c.detail}</div>
              </div>
            </div>
          ))}
          <Button variant="brand" className="w-full" onClick={() => askAI("Fix the ATS issues in my CV where you can without inventing anything, and tell me what info I need to add.")}>
            <Sparkles /> Ask AI to fix what it can
          </Button>
        </div>
      )}

      {tab === "human" && (
        <div className="space-y-3">
          {human.flags.length === 0 && human.repeated.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">No AI clichés found. Nice — this reads like a person.</div>
          ) : (
            <>
              {human.flags.map((f, i) => (
                <div key={i} className="rounded-xl border border-line bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[12px] font-medium text-rose-700">“{f.phrase}”</span>
                    <span className="truncate text-[11px] text-muted">{f.where}</span>
                  </div>
                  <div className="mt-1.5 text-xs italic text-muted">…{f.context}…</div>
                  <div className="mt-1 text-xs text-ink-2">
                    <PenLine className="mr-1 inline size-3 text-brand" />
                    {f.suggestion}
                  </div>
                </div>
              ))}
              {human.repeated.map((r) => (
                <div key={r} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  Repetitive: {r}. Vary your openings.
                </div>
              ))}
            </>
          )}
          {human.vague > 0 && (
            <div className="rounded-xl border border-line bg-white p-3 text-xs text-ink-2">
              {human.vague} bullet{human.vague === 1 ? " has" : "s have"} no number or measurable outcome.
            </div>
          )}
          <details className="rounded-xl border border-line bg-white p-3">
            <summary className="cursor-pointer text-[13px] font-medium">Your writing sample (optional)</summary>
            <p className="mt-2 text-xs text-muted">Paste an email or post you wrote. Saved to your profile — the AI mirrors your voice everywhere.</p>
            <Textarea rows={4} className="mt-2" value={voice} onChange={(e) => setVoice(e.target.value)} placeholder="Paste something you wrote…" />
          </details>
          <Button
            variant="brand"
            className="w-full"
            onClick={() =>
              askAI(
                `Rewrite anything that sounds AI-generated or generic so it sounds like a specific human wrote it. Remove clichés, vary bullet openings, keep all facts.${voice ? `\n\nMatch the voice of this sample I wrote:\n"""${voice.slice(0, 1500)}"""` : ""}`,
              )
            }
          >
            <Sparkles /> Make it sound like me
          </Button>
        </div>
      )}

      {tab === "text" && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <FileSearch className="size-3.5" /> What an applicant tracking system extracts
            </div>
            <button
              className="inline-flex items-center gap-1 text-xs font-medium text-brand"
              onClick={() => {
                navigator.clipboard.writeText(text);
                toast.success("Copied plain text");
              }}
            >
              <Copy className="size-3.5" /> Copy
            </button>
          </div>
          <pre className="scrollbar-thin max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-[#0f0e17] p-4 font-mono text-[11.5px] leading-relaxed text-emerald-200">
            {text || "Nothing yet."}
          </pre>
        </div>
      )}
    </div>
  );
}
