"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CheckCheck, Copy, Eye, MessageSquare, PanelRightClose, PanelRightOpen, PencilLine, RefreshCw, Sparkles, Undo2 } from "lucide-react";
import type { CoverLetter, Resume } from "@/lib/types";
import { useStore } from "@/lib/store";
import { api } from "@/lib/client/api";
import { contentOf, ACCENTS } from "@/lib/sample";
import { humanCheck } from "@/lib/analysis";
import { exportLetterDocx, exportLetterTxt, exportPdf } from "@/lib/client/export";
import { LogoMark } from "@/components/Logo";
import { ProviderBadge } from "@/components/app/ProviderBadge";
import { Button, Field, Input, ScoreRing, Segmented, Textarea } from "@/components/ui";
import { ChatPanel } from "./ChatPanel";
import { PreviewPane } from "./PreviewPane";
import { PrintPortal } from "./PrintPortal";
import { ExportMenu } from "./ExportMenu";
import { PAGE } from "@/components/resume/ResumeDocument";
import { cn } from "@/lib/utils";

function LetterDocument({ letter, resume, editable, onBody }: { letter: CoverLetter; resume: Resume | null; editable?: boolean; onBody?: (b: string) => void }) {
  const b = resume?.basics;
  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (ta.current) {
      ta.current.style.height = "auto";
      ta.current.style.height = `${ta.current.scrollHeight}px`;
    }
  }, [letter.body]);
  const date = useMemo(() => new Date(letter.updatedAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }), [letter.updatedAt]);
  return (
    <div className="cv-page font-cv-sans bg-white text-[#1d1d24]" style={{ width: PAGE.a4.w, minHeight: PAGE.a4.h, fontSize: 14, lineHeight: 1.65 }}>
      <div className="h-2" style={{ background: letter.accent }} />
      <div className="px-[64px] py-[52px]">
        <header className="mb-10 flex items-end justify-between gap-6 border-b border-black/10 pb-6">
          <div>
            <div className="text-[28px] font-bold leading-none tracking-tight">{b?.name || "Your Name"}</div>
            {b?.headline && <div className="mt-1.5 font-medium" style={{ color: letter.accent }}>{b.headline}</div>}
          </div>
          <div className="text-right text-[12px] leading-snug opacity-70">
            {[b?.email, b?.phone, b?.location, b?.linkedin].filter(Boolean).map((x, i) => (
              <div key={i}>{x}</div>
            ))}
          </div>
        </header>
        <div className="mb-8 text-[13px] opacity-75">
          <div>{date}</div>
          {(letter.hiringManager || letter.company) && (
            <div className="mt-3">
              {letter.hiringManager && <div className="font-medium text-[#1d1d24] opacity-100">{letter.hiringManager}</div>}
              {letter.company && <div>{letter.company}</div>}
            </div>
          )}
          {letter.role && <div className="mt-3 font-semibold text-[#1d1d24]">Re: {letter.role}</div>}
        </div>
        {editable ? (
          <textarea
            ref={ta}
            value={letter.body}
            onChange={(e) => onBody?.(e.target.value)}
            placeholder="Your letter will appear here. Click Generate, or start typing…"
            className="w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-black/30"
            spellCheck
          />
        ) : (
          <div className="whitespace-pre-wrap">{letter.body}</div>
        )}
      </div>
    </div>
  );
}

export function LetterEditor({ letter }: { letter: CoverLetter }) {
  const params = useSearchParams();
  const { updateLetter, resumes, voiceSample } = useStore();
  const resume = resumes.find((r) => r.id === letter.resumeId) ?? null;
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");
  const [chatOpen, setChatOpen] = useState(true);
  const [pane, setPane] = useState<"edit" | "preview" | "ai">("preview");
  const [past, setPast] = useState<string[]>([]);

  const set = (patch: Partial<CoverLetter>) => updateLetter(letter.id, patch);
  const human = useMemo(() => humanCheck(letter.body.split(/\n\s*\n/).map((t, i) => ({ where: `Paragraph ${i + 1}`, text: t }))), [letter.body]);
  const words = letter.body.split(/\s+/).filter(Boolean).length;

  const remember = () => {
    const body = useStore.getState().letters.find((l) => l.id === letter.id)?.body ?? "";
    setPast((p) => [...p.slice(-19), body]);
  };
  const undo = () => {
    const prev = past[past.length - 1];
    if (prev === undefined) return;
    setPast((p) => p.slice(0, -1));
    set({ body: prev });
  };

  async function generate() {
    if (!resume) return toast.error("Choose a CV to base the letter on first.");
    setBusy(true);
    try {
      const { data } = await api.coverLetter({
        resume: contentOf(resume),
        company: letter.company,
        role: letter.role,
        hiringManager: letter.hiringManager,
        jobDescription: letter.jobDescription,
        companyNotes: notes,
        tone: letter.tone,
        length: letter.length,
        voiceSample,
      });
      if (letter.body) remember();
      set({ body: data.body });
      toast.success("Letter written", { description: data.hooks.length ? `Built around ${data.hooks.length} real stor${data.hooks.length === 1 ? "y" : "ies"} from your CV.` : undefined });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't generate");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (params.get("generate") !== "1" || letter.body || !resume) return;
    // Deferred so React strict-mode's double effect only fires one request.
    const t = setTimeout(() => void generate(), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function chatSend(message: string, history: { role: "user" | "assistant"; content: string }[]) {
    const current = useStore.getState().letters.find((l) => l.id === letter.id) ?? letter;
    const { data } = await api.chatLetter({
      message,
      history,
      body: current.body,
      resume: resume ? contentOf(resume) : null,
      company: current.company,
      role: current.role,
      jobDescription: current.jobDescription,
    });
    if (data.updatedBody) {
      remember();
      set({ body: data.updatedBody });
    }
    return data;
  }

  const name = resume?.basics.name || "Cover letter";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-white px-3 sm:px-4">
        <Link href="/app" className="grid size-9 place-items-center rounded-xl hover:bg-paper-2" aria-label="Back">
          <ArrowLeft className="size-4" />
        </Link>
        <LogoMark className="hidden size-6 sm:block" />
        <input
          value={letter.title}
          onChange={(e) => set({ title: e.target.value })}
          className="h-9 min-w-0 max-w-[280px] flex-1 rounded-lg bg-transparent px-2 text-[15px] font-semibold outline-none hover:bg-paper-2 focus:bg-paper-2"
          aria-label="Letter title"
        />
        <span className="hidden items-center gap-1 text-xs text-muted md:flex">
          <CheckCheck className="size-3.5 text-emerald-600" /> Saved
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <ProviderBadge />
          <button onClick={undo} disabled={!past.length} className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-ink-2 hover:bg-paper-2 disabled:opacity-30 sm:flex">
            <Undo2 className="size-4" /> Undo
          </button>
          <ExportMenu
            items={[
              { label: "PDF", hint: "Print-quality letter.", icon: "pdf", run: () => exportPdf(letter.title) },
              { label: "Word (.docx)", hint: "Editable document.", icon: "docx", run: () => exportLetterDocx(letter, name) },
              { label: "Plain text", hint: "For email or forms.", icon: "txt", run: () => exportLetterTxt(letter) },
            ]}
          />
          <button onClick={() => setChatOpen((v) => !v)} className="hidden size-9 place-items-center rounded-xl text-ink-2 hover:bg-paper-2 lg:grid">
            {chatOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className={cn("min-h-0 w-full flex-col border-r border-line bg-paper lg:flex lg:w-[360px] lg:shrink-0 xl:w-[400px]", pane === "edit" ? "flex" : "hidden")}>
          <div className="scrollbar-thin min-h-0 flex-1 space-y-4 overflow-y-auto p-4 pb-24 lg:pb-6">
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
              <ScoreRing score={letter.body ? human.score : 0} size={48} stroke={5} />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold">Sounds human</div>
                <div className="text-[11px] text-muted">
                  {words} words · {human.flags.length ? `${human.flags.length} AI-isms: ${human.flags.slice(0, 2).map((f) => `“${f.phrase}”`).join(", ")}` : "no clichés"}
                </div>
              </div>
            </div>
            <Field label="Based on CV">
              <select
                value={letter.resumeId ?? ""}
                onChange={(e) => set({ resumeId: e.target.value || null })}
                className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm"
              >
                <option value="">— Choose a CV —</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Company">
                <Input value={letter.company} onChange={(e) => set({ company: e.target.value })} />
              </Field>
              <Field label="Role">
                <Input value={letter.role} onChange={(e) => set({ role: e.target.value })} />
              </Field>
            </div>
            <Field label="Hiring manager">
              <Input value={letter.hiringManager} onChange={(e) => set({ hiringManager: e.target.value })} placeholder="Optional" />
            </Field>
            <Field label="Job description">
              <Textarea rows={6} value={letter.jobDescription} onChange={(e) => set({ jobDescription: e.target.value })} placeholder="Paste the job post…" />
            </Field>
            <Field label="What you know about the company (optional)">
              <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Recent launch, mission, why you like them, a person you spoke to…" />
            </Field>
            <div>
              <div className="mb-1.5 text-xs font-medium text-muted">Tone</div>
              <Segmented
                value={letter.tone}
                onChange={(tone) => set({ tone })}
                options={[
                  { value: "warm", label: "Warm" },
                  { value: "confident", label: "Confident" },
                  { value: "formal", label: "Formal" },
                  { value: "concise", label: "Concise" },
                ]}
              />
            </div>
            <div>
              <div className="mb-1.5 text-xs font-medium text-muted">Length</div>
              <Segmented
                value={letter.length}
                onChange={(length) => set({ length })}
                options={[
                  { value: "short", label: "Short (~150 words)" },
                  { value: "standard", label: "Standard" },
                ]}
              />
            </div>
            <div>
              <div className="mb-1.5 text-xs font-medium text-muted">Accent</div>
              <div className="flex flex-wrap gap-2">
                {ACCENTS.map((c) => (
                  <button key={c} onClick={() => set({ accent: c })} className={cn("size-7 rounded-full ring-offset-2", letter.accent === c && "ring-2 ring-ink")} style={{ background: c }} aria-label={c} />
                ))}
              </div>
            </div>
            <Button variant="brand" size="lg" className="w-full" loading={busy} onClick={generate}>
              {letter.body ? <RefreshCw /> : <Sparkles />} {letter.body ? "Regenerate letter" : "Generate letter"}
            </Button>
            {letter.body && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  navigator.clipboard.writeText(letter.body);
                  toast.success("Copied to clipboard");
                }}
              >
                <Copy /> Copy text
              </Button>
            )}
          </div>
        </aside>

        <section className={cn("relative min-h-0 min-w-0 flex-1 lg:block", pane === "preview" ? "block" : "hidden")}>
          {busy && (
            <div className="absolute inset-x-0 top-0 z-10 h-1 overflow-hidden">
              <div className="shimmer h-full w-full" />
            </div>
          )}
          <PreviewPane pageWidth={PAGE.a4.w} pageHeight={PAGE.a4.h}>
            <LetterDocument letter={letter} resume={resume} editable onBody={(body) => set({ body })} />
          </PreviewPane>
        </section>

        <aside className={cn("min-h-0 w-full border-l border-line lg:w-[340px] lg:shrink-0 xl:w-[380px]", pane === "ai" ? "block" : "hidden", chatOpen ? "lg:block" : "lg:hidden")}>
          <ChatPanel
            docId={letter.id}
            title="AI letter editor"
            intro="Ask me to change the tone, shorten it, open stronger, mention something specific about the company, or turn it into a short email."
            starters={["Make the opening stronger", "Cut it to 150 words", "Make it warmer", "Turn it into a short email"]}
            onSend={chatSend}
            onUndo={undo}
            canUndo={past.length > 0}
            onClose={() => setChatOpen(false)}
          />
        </aside>
      </div>

      <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-white lg:hidden">
        {(
          [
            ["edit", "Settings", PencilLine],
            ["preview", "Letter", Eye],
            ["ai", "AI chat", MessageSquare],
          ] as const
        ).map(([id, label, Icon]) => (
          <button key={id} onClick={() => setPane(id)} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium", pane === id ? "text-brand" : "text-muted")}>
            <Icon className="size-5" />
            {label}
          </button>
        ))}
      </nav>

      <PrintPortal size="A4">
        <LetterDocument letter={letter} resume={resume} />
      </PrintPortal>
    </div>
  );
}
