"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Download, ShieldCheck, X } from "lucide-react";
import type { Resume, TemplateId } from "@/lib/types";
import { ATS_NOTE, ResumeDocument, TEMPLATE_CATEGORIES, TEMPLATE_META, pageFor, type TemplateCategory } from "./ResumeDocument";
import { ScaledResume } from "./ScaledResume";
import { PrintPortal } from "@/components/editor/PrintPortal";
import { exportPdf } from "@/lib/client/export";
import { Badge, buttonClass } from "@/components/ui";
import { cn } from "@/lib/utils";

/**
 * Full-screen preview of a CV at reading size. Optionally lets the user try
 * every template on their own CV before applying one.
 */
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
  /** Called with the chosen template when it differs from the CV's current one. */
  onApply?: (t: TemplateId) => void;
  /** For marketing pages: a link instead of an apply callback. */
  applyHref?: (t: TemplateId) => string;
  switchable?: boolean;
  initialTemplate?: TemplateId;
}) {
  const [tpl, setTpl] = useState<TemplateId>(initialTemplate ?? resume.design.template);
  const [cat, setCat] = useState<TemplateCategory | "all">("all");
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  const preview: Resume = { ...resume, design: { ...resume.design, template: tpl } };
  const meta = TEMPLATE_META.find((m) => m.id === tpl) ?? TEMPLATE_META[0];
  const page = pageFor(resume.design.region);
  const scale = width ? Math.min(1.15, (width - 32) / page.w) : 0.8;
  const changed = tpl !== resume.design.template;
  const list = TEMPLATE_META.filter((m) => cat === "all" || m.category === cat);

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

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (!switchable) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        setTpl((cur) => {
          const ids = TEMPLATE_META.map((m) => m.id);
          const i = ids.indexOf(cur);
          return ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length];
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, switchable]);

  useEffect(() => {
    strip.current?.querySelector(`[data-tpl="${tpl}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [tpl]);

  const pages = Math.max(1, Math.ceil((height - 4) / page.h));
  const step = (d: number) => {
    const ids = TEMPLATE_META.map((m) => m.id);
    setTpl(ids[(ids.indexOf(tpl) + d + ids.length) % ids.length]);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#16151d]/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="CV preview">
      {/* Top bar */}
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-white sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-semibold">{meta.name}</span>
            <Badge tone={meta.ats === "Excellent" ? "green" : meta.ats === "Great" ? "brand" : "amber"}>ATS {meta.ats}</Badge>
            <span className="hidden text-xs text-white/50 sm:inline">
              {pages} page{pages > 1 ? "s" : ""}
            </span>
          </div>
          <div className="mt-0.5 hidden items-center gap-1.5 text-xs text-white/60 md:flex">
            <ShieldCheck className="size-3.5" /> {ATS_NOTE[meta.ats]} Best for: {meta.bestFor}.
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => exportPdf(resume.title || "cv")}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-medium hover:bg-white/20"
          >
            <Download className="size-4" /> <span className="hidden sm:inline">PDF</span>
          </button>
          {changed && onApply && (
            <button
              onClick={() => {
                onApply(tpl);
                onClose();
              }}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold hover:brightness-110"
            >
              <Check className="size-4" /> Use {meta.name}
            </button>
          )}
          {applyHref && (
            <Link href={applyHref(tpl)} className={buttonClass("brand", "sm", "h-9 rounded-xl")}>
              Use {meta.name} <ArrowRight />
            </Link>
          )}
          <button onClick={onClose} className="grid size-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20" aria-label="Close preview">
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Page */}
      <div ref={body} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-6 scrollbar-thin">
        <div className="mx-auto" style={{ width: page.w * scale, height: height * scale }}>
          <div
            ref={inner}
            className="cv-guides origin-top-left rounded-[2px] shadow-2xl"
            style={{ transform: `scale(${scale})`, width: page.w, ["--page-h" as string]: `${page.h}px` }}
          >
            <ResumeDocument resume={preview} />
          </div>
        </div>
        {switchable && (
          <>
            <button
              onClick={() => step(-1)}
              className="fixed left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:grid"
              aria-label="Previous template"
            >
              <ArrowLeft className="size-5" />
            </button>
            <button
              onClick={() => step(1)}
              className="fixed right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:grid"
              aria-label="Next template"
            >
              <ArrowRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* Template strip */}
      {switchable && (
        <div className="shrink-0 border-t border-white/10 bg-[#16151d] px-4 pb-3 pt-2 sm:px-6">
          <div className="mb-2 flex items-center gap-1">
            {TEMPLATE_CATEGORIES.map((c) => (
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
              <button key={m.id} data-tpl={m.id} onClick={() => setTpl(m.id)} className="group shrink-0 text-left">
                <div className={cn("overflow-hidden rounded-md ring-2 transition", tpl === m.id ? "ring-brand" : "ring-transparent group-hover:ring-white/40")}>
                  <ScaledResume resume={{ ...resume, design: { ...resume.design, template: m.id } }} scale={0.11} />
                </div>
                <div className={cn("mt-1 w-[88px] truncate text-[11px]", tpl === m.id ? "font-semibold text-white" : "text-white/60")}>
                  {m.name}
                  {m.id === resume.design.template ? " · current" : ""}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <PrintPortal size={resume.design.region === "us" ? "letter" : "A4"} priority>
        <ResumeDocument resume={preview} style={{ minHeight: 0 }} />
      </PrintPortal>
    </div>,
    document.body,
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
  children?: React.ReactNode;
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
