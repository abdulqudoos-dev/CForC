"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ExternalLink,
  Eye,
  FileText,
  FileType2,
  Gauge,
  Loader2,
  Mail,
  MessageSquareText,
  Pencil,
  Printer,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { CoverLetter, JobApplication, JobStatus, LetterTemplateId, MessageKind, Resume } from "@/lib/types";
import { useStore } from "@/lib/store";
import { api } from "@/lib/client/api";
import { contentOf } from "@/lib/sample";
import { quickItems } from "@/lib/profile";
import { resumeToPlainText } from "@/lib/analysis";
import { applicationResume, baseResume, letterForJob, messagesForJob, prepareEverything, tailorForJob, type KitStep } from "@/lib/client/kit";
import { exportDocx, exportLetterDocx, exportPdf } from "@/lib/client/export";
import { Badge, Button, buttonClass, Field, Input, ScoreRing, Segmented, Textarea } from "@/components/ui";
import { ScaledResume } from "@/components/resume/ScaledResume";
import { PreviewButton } from "@/components/resume/PreviewModal";
import { ResumeDocument } from "@/components/resume/ResumeDocument";
import { LETTER_TEMPLATE_META, LetterDocument } from "@/components/resume/LetterDocument";
import { LetterPreviewButton } from "@/components/resume/LetterPreview";
import { PrintPortal } from "@/components/editor/PrintPortal";
import { LinkedinIcon } from "@/components/icons";
import { CopyButton, CopyRow, copyText } from "./Copy";
import { ShareCard } from "./ShareCard";
import { COLUMNS } from "./jobs";
import { cn } from "@/lib/utils";

type Tab = "cv" | "letter" | "messages" | "job";
type StepState = "idle" | "running" | "done" | "error";

const MESSAGES: { kind: MessageKind; label: string; hint: string; channel: "email" | "linkedin"; limit?: number }[] = [
  { kind: "email", label: "Email to the hiring manager", hint: "Send right after you apply", channel: "email" },
  { kind: "linkedinNote", label: "LinkedIn connection note", hint: "Sent with your connection request", channel: "linkedin", limit: 300 },
  { kind: "linkedinMessage", label: "LinkedIn message", hint: "Once they accept", channel: "linkedin" },
  { kind: "followUp", label: "Follow-up", hint: "About a week after applying", channel: "email" },
  { kind: "thankYou", label: "Thank-you note", hint: "The same day as your interview", channel: "email" },
];

export function JobKit({ jobId }: { jobId: string }) {
  const job = useStore((s) => s.jobs.find((j) => j.id === jobId));
  if (!job)
    return (
      <div className="grid min-h-[60vh] place-items-center text-center">
        <div>
          <h1 className="font-display text-4xl">Job not found</h1>
          <Link href="/app/jobs" className={buttonClass("primary", "md", "mt-5")}>
            Back to jobs
          </Link>
        </div>
      </div>
    );
  return <Kit job={job} />;
}

function Kit({ job }: { job: JobApplication }) {
  const router = useRouter();
  const params = useSearchParams();
  const { updateJob, deleteJob, moveJob } = useStore();
  const resumes = useStore((s) => s.resumes);
  const letter = useStore((s) => s.letters.find((l) => l.id === job.coverLetterId)) ?? null;
  const profile = useStore((s) => s.profile);

  const [tab, setTab] = useState<Tab>(() => {
    const t = params.get("tab") as Tab | null;
    return t && ["cv", "letter", "messages", "job"].includes(t) ? t : job.description ? "cv" : "job";
  });
  const [steps, setSteps] = useState<Record<KitStep, StepState>>({ cv: "idle", letter: "idle", messages: "idle" });
  const [printDoc, setPrintDoc] = useState<"cv" | "letter" | null>(null);

  const base = baseResume(job);
  const appCv = applicationResume(job);
  const tailored = resumes.find((r) => r.id === job.tailoredResumeId) ?? null;
  const busy = Object.values(steps).some((s) => s === "running");
  const hasMessages = Object.keys(job.messages).length > 0;
  const prepared = !!tailored && !!letter && hasMessages;
  const canPrepare = !!base && job.description.trim().length >= 40;
  const set = (p: Partial<JobApplication>) => updateJob(job.id, p);

  async function prepare() {
    if (!base) return toast.error("Add a CV first.");
    if (job.description.trim().length < 40) {
      setTab("job");
      return toast.error("Paste the job description first.");
    }
    try {
      await prepareEverything(job.id, (s, st, err) => {
        setSteps((prev) => ({ ...prev, [s]: st === "running" ? "running" : st === "done" ? "done" : "error" }));
        if (st === "error" && err) toast.error(err);
      });
      toast.success("Your application is ready", { description: "Tailored CV, cover letter and messages are below." });
    } catch {
      /* step errors already shown */
    }
  }

  async function runStep(s: KitStep, fn: () => Promise<unknown>, ok: string) {
    setSteps((p) => ({ ...p, [s]: "running" }));
    try {
      await fn();
      setSteps((p) => ({ ...p, [s]: "done" }));
      toast.success(ok);
    } catch (e) {
      setSteps((p) => ({ ...p, [s]: "error" }));
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  // Auto-run when arriving from "Prepare my application" / the extension.
  useEffect(() => {
    if (params.get("prepare") !== "1" || prepared || !canPrepare) return;
    const t = setTimeout(() => {
      router.replace(`/app/jobs/${job.id}`, { scroll: false });
      void prepare();
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!printDoc) return;
    const t = setTimeout(() => {
      exportPdf(printDoc === "cv" ? appCv?.title || "cv" : letter?.title || "cover-letter");
      setPrintDoc(null);
    }, 150);
    return () => clearTimeout(t);
  }, [printDoc, appCv?.title, letter?.title]);

  const checklist: { id: Tab; label: string; done: boolean; state: StepState }[] = [
    { id: "cv", label: "Tailored CV", done: !!tailored, state: steps.cv },
    { id: "letter", label: "Cover letter", done: !!letter?.body, state: steps.letter },
    { id: "messages", label: "Messages", done: hasMessages, state: steps.messages },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <Link href="/app/jobs" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Jobs
      </Link>

      {/* Header */}
      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <input
            value={job.role}
            onChange={(e) => set({ role: e.target.value })}
            placeholder="Job title"
            className="w-full rounded-lg bg-transparent font-display text-4xl tracking-tight outline-none placeholder:text-muted/40 hover:bg-white/60 focus:bg-white sm:text-5xl"
          />
          <div className="mt-1 flex flex-wrap items-center gap-2 text-muted">
            <span>at</span>
            <input
              value={job.company}
              onChange={(e) => set({ company: e.target.value })}
              placeholder="Company"
              className="min-w-0 rounded-lg bg-transparent px-1 text-lg font-medium text-ink outline-none placeholder:text-muted/50 hover:bg-white/60 focus:bg-white"
            />
            {job.url && (
              <a href={job.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                View posting <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {job.fitScore !== null && (
            <button onClick={() => setTab("job")} title="Job fit">
              <ScoreRing score={job.fitScore} size={52} stroke={5} label="fit" />
            </button>
          )}
          <select
            value={job.status}
            onChange={(e) => moveJob(job.id, e.target.value as JobStatus)}
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm font-medium"
            aria-label="Status"
          >
            {COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Checklist + main action */}
      <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-line bg-white p-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap gap-2">
          {checklist.map((c) => (
            <button
              key={c.id}
              onClick={() => setTab(c.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition",
                c.done ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-line bg-paper text-ink-2 hover:bg-paper-2",
              )}
            >
              {c.state === "running" ? (
                <Loader2 className="size-4 animate-spin text-brand" />
              ) : c.done ? (
                <Check className="size-4" />
              ) : (
                <span className="size-3.5 rounded-full border-2 border-line" />
              )}
              {c.label}
            </button>
          ))}
          <button
            onClick={() => moveJob(job.id, job.status === "saved" ? "applied" : job.status)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition",
              job.status !== "saved" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-line bg-paper text-ink-2 hover:bg-paper-2",
            )}
            title="Mark as applied"
          >
            {job.status !== "saved" ? <Check className="size-4" /> : <Send className="size-3.5" />}
            {job.status !== "saved" ? "Applied" : "Mark applied"}
          </button>
        </div>
        <Button variant="brand" size="lg" loading={busy} disabled={!canPrepare} onClick={prepare} className="sm:w-auto">
          {!busy && (prepared ? <RefreshCw /> : <Sparkles />)} {prepared ? "Regenerate all" : "Prepare everything"}
        </Button>
      </div>

      {!base && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <AlertTriangle className="size-5 shrink-0 text-amber-600" />
          <div className="flex-1 text-sm text-amber-900">Add your CV first — the tailored CV, letter and messages are all built from it.</div>
          <div className="flex gap-2">
            <Link href={`/app/new?mode=upload&job=${job.id}`} className={buttonClass("primary", "sm")}>
              <Upload /> Upload CV
            </Link>
            <Link href={`/app/new?mode=ai&job=${job.id}`} className={buttonClass("outline", "sm")}>
              <Sparkles /> Create with AI
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <div className="mb-4 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1 scrollbar-thin">
            {(
              [
                ["cv", "CV", FileText],
                ["letter", "Cover letter", FileType2],
                ["messages", "Messages", MessageSquareText],
                ["job", "Job & fit", Gauge],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition",
                  tab === id ? "bg-ink text-white" : "text-muted hover:bg-paper-2 hover:text-ink",
                )}
              >
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>

          {tab === "cv" && (
            <CvTab
              job={job}
              base={base}
              appCv={appCv}
              tailored={tailored}
              resumes={resumes}
              running={steps.cv === "running"}
              onTailor={() => runStep("cv", () => tailorForJob(job.id), "CV tailored for this job")}
              onPrint={() => setPrintDoc("cv")}
              onBase={(id) => set({ resumeId: id })}
            />
          )}
          {tab === "letter" && (
            <LetterTab
              letter={letter}
              running={steps.letter === "running"}
              canRun={!!appCv}
              onGenerate={(o) => runStep("letter", () => letterForJob(job.id, o), "Cover letter ready")}
              onPrint={() => setPrintDoc("letter")}
              name={appCv?.basics.name || profile.name}
              resume={resumes.find((r) => r.id === letter?.resumeId) ?? appCv}
            />
          )}
          {tab === "messages" && (
            <MessagesTab
              job={job}
              running={steps.messages === "running"}
              canRun={!!appCv}
              onGenerate={(instr) => runStep("messages", () => messagesForJob(job.id, instr), "Messages ready")}
            />
          )}
          {tab === "job" && <JobTab job={job} base={appCv} />}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-2">
            <div className="flex items-center justify-between px-3 py-2">
              <div className="text-[13px] font-semibold">Your details</div>
              <Link href="/app/profile" className="text-[11px] font-medium text-muted hover:text-ink">
                Edit
              </Link>
            </div>
            {quickItems(profile).length ? (
              quickItems(profile).map((i) => <CopyRow key={i.key} label={i.label} value={i.value} href={i.href} />)
            ) : (
              <p className="px-3 pb-3 text-xs text-muted">
                Save your email, phone and links in{" "}
                <Link href="/app/profile" className="font-medium text-brand">
                  your profile
                </Link>{" "}
                to copy them here in one click.
              </p>
            )}
          </div>
          {appCv && <ShareCard resume={appCv} compact />}
          <div className="rounded-2xl border border-line bg-white p-3">
            <div className="mb-2 text-[13px] font-semibold">Notes</div>
            <Textarea rows={4} value={job.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Recruiter name, interview dates, salary range…" className="text-[13px]" />
          </div>
          <button
            onClick={() => {
              if (confirm("Delete this job? Its CV and letter stay in your documents.")) {
                deleteJob(job.id);
                router.push("/app/jobs");
              }
            }}
            className="inline-flex items-center gap-1.5 px-1 text-xs text-muted hover:text-rose-600"
          >
            <Trash2 className="size-3.5" /> Delete job
          </button>
        </aside>
      </div>

      {printDoc === "cv" && appCv && (
        <PrintPortal size={appCv.design.region === "us" ? "letter" : "A4"}>
          <ResumeDocument resume={appCv} style={{ minHeight: 0 }} />
        </PrintPortal>
      )}
      {printDoc === "letter" && letter && (
        <PrintPortal size={appCv?.design.region === "us" ? "letter" : "A4"}>
          <LetterDocument letter={letter} resume={resumes.find((r) => r.id === letter.resumeId) ?? appCv} />
        </PrintPortal>
      )}
    </main>
  );
}

/* --------------------------------- CV ---------------------------------- */

function CvTab({
  job,
  base,
  appCv,
  tailored,
  resumes,
  running,
  onTailor,
  onPrint,
  onBase,
}: {
  job: JobApplication;
  base: Resume | null;
  appCv: Resume | null;
  tailored: Resume | null;
  resumes: Resume[];
  running: boolean;
  onTailor: () => void;
  onPrint: () => void;
  onBase: (id: string) => void;
}) {
  if (!appCv) return <Empty icon={FileText} title="No CV yet" body="Add your CV and it will be tailored to this job automatically." />;
  const sources = resumes.filter((r) => r.id !== job.tailoredResumeId);
  return (
    <div className="space-y-4">
      <div className="grid gap-5 rounded-3xl border border-line bg-white p-5 sm:grid-cols-[auto_1fr]">
        <Link href={`/app/resume/${appCv.id}`} className="mx-auto block w-fit overflow-hidden rounded-lg ring-1 ring-line transition hover:shadow-lg">
          <ScaledResume resume={appCv} scale={0.3} />
        </Link>
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-2">
            {tailored ? <Badge tone="green">Tailored for this job</Badge> : <Badge tone="amber">Not tailored yet</Badge>}
            {job.fitScore !== null && <Badge tone="brand">Fit {job.fitScore}</Badge>}
          </div>
          <div className="mt-2 text-lg font-semibold">{appCv.title}</div>
          <Field label="Built from" className="mt-3 max-w-xs">
            <select value={base?.id ?? ""} onChange={(e) => onBase(e.target.value)} className="h-9 w-full rounded-xl border border-line bg-white px-3 text-sm">
              {sources.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </Field>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant={tailored ? "outline" : "brand"} loading={running} onClick={onTailor}>
              {!running && (tailored ? <RefreshCw /> : <Sparkles />)} {tailored ? "Re-tailor" : "Tailor for this job"}
            </Button>
            <PreviewButton
              resume={appCv}
              onApply={(template) => useStore.getState().updateDesign(appCv.id, { template })}
              className={buttonClass("outline", "md")}
            >
              <Eye /> Preview
            </PreviewButton>
            <Link href={`/app/resume/${appCv.id}`} className={buttonClass("outline", "md")}>
              <Pencil /> Edit
            </Link>
          </div>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <Button size="sm" variant="secondary" onClick={onPrint}>
              <Printer /> PDF
            </Button>
            <Button size="sm" variant="secondary" onClick={() => exportDocx(appCv)}>
              <FileType2 /> Word
            </Button>
            <CopyButton text={resumeToPlainText(contentOf(appCv))} label="CV text copied">
              Copy as text
            </CopyButton>
          </div>
        </div>
      </div>
      {job.unsupported.length > 0 && tailored && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-900">
            <AlertTriangle className="size-4" /> Truth-lock: the job asks for these, but your CV doesn&apos;t show them
          </div>
          <p className="mt-1 text-xs text-amber-900/80">We didn&apos;t add them. If they&apos;re true, add them to your profile&apos;s “extra facts” or the CV and re-tailor.</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {job.unsupported.map((u) => (
              <span key={u} className="rounded-full bg-white px-2 py-0.5 text-xs text-amber-900 ring-1 ring-amber-200">
                {u}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------- Letter -------------------------------- */

function LetterTab({
  letter,
  running,
  canRun,
  onGenerate,
  onPrint,
  name,
  resume,
}: {
  resume: Resume | null;
  letter: CoverLetter | null;
  running: boolean;
  canRun: boolean;
  onGenerate: (o: { tone?: CoverLetter["tone"]; length?: CoverLetter["length"] }) => void;
  onPrint: () => void;
  name: string;
}) {
  const updateLetter = useStore((s) => s.updateLetter);
  const [tone, setTone] = useState<CoverLetter["tone"]>(letter?.tone ?? "warm");
  const [length, setLength] = useState<CoverLetter["length"]>(letter?.length ?? "standard");
  const words = letter?.body.split(/\s+/).filter(Boolean).length ?? 0;

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <Segmented
        value={tone}
        onChange={setTone}
        options={[
          { value: "warm", label: "Warm" },
          { value: "confident", label: "Confident" },
          { value: "formal", label: "Formal" },
          { value: "concise", label: "Concise" },
        ]}
      />
      <Segmented
        value={length}
        onChange={setLength}
        options={[
          { value: "short", label: "Short" },
          { value: "standard", label: "Standard" },
        ]}
      />
    </div>
  );

  if (!letter?.body)
    return (
      <div className="rounded-3xl border border-line bg-white p-6">
        <div className="text-lg font-semibold">Cover letter</div>
        <p className="mt-1 text-sm text-muted">Written from your real CV stories and this job&apos;s needs, in your voice.</p>
        <div className="mt-4">{controls}</div>
        <Button className="mt-4" variant="brand" loading={running} disabled={!canRun} onClick={() => onGenerate({ tone, length })}>
          {!running && <Sparkles />} Write my cover letter
        </Button>
      </div>
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {controls}
        <Button size="sm" variant="outline" loading={running} onClick={() => onGenerate({ tone, length })}>
          {!running && <RefreshCw />} Rewrite
        </Button>
      </div>
      <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
        <Textarea
          value={letter.body}
          onChange={(e) => updateLetter(letter.id, { body: e.target.value })}
          rows={Math.min(26, Math.max(10, letter.body.split("\n").length + Math.ceil(letter.body.length / 95)))}
          className="border-0 bg-transparent p-0 text-[15px] leading-relaxed focus:ring-0"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2">
        <span className="text-xs font-medium text-muted">Design</span>
        <select
          value={letter.template ?? "match"}
          onChange={(e) => updateLetter(letter.id, { template: e.target.value as LetterTemplateId })}
          className="h-8 rounded-lg border border-line bg-white px-2 text-[13px]"
          aria-label="Letter design"
        >
          {resume && <option value="match">Match my CV</option>}
          {LETTER_TEMPLATE_META.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <LetterPreviewButton
          letter={letter}
          resume={resume}
          onApply={(template) => updateLetter(letter.id, { template })}
          className={buttonClass("ghost", "sm")}
        >
          <Eye /> Preview designs
        </LetterPreviewButton>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton text={letter.body} label="Letter copied">
          Copy text
        </CopyButton>
        <Button size="sm" variant="secondary" onClick={onPrint}>
          <Printer /> PDF
        </Button>
        <Button size="sm" variant="secondary" onClick={() => exportLetterDocx(letter, name || "Cover letter")}>
          <FileType2 /> Word
        </Button>
        <Link href={`/app/letter/${letter.id}`} className={buttonClass("ghost", "sm")}>
          <Pencil /> Full editor & AI chat
        </Link>
        <span className="ml-auto text-xs text-muted">{words} words</span>
      </div>
    </div>
  );
}

/* ------------------------------ Messages ------------------------------- */

function MessagesTab({ job, running, canRun, onGenerate }: { job: JobApplication; running: boolean; canRun: boolean; onGenerate: (instruction: string) => void }) {
  const updateJob = useStore((s) => s.updateJob);
  const [instruction, setInstruction] = useState("");
  const set = (p: Partial<JobApplication>) => updateJob(job.id, p);
  const has = Object.keys(job.messages).length > 0;
  const searchQ = job.contactName || `${job.company} ${job.role ? "hiring manager" : "recruiter"}`;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-semibold">Who are you writing to?</div>
            <p className="text-xs text-muted">Optional — a name makes every message warmer. You send them yourself.</p>
          </div>
          <a
            href={`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(searchQ.trim())}`}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("outline", "sm")}
          >
            <Search /> Find them on LinkedIn
          </a>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Input value={job.contactName} onChange={(e) => set({ contactName: e.target.value })} placeholder="Name (e.g. Priya Patel)" />
          <Input value={job.contactRole} onChange={(e) => set({ contactRole: e.target.value })} placeholder="Their role (e.g. Eng Manager)" />
          <Input value={job.contactEmail} onChange={(e) => set({ contactEmail: e.target.value })} placeholder="Email (optional)" type="email" />
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Any instruction? e.g. “more casual”, “mention I'm relocating to Berlin”" />
          <Button variant={has ? "outline" : "brand"} loading={running} disabled={!canRun} onClick={() => onGenerate(instruction)} className="shrink-0">
            {!running && (has ? <RefreshCw /> : <Sparkles />)} {has ? "Rewrite all" : "Write my messages"}
          </Button>
        </div>
      </div>

      {has ? (
        MESSAGES.map((m) => <MessageCard key={m.kind} job={job} def={m} />)
      ) : (
        <Empty icon={MessageSquareText} title="No messages yet" body="Get an email, LinkedIn note, LinkedIn message, follow-up and thank-you note — each linked to one real result from your CV." />
      )}
    </div>
  );
}

function MessageCard({ job, def }: { job: JobApplication; def: (typeof MESSAGES)[number] }) {
  const updateJob = useStore((s) => s.updateJob);
  const msg = job.messages[def.kind];
  if (!msg) return null;
  const update = (p: Partial<typeof msg>) => updateJob(job.id, { messages: { ...job.messages, [def.kind]: { ...msg, ...p } } });
  const over = def.limit && msg.body.length > def.limit;
  const full = msg.subject ? `Subject: ${msg.subject}\n\n${msg.body}` : msg.body;
  const mailto = `mailto:${encodeURIComponent(job.contactEmail)}?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.body)}`;

  return (
    <div className="rounded-3xl border border-line bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className={cn("grid size-8 place-items-center rounded-lg", def.channel === "linkedin" ? "bg-[#0a66c2]/10 text-[#0a66c2]" : "bg-brand/10 text-brand")}>
          {def.channel === "linkedin" ? <LinkedinIcon className="size-4" /> : <Mail className="size-4" />}
        </span>
        <div>
          <div className="text-[14px] font-semibold">{def.label}</div>
          <div className="text-[11px] text-muted">{def.hint}</div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className={cn("text-[11px] tabular-nums", over ? "font-semibold text-rose-600" : "text-muted")}>
            {msg.body.length}
            {def.limit ? `/${def.limit}` : ""} chars
          </span>
          <CopyButton text={def.channel === "email" ? full : msg.body} label="Message copied">
            Copy
          </CopyButton>
          {def.channel === "email" && (
            <a href={mailto} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-paper-2 px-2.5 text-xs font-medium text-ink-2 hover:bg-brand/10 hover:text-brand">
              <Send className="size-3.5" /> Open in email
            </a>
          )}
        </div>
      </div>
      {def.channel === "email" && (
        <div className="mb-2 flex items-center gap-2">
          <span className="text-xs text-muted">Subject</span>
          <input value={msg.subject} onChange={(e) => update({ subject: e.target.value })} className="h-8 flex-1 rounded-lg border border-line bg-paper px-2 text-[13px] outline-none focus:border-brand/50" />
          <button onClick={() => copyText(msg.subject, "Subject copied")} className="text-[11px] font-medium text-muted hover:text-brand">
            copy
          </button>
        </div>
      )}
      <Textarea value={msg.body} onChange={(e) => update({ body: e.target.value })} rows={Math.min(16, Math.max(3, msg.body.split("\n").length + Math.ceil(msg.body.length / 90)))} className="bg-paper text-[13.5px]" />
    </div>
  );
}

/* --------------------------------- Job --------------------------------- */

function JobTab({ job, base }: { job: JobApplication; base: Resume | null }) {
  const updateJob = useStore((s) => s.updateJob);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<JobApplication>) => updateJob(job.id, p);
  const fit = job.fit;
  const words = useMemo(() => job.description.split(/\s+/).filter(Boolean).length, [job.description]);

  async function checkFit() {
    if (!base) return toast.error("Add a CV first.");
    setBusy(true);
    try {
      const { data } = await api.match({ resume: contentOf(base), jobDescription: job.description });
      set({ fit: data, fitScore: data.score });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't check fit");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {fit && (
        <div className="rounded-3xl border border-line bg-white p-5">
          <div className="flex items-center gap-4">
            <ScoreRing score={fit.score} size={72} label="fit" />
            <div>
              <Badge tone={fit.verdict === "strong" ? "green" : fit.verdict === "good" ? "brand" : fit.verdict === "stretch" ? "amber" : "rose"}>
                {fit.verdict === "long-shot" ? "Long shot" : fit.verdict[0].toUpperCase() + fit.verdict.slice(1)}
              </Badge>
              <p className="mt-1.5 text-sm text-ink-2">{fit.summary}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
          </div>
          {fit.suggestions.length > 0 && (
            <ul className="mt-4 space-y-1.5 text-sm text-ink-2">
              {fit.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-brand">→</span> {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="rounded-3xl border border-line bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="font-semibold">Job description</div>
          <Button size="sm" variant="outline" loading={busy} disabled={job.description.trim().length < 40} onClick={checkFit}>
            {!busy && <Gauge />} Check fit only
          </Button>
        </div>
        <Textarea rows={14} value={job.description} onChange={(e) => set({ description: e.target.value })} placeholder="Paste the job description…" className="bg-paper text-[13.5px]" />
        <div className="mt-1 text-right text-[11px] text-muted">{words} words</div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Job link">
            <Input value={job.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" />
          </Field>
          <Field label="Location">
            <Input value={job.location} onChange={(e) => set({ location: e.target.value })} placeholder="Remote, London…" />
          </Field>
        </div>
      </div>
    </div>
  );
}

function Empty({ icon: Icon, title, body }: { icon: typeof FileText; title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center">
      <Icon className="mx-auto size-7 text-muted" />
      <div className="mt-3 font-semibold">{title}</div>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{body}</p>
    </div>
  );
}
