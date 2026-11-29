"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Eye,
  LayoutTemplate,
  ListChecks,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  PencilLine,
  Sparkles,
  Target,
  Undo2,
} from "lucide-react";
import type { Resume, ResumeContent, ResumeDesign } from "@/lib/types";
import { useStore } from "@/lib/store";
import { api } from "@/lib/client/api";
import { contentOf } from "@/lib/sample";
import { exportDocx, exportJson, exportPdf, exportTxt } from "@/lib/client/export";
import { ResumeDocument, pageFor } from "@/components/resume/ResumeDocument";
import { LogoMark } from "@/components/Logo";
import { ProviderBadge } from "@/components/app/ProviderBadge";
import { QuickInfo } from "@/components/app/QuickInfo";
import { SyncBadge } from "@/components/app/Account";
import { UpgradeButton } from "@/components/app/Upgrade";
import { ShareMenu } from "@/components/app/ShareMenu";
import { ChatPanel } from "./ChatPanel";
import { ContentPanel } from "./ContentPanel";
import { DesignPanel } from "./DesignPanel";
import { TailorPanel } from "./TailorPanel";
import { ChecksPanel } from "./ChecksPanel";
import { PreviewPane } from "./PreviewPane";
import { PrintPortal } from "./PrintPortal";
import { ExportMenu } from "./ExportMenu";
import { cn } from "@/lib/utils";
import { PreviewButton } from "@/components/resume/PreviewModal";
import type { TemplateId } from "@/lib/types";

type Tab = "content" | "design" | "tailor" | "checks";
type MobilePane = "edit" | "preview" | "ai";

const TABS: { id: Tab; label: string; icon: typeof PencilLine }[] = [
  { id: "content", label: "Content", icon: PencilLine },
  { id: "design", label: "Design", icon: LayoutTemplate },
  { id: "tailor", label: "Tailor", icon: Target },
  { id: "checks", label: "Checks", icon: ListChecks },
];

type Snapshot = { content: ResumeContent; design: ResumeDesign };

export function ResumeEditor({ resume }: { resume: Resume }) {
  const { updateResume, setResumeContent, updateDesign } = useStore();
  const [tab, setTab] = useState<Tab>("content");
  const [chatOpen, setChatOpen] = useState(true);
  const [pane, setPane] = useState<MobilePane>("preview");
  const [queued, setQueued] = useState<{ id: number; text: string } | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);

  const snapshot = useCallback(() => {
    const r = useStore.getState().resumes.find((x) => x.id === resume.id);
    if (!r) return;
    const snap = { content: structuredClone(contentOf(r)), design: { ...r.design } };
    setHistory((h) => [...h.slice(-19), snap]);
  }, [resume.id]);

  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setResumeContent(resume.id, last.content);
    updateDesign(resume.id, last.design);
    toast("Reverted the last AI change");
  }, [history, resume.id, setResumeContent, updateDesign]);

  const update = (patch: Partial<Resume>) => updateResume(resume.id, patch);

  const applyContent = (c: ResumeContent) => {
    snapshot();
    setResumeContent(resume.id, c);
  };

  async function chatSend(message: string, hist: { role: "user" | "assistant"; content: string }[]) {
    const current = useStore.getState().resumes.find((x) => x.id === resume.id) ?? resume;
    const { data } = await api.chatResume({
      message,
      history: hist,
      resume: contentOf(current),
      design: current.design,
      jobDescription: current.targetJob?.description || undefined,
    });
    const designPatch: Partial<ResumeDesign> = {};
    if (data.design.template) designPatch.template = data.design.template;
    if (data.design.accent && /^#[0-9a-f]{3,8}$/i.test(data.design.accent)) designPatch.accent = data.design.accent;
    if (data.design.font) designPatch.font = data.design.font;
    if (data.design.density) designPatch.density = data.design.density;
    if (data.updatedResume || Object.keys(designPatch).length) snapshot();
    if (data.updatedResume) setResumeContent(resume.id, data.updatedResume);
    if (Object.keys(designPatch).length) updateDesign(resume.id, designPatch);
    return data;
  }

  const applyTemplate = (template: TemplateId) => {
    snapshot();
    updateDesign(resume.id, { template });
    toast.success("Template applied", { description: "Use Undo to switch back." });
  };

  const askAI = (text: string) => {
    setChatOpen(true);
    setPane("ai");
    setQueued({ id: Date.now(), text });
  };

  const page = pageFor(resume.design.region);
  const exports = [
    { label: "PDF", hint: "Best for applying. Real, selectable text.", icon: "pdf" as const, run: () => exportPdf(resume.title) },
    { label: "Word (.docx)", hint: "Editable in Word / Google Docs.", icon: "docx" as const, run: () => exportDocx(resume) },
    { label: "Plain text (.txt)", hint: "For pasting into application forms.", icon: "txt" as const, run: () => exportTxt(resume) },
    { label: "JSON backup", hint: "Your data, portable.", icon: "json" as const, run: () => exportJson(resume) },
  ];

  const chat = (
    <ChatPanel
      docId={resume.id}
      intro="I can rewrite sections, tailor the CV to a role, fix the tone, add or remove things, and change the template, colours or font. I'll only use facts you've given me."
      starters={[
        "Make my summary punchier",
        "Rewrite bullets to lead with results",
        "Fit this on one page",
        "Switch to a classic serif look",
      ]}
      onSend={chatSend}
      onUndo={undo}
      canUndo={history.length > 0}
      onClose={() => setChatOpen(false)}
      queued={queued}
    />
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-white px-3 sm:px-4">
        <Link href="/app" className="grid size-9 place-items-center rounded-xl hover:bg-paper-2" aria-label="Back to documents">
          <ArrowLeft className="size-4" />
        </Link>
        <LogoMark className="hidden size-6 sm:block" />
        <input
          value={resume.title}
          onChange={(e) => update({ title: e.target.value })}
          className="h-9 min-w-0 max-w-[280px] flex-1 rounded-lg bg-transparent px-2 text-[15px] font-semibold outline-none hover:bg-paper-2 focus:bg-paper-2"
          aria-label="Document title"
        />
        <SyncBadge className="hidden md:inline-flex" />
        <div className="ml-auto flex items-center gap-1.5">
          <ProviderBadge />
          <UpgradeButton compact />
          <PreviewButton
            resume={resume}
            onApply={applyTemplate}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[13px] font-medium text-ink-2 transition hover:bg-paper-2"
          >
            <Eye className="size-4" /> <span className="hidden md:inline">Preview</span>
          </PreviewButton>
          <QuickInfo />
          <ShareMenu resume={resume} />
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-ink-2 hover:bg-paper-2 disabled:opacity-30 sm:flex"
            title="Undo last AI change"
          >
            <Undo2 className="size-4" /> Undo
          </button>
          <ExportMenu items={exports} />
          <button
            onClick={() => setChatOpen((v) => !v)}
            className="hidden size-9 place-items-center rounded-xl text-ink-2 hover:bg-paper-2 lg:grid"
            title={chatOpen ? "Hide AI chat" : "Show AI chat"}
          >
            {chatOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Left: editor panels */}
        <aside className={cn("min-h-0 w-full flex-col border-r border-line bg-paper lg:flex lg:w-[360px] lg:shrink-0 xl:w-[400px]", pane === "edit" ? "flex" : "hidden")}>
          <nav className="flex shrink-0 gap-1 border-b border-line bg-white px-2 py-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[13px] font-medium transition",
                  tab === t.id ? "bg-ink text-white" : "text-muted hover:bg-paper-2 hover:text-ink",
                )}
              >
                <t.icon className="size-3.5" /> {t.label}
              </button>
            ))}
          </nav>
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-4 pb-24 lg:pb-6">
            {tab === "content" && <ContentPanel resume={resume} update={update} />}
            {tab === "design" && (
              <DesignPanel
                resume={resume}
                setDesign={(p) => updateDesign(resume.id, p)}
                onApplyTemplate={applyTemplate}
              />
            )}
            {tab === "tailor" && <TailorPanel resume={resume} applyContent={(c) => applyContent(c)} />}
            {tab === "checks" && <ChecksPanel resume={resume} askAI={askAI} />}
          </div>
        </aside>

        {/* Center: preview */}
        <section className={cn("min-h-0 min-w-0 flex-1 lg:block", pane === "preview" ? "block" : "hidden")}>
          <PreviewPane pageWidth={page.w} pageHeight={page.h}>
            <ResumeDocument resume={resume} />
          </PreviewPane>
        </section>

        {/* Right: AI chat */}
        <aside
          className={cn(
            "min-h-0 w-full border-l border-line lg:w-[340px] lg:shrink-0 xl:w-[380px]",
            pane === "ai" ? "block" : "hidden",
            chatOpen ? "lg:block" : "lg:hidden",
          )}
        >
          {chat}
        </aside>
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            className="fixed bottom-6 right-6 z-30 hidden items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-medium text-white shadow-2xl transition hover:bg-brand lg:flex"
          >
            <Sparkles className="size-4" /> Ask AI
          </button>
        )}
      </div>

      {/* Mobile switcher */}
      <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-white lg:hidden">
        {(
          [
            ["edit", "Edit", PencilLine],
            ["preview", "Preview", Eye],
            ["ai", "AI chat", MessageSquare],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setPane(id)}
            className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium", pane === id ? "text-brand" : "text-muted")}
          >
            <Icon className="size-5" />
            {label}
          </button>
        ))}
      </nav>

      <PrintPortal size={resume.design.region === "us" ? "letter" : "A4"}>
        <ResumeDocument resume={resume} style={{ minHeight: 0 }} />
      </PrintPortal>
    </div>
  );
}
