"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardPaste,
  FileText,
  FileUp,
  Loader2,
  PenSquare,
  Sparkles,
  Upload,
} from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { Button, Field, Input, Segmented, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import { api } from "@/lib/client/api";
import { extractText } from "@/lib/client/extract";
import { emptyContent } from "@/lib/sample";
import type { RegionId, TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";

type Mode = "upload" | "paste" | "ai" | "scratch";

export default function NewPage() {
  return (
    <AppPage title="New">
      <Suspense>
        <NewInner />
      </Suspense>
    </AppPage>
  );
}

const MODES: { id: Mode; icon: typeof Upload; title: string; body: string }[] = [
  { id: "upload", icon: Upload, title: "Upload a CV", body: "PDF, DOCX or TXT. We extract and structure everything." },
  { id: "paste", icon: ClipboardPaste, title: "Paste text / LinkedIn", body: "Paste your LinkedIn profile or any CV text." },
  { id: "ai", icon: Sparkles, title: "Create with AI", body: "Describe yourself in a few sentences. Get a full draft." },
  { id: "scratch", icon: PenSquare, title: "Start from scratch", body: "Blank CV with guided sections and live preview." },
];

const STEPS = ["Reading your material", "Finding roles, dates and skills", "Structuring sections", "Polishing the layout"];

function NewInner() {
  const router = useRouter();
  const params = useSearchParams();
  const createResume = useStore((s) => s.createResume);
  const createLetter = useStore((s) => s.createLetter);
  const resumes = useStore((s) => s.resumes);

  const doc = params.get("doc") === "letter" ? "letter" : "cv";
  const template = (params.get("template") as TemplateId) || undefined;
  const returnJob = params.get("job");
  const [mode, setMode] = useState<Mode | null>((params.get("mode") as Mode) || null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);

  const startBusy = useCallback((b: boolean) => {
    setStep(0);
    setBusy(b);
  }, []);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1600);
    return () => clearInterval(t);
  }, [busy]);

  const finish = useCallback(
    (content: Parameters<typeof createResume>[0], title?: string, region?: RegionId) => {
      let id: string;
      try {
        id = createResume(content, title, { ...(template ? { template } : {}), ...(region ? { region } : {}) });
      } catch {
        startBusy(false);
        return; // free limit reached — the upgrade dialog is already open
      }
      if (returnJob) {
        useStore.getState().updateJob(returnJob, { resumeId: id });
        toast.success("CV ready — back to your application");
        router.push(`/app/jobs/${returnJob}`);
        return;
      }
      toast.success("Your CV is ready", { description: "Chat with the AI on the right to change anything." });
      router.push(`/app/resume/${id}`);
    },
    [createResume, router, template, returnJob, startBusy],
  );

  if (doc === "letter") return <LetterStart resumes={resumes} onCreate={(p) => router.push(`/app/letter/${createLetter(p)}?generate=1`)} />;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <AnimatePresence mode="wait">
        {busy ? (
          <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-md py-20 text-center">
            <div className="relative mx-auto mb-8 grid size-20 place-items-center">
              <div className="absolute inset-0 animate-ping rounded-full bg-brand/20" />
              <div className="relative grid size-20 place-items-center rounded-full bg-brand text-white shadow-xl">
                <Sparkles className="size-8" />
              </div>
            </div>
            <h2 className="font-display text-4xl">Building your CV…</h2>
            <ul className="mx-auto mt-8 w-fit space-y-3 text-left">
              {STEPS.map((s, i) => (
                <li key={s} className={cn("flex items-center gap-3 text-sm transition", i <= step ? "text-ink" : "text-muted/50")}>
                  {i < step ? <Check className="size-4 text-emerald-600" /> : i === step ? <Loader2 className="size-4 animate-spin text-brand" /> : <span className="size-4 rounded-full border border-line" />}
                  {s}
                </li>
              ))}
            </ul>
          </motion.div>
        ) : !mode ? (
          <motion.div key="pick" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="mb-10 text-center">
              <h1 className="font-display text-5xl tracking-tight sm:text-6xl">How do you want to start?</h1>
              <p className="mt-3 text-muted">Pick anything — AI does the heavy lifting from there.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    if (!useStore.getState().canCreateCv()) return;
                    if (m.id === "scratch") finish(emptyContent(), "Untitled CV");
                    else setMode(m.id);
                  }}
                  className="group flex items-start gap-4 rounded-3xl border border-line bg-white p-6 text-left transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-xl"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-paper-2 text-ink transition group-hover:bg-brand group-hover:text-white">
                    <m.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold">{m.title}</span>
                    <span className="block text-sm text-muted">{m.body}</span>
                  </span>
                  <ArrowRight className="ml-auto mt-1 size-5 text-muted opacity-0 transition group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key={mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <button onClick={() => setMode(null)} className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
              <ArrowLeft className="size-4" /> All options
            </button>
            {mode === "upload" && <UploadStep onBusy={startBusy} onDone={finish} />}
            {mode === "paste" && <PasteStep onBusy={startBusy} onDone={finish} />}
            {mode === "ai" && <AiStep onBusy={startBusy} onDone={finish} />}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

type StepProps = {
  onBusy: (b: boolean) => void;
  onDone: (c: ReturnType<typeof emptyContent>, title?: string, region?: RegionId) => void;
};

function UploadStep({ onBusy, onDone }: StepProps) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  async function handle(file: File) {
    if (!useStore.getState().canCreateCv()) return;
    onBusy(true);
    try {
      const { text, source, pdfBase64 } = await extractText(file);
      if (text.trim().length < 40 && !pdfBase64) throw new Error("We couldn't read text from that file. Try pasting the text instead.");
      const { data } = await api.parse({ text, source, pdfBase64 });
      onDone(data, file.name.replace(/\.[^.]+$/, ""));
    } catch (e) {
      onBusy(false);
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
  }

  return (
    <div>
      <h1 className="font-display text-5xl tracking-tight">Upload your CV</h1>
      <p className="mt-2 text-muted">Text is extracted in your browser, then AI turns it into clean, editable sections.</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files[0];
          if (f) handle(f);
        }}
        onClick={() => input.current?.click()}
        className={cn(
          "mt-8 grid cursor-pointer place-items-center rounded-3xl border-2 border-dashed bg-white px-6 py-20 text-center transition",
          drag ? "border-brand bg-brand/5" : "border-line hover:border-brand/50",
        )}
      >
        <div>
          <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand/10 text-brand">
            <FileUp className="size-7" />
          </div>
          <div className="mt-5 text-lg font-semibold">Drop your CV here, or click to browse</div>
          <div className="mt-1 text-sm text-muted">PDF, DOCX or TXT · up to 10 MB</div>
        </div>
        <input
          ref={input}
          type="file"
          accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handle(f);
          }}
        />
      </div>
      <p className="mt-4 text-center text-xs text-muted">Tip: LinkedIn → your profile → More → “Save to PDF” gives a clean export you can upload here.</p>
    </div>
  );
}

function PasteStep({ onBusy, onDone }: StepProps) {
  const [text, setText] = useState("");
  const [source, setSource] = useState<"text" | "linkedin">("text");
  async function go() {
    if (!useStore.getState().canCreateCv()) return;
    onBusy(true);
    try {
      const { data } = await api.parse({ text, source });
      onDone(data);
    } catch (e) {
      onBusy(false);
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    }
  }
  return (
    <div>
      <h1 className="font-display text-5xl tracking-tight">Paste your details</h1>
      <p className="mt-2 text-muted">Old CV text, a LinkedIn profile, even rough notes — AI will sort it out.</p>
      <Segmented
        className="mt-6"
        value={source}
        onChange={setSource}
        options={[
          { value: "text", label: "CV text" },
          { value: "linkedin", label: "LinkedIn profile" },
        ]}
      />
      <Textarea
        className="mt-4 min-h-[320px] font-mono text-[13px]"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={source === "linkedin" ? "Open your LinkedIn profile, select all (Ctrl/Cmd + A), copy and paste here…" : "Paste the full text of your CV…"}
      />
      <div className="mt-4 flex justify-end">
        <Button size="lg" variant="brand" disabled={text.trim().length < 60} onClick={go}>
          <Sparkles /> Build my CV
        </Button>
      </div>
    </div>
  );
}

const LEVELS = ["Student / graduate", "Junior", "Mid-level", "Senior", "Lead / manager", "Executive"];

function AiStep({ onBusy, onDone }: StepProps) {
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("Mid-level");
  const [region, setRegion] = useState<RegionId>("us");
  const [prompt, setPrompt] = useState("");
  async function go() {
    if (!useStore.getState().canCreateCv()) return;
    onBusy(true);
    try {
      const { data } = await api.generate({ prompt, role, level, region });
      onDone(data, role ? `${role} CV` : undefined, region);
    } catch (e) {
      onBusy(false);
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    }
  }
  return (
    <div>
      <h1 className="font-display text-5xl tracking-tight">Tell us about you</h1>
      <p className="mt-2 text-muted">A few honest sentences is enough. The AI only uses what you write — it won&apos;t invent achievements.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Field label="Target role">
          <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Product Designer" />
        </Field>
        <Field label="Seniority">
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </Field>
        <Field label="Format">
          <select value={region} onChange={(e) => setRegion(e.target.value as RegionId)} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
            <option value="us">US resume</option>
            <option value="uk">UK CV</option>
            <option value="eu">Europass-style</option>
            <option value="gulf">Gulf / Middle East</option>
          </select>
        </Field>
      </div>
      <Field label="About you" className="mt-4">
        <Textarea
          rows={9}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            "I'm Sara Ahmed, a product designer with 5 years of experience. Currently at Careem designing the rider app; redesigned the checkout which cut drop-offs by 18%. Before that 2 years at an agency in Dubai doing e-commerce sites. BA in Visual Communication from AUS. Tools: Figma, Framer, Maze. Fluent in English and Arabic."
          }
        />
      </Field>
      <div className="mt-2 flex flex-wrap gap-2">
        {["Where you work(ed) and when", "1–2 results with numbers", "Education", "Tools & skills", "Languages"].map((t) => (
          <span key={t} className="rounded-full bg-paper-2 px-2.5 py-1 text-xs text-muted">
            + {t}
          </span>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <Button size="lg" variant="brand" disabled={prompt.trim().length < 40} onClick={go}>
          <Sparkles /> Generate my CV
        </Button>
      </div>
    </div>
  );
}

function LetterStart({
  resumes,
  onCreate,
}: {
  resumes: ReturnType<typeof useStore.getState>["resumes"];
  onCreate: (p: { resumeId: string | null; company: string; role: string; jobDescription: string; hiringManager: string; title: string }) => void;
}) {
  const router = useRouter();
  const [resumeId, setResumeId] = useState<string | null>(resumes[0]?.id ?? null);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [manager, setManager] = useState("");
  const [jd, setJd] = useState("");
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-5xl tracking-tight">New cover letter</h1>
      <p className="mt-2 text-muted">Pick the CV to draw from and paste the job. The AI writes a letter linked to your real experience.</p>
      {resumes.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-line bg-white p-6">
          <div className="flex items-center gap-3">
            <FileText className="size-5 text-brand" />
            <div className="font-medium">You need a CV first</div>
          </div>
          <p className="mt-1 text-sm text-muted">The letter is built from your CV so every claim is true. It takes about a minute.</p>
          <Button className="mt-4" onClick={() => router.push("/app/new")}>
            Create my CV first <ArrowRight />
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          <Field label="Based on CV">
            <select value={resumeId ?? ""} onChange={(e) => setResumeId(e.target.value)} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Company">
              <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Stripe" />
            </Field>
            <Field label="Role">
              <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Staff Engineer" />
            </Field>
            <Field label="Hiring manager (optional)">
              <Input value={manager} onChange={(e) => setManager(e.target.value)} placeholder="Priya Patel" />
            </Field>
          </div>
          <Field label="Job description">
            <Textarea rows={10} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job post…" />
          </Field>
          <div className="flex justify-end">
            <Button
              size="lg"
              variant="brand"
              disabled={!company && !role && jd.length < 40}
              onClick={() =>
                onCreate({ resumeId, company, role, jobDescription: jd, hiringManager: manager, title: `Cover letter — ${company || role || "New"}` })
              }
            >
              <Sparkles /> Write my letter
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
