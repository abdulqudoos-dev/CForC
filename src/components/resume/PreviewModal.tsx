"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Download, ShieldCheck, X } from "lucide-react";
import type { Resume, TemplateId } from "@/lib/types";
import { ATS_NOTE, ResumeDocument, TEMPLATE_CATEGORIES, TEMPLATE_META, pageFor } from "./ResumeDocument";
import { ScaledResume } from "./ScaledResume";
import { PrintPortal } from "@/components/editor/PrintPortal";
import { exportPdf } from "@/lib/client/export";
import { Badge, buttonClass } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface PreviewItem {
  id: string;
  name: string;
  category: string;
  badge?: { label: string; tone: "green" | "brand" | "amber" | "neutral" };
  note?: string;
}

/**
 * Generic full-screen document preview: the document at reading size plus an
 * optional strip of alternative designs to try before applying one.
 */
export function DocPreview({
  items,
  categories,
  value,
  onChange,
  current,
  render,
  thumb,
  page,
  printSize,
  title,
  onClose,
  onApply,
  applyHref,
  switchable = true,
}: {
  items: PreviewItem[];
  categories: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  /** The design currently applied to the document. */
  current: string;
  render: (id: string) => ReactNode;
  thumb: (id: string) => ReactNode;
  page: { w: number; h: number };
  printSize: "A4" | "letter";
  title: string;
  onClose: () => void;
  onApply?: (id: string) => void;
  applyHref?: (id: string) => string;
  switchable?: boolean;
}) {
  const [cat, setCat] = useState("all");
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  const meta = items.find((m) => m.id === value) ?? items[0];
  const scale = width ? Math.min(1.15, (width - 32) / page.w) : 0.8;
  const changed = value !== current;
  const list = items.filter((m) => cat === "all" || m.category === cat);
  const pages = Math.max(1, Math.ceil((height - 4) / page.h));

  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.min(el.clientWidth, 980)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const step = (d: number) => {
    const ids = items.map((m) => m.id);
    onChange(ids[(ids.indexOf(value) + d + ids.length) % ids.length]);
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (!switchable) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  });

  useEffect(() => {
    strip.current?.querySelector(`[data-tpl="${value}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [value]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#16151d]/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Preview">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-white sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-semibold">{meta?.name}</span>
            {meta?.badge && <Badge tone={meta.badge.tone}>{meta.badge.label}</Badge>}
            <span className="hidden text-xs text-white/50 sm:inline">
              {pages} page{pages > 1 ? "s" : ""}
            </span>
          </div>
          {meta?.note && (
            <div className="mt-0.5 hidden items-center gap-1.5 text-xs text-white/60 md:flex">
              <ShieldCheck className="size-3.5" /> {meta.note}
            </div>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => exportPdf(title)} className="inline-flex h-9 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-medium hover:bg-white/20">
            <Download className="size-4" /> <span className="hidden sm:inline">PDF</span>
          </button>
          {changed && onApply && (
            <button
              onClick={() => {
                onApply(value);
                onClose();
              }}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold hover:brightness-110"
            >
              <Check className="size-4" /> Use {meta?.name}
            </button>
          )}
          {applyHref && (
            <Link href={applyHref(value)} className={buttonClass("brand", "sm", "h-9 rounded-xl")}>
              Use {meta?.name} <ArrowRight />
            </Link>
          )}
          <button onClick={onClose} className="grid size-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20" aria-label="Close preview">
            <X className="size-4" />
          </button>
        </div>
      </div>

      <div ref={body} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-6 scrollbar-thin">
        <div className="mx-auto" style={{ width: page.w * scale, height: height * scale }}>
          <div
            ref={inner}
            className="cv-guides origin-top-left rounded-[2px] shadow-2xl"
            style={{ transform: `scale(${scale})`, width: page.w, ["--page-h" as string]: `${page.h}px` }}
          >
            {render(value)}
          </div>
        </div>
        {switchable && (
          <>
            <button
              onClick={() => step(-1)}
              className="fixed left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:grid"
              aria-label="Previous design"
            >
              <ArrowLeft className="size-5" />
            </button>
            <button
              onClick={() => step(1)}
              className="fixed right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:grid"
              aria-label="Next design"
            >
              <ArrowRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {switchable && (
        <div className="shrink-0 border-t border-white/10 bg-[#16151d] px-4 pb-3 pt-2 sm:px-6">
          <div className="mb-2 flex items-center gap-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={cn("rounded-full px-3 py-1 text-xs font-medium transition", cat === c.id ? "bg-white text-ink" : "text-white/60 hover:text-white")}
              >
                {c.label}
              </button>
            ))}
            <span className="ml-auto hidden text-[11px] text-white/40 sm:inline">← → to browse · Esc to close</span>
          </div>
          <div ref={strip} className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
            {list.map((m) => (
              <button key={m.id} data-tpl={m.id} onClick={() => onChange(m.id)} className="group shrink-0 text-left">
                <div className={cn("overflow-hidden rounded-md ring-2 transition", value === m.id ? "ring-brand" : "ring-transparent group-hover:ring-white/40")}>{thumb(m.id)}</div>
                <div className={cn("mt-1 w-[88px] truncate text-[11px]", value === m.id ? "font-semibold text-white" : "text-white/60")}>
                  {m.name}
                  {m.id === current ? " · current" : ""}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <PrintPortal size={printSize} priority>
        {render(value)}
      </PrintPortal>
    </div>,
    document.body,
  );
}

/* ----------------------------------- CV ----------------------------------- */

const CV_ITEMS: PreviewItem[] = TEMPLATE_META.map((m) => ({
  id: m.id,
  name: m.name,
  category: m.category,
  badge: { label: `ATS ${m.ats}`, tone: m.ats === "Excellent" ? "green" : m.ats === "Great" ? "brand" : "amber" },
  note: `${ATS_NOTE[m.ats]} Best for: ${m.bestFor}.`,
}));

export function PreviewModal({
  resume,
  onClose,
  onApply,
  applyHref,
  switchable = true,
  initialTemplate,
}: {
  resume: Resume;
  onClose: () => void;
  onApply?: (t: TemplateId) => void;
  applyHref?: (t: TemplateId) => string;
  switchable?: boolean;
  initialTemplate?: TemplateId;
}) {
  const [tpl, setTpl] = useState<string>(initialTemplate ?? resume.design.template);
  const withTpl = (id: string): Resume => ({ ...resume, design: { ...resume.design, template: id as TemplateId } });
  return (
    <DocPreview
      items={CV_ITEMS}
      categories={TEMPLATE_CATEGORIES}
      value={tpl}
      onChange={setTpl}
      current={resume.design.template}
      render={(id) => <ResumeDocument resume={withTpl(id)} style={{ minHeight: 0 }} />}
      thumb={(id) => <ScaledResume resume={withTpl(id)} scale={0.11} />}
      page={pageFor(resume.design.region)}
      printSize={resume.design.region === "us" ? "letter" : "A4"}
      title={resume.title || "cv"}
      onClose={onClose}
      onApply={onApply ? (id) => onApply(id as TemplateId) : undefined}
      applyHref={applyHref ? (id) => applyHref(id as TemplateId) : undefined}
      switchable={switchable}
    />
  );
}

/** Convenience: a Preview button that owns its modal. */
export function PreviewButton({
  resume,
  onApply,
  className,
  label = "Preview",
  children,
  switchable = true,
}: {
  resume: Resume;
  onApply?: (t: TemplateId) => void;
  className?: string;
  label?: string;
  children?: ReactNode;
  switchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className} title="Preview at full size">
        {children ?? label}
      </button>
      {open && <PreviewModal resume={resume} onApply={onApply} switchable={switchable} onClose={() => setOpen(false)} />}
    </>
  );
}
