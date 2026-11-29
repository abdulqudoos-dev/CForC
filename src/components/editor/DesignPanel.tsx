"use client";

import { useState } from "react";
import { Check, Eye } from "lucide-react";
import type { FontId, RegionId, Resume, ResumeDesign, TemplateId } from "@/lib/types";
import { ACCENTS } from "@/lib/sample";
import { TEMPLATE_CATEGORIES, TEMPLATE_META, type TemplateCategory } from "@/components/resume/ResumeDocument";
import { PreviewModal } from "@/components/resume/PreviewModal";
import { ScaledResume } from "@/components/resume/ScaledResume";
import { Badge, Segmented } from "@/components/ui";
import { cn } from "@/lib/utils";

const FONTS: { id: FontId; label: string; cls: string }[] = [
  { id: "sans", label: "Sans", cls: "font-cv-sans" },
  { id: "serif", label: "Serif", cls: "font-cv-serif" },
  { id: "grotesk", label: "Grotesk", cls: "font-cv-grotesk" },
  { id: "mono", label: "Mono", cls: "font-cv-mono" },
];

const REGIONS: { id: RegionId; label: string; note: string }[] = [
  { id: "us", label: "US resume", note: "Letter" },
  { id: "uk", label: "UK CV", note: "A4" },
  { id: "eu", label: "Europass-style", note: "A4" },
  { id: "gulf", label: "Gulf / ME", note: "A4" },
];

export function DesignPanel({
  resume,
  setDesign,
  onApplyTemplate,
}: {
  resume: Resume;
  setDesign: (p: Partial<ResumeDesign>) => void;
  onApplyTemplate?: (t: TemplateId) => void;
}) {
  const d = resume.design;
  const [cat, setCat] = useState<TemplateCategory | "all">("all");
  const [preview, setPreview] = useState<TemplateId | null>(null);
  return (
    <div className="space-y-7">
      {preview && (
        <PreviewModal
          resume={resume}
          initialTemplate={preview}
          onApply={(t) => (onApplyTemplate ? onApplyTemplate(t) : setDesign({ template: t }))}
          onClose={() => setPreview(null)}
        />
      )}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Template</h3>
          <button onClick={() => setPreview(d.template)} className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
            <Eye className="size-3.5" /> Preview all
          </button>
        </div>
        <div className="mb-3 flex flex-wrap gap-1">
          {TEMPLATE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition", cat === c.id ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink")}
            >
              {c.label}
              <span className="ml-1 opacity-60">{c.id === "all" ? TEMPLATE_META.length : TEMPLATE_META.filter((m) => m.category === c.id).length}</span>
            </button>
          ))}
        </div>
        {cat === "ats" && (
          <p className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] text-emerald-900">
            Single column, standard headings, no graphics. Use these for big company portals like Workday, Taleo and iCIMS.
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {TEMPLATE_META.filter((t) => cat === "all" || t.category === cat).map((t) => (
            <div key={t.id} className="group text-left">
              <div
                className={cn(
                  "relative overflow-hidden rounded-lg ring-1 transition",
                  d.template === t.id ? "ring-2 ring-brand" : "ring-line group-hover:ring-ink/30",
                )}
              >
                <button onClick={() => setDesign({ template: t.id })} className="block text-left" aria-label={`Use ${t.name}`}>
                  <ScaledResume resume={{ ...resume, design: { ...d, template: t.id } }} scale={0.2} />
                </button>
                {d.template === t.id && (
                  <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-brand text-white">
                    <Check className="size-3" />
                  </span>
                )}
                <button
                  onClick={() => setPreview(t.id)}
                  className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-1 rounded-lg bg-ink/85 py-1.5 text-[11px] font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100"
                >
                  <Eye className="size-3.5" /> Preview
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="truncate text-[13px] font-medium">{t.name}</span>
                <Badge tone={t.ats === "Excellent" ? "green" : t.ats === "Great" ? "brand" : "amber"}>ATS {t.ats}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Accent colour</h3>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENTS.map((c) => (
            <button
              key={c}
              onClick={() => setDesign({ accent: c })}
              className={cn("size-8 rounded-full ring-offset-2 transition hover:scale-110", d.accent === c && "ring-2 ring-ink")}
              style={{ background: c }}
              aria-label={`Accent ${c}`}
            />
          ))}
          <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-line text-xs text-muted" title="Custom colour">
            +
            <input type="color" value={d.accent} onChange={(e) => setDesign({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Font</h3>
        <div className="grid grid-cols-4 gap-2">
          {FONTS.map((f) => (
            <button
              key={f.id}
              onClick={() => setDesign({ font: f.id })}
              className={cn(
                "rounded-xl border px-2 py-3 text-center transition",
                d.font === f.id ? "border-brand bg-brand/5 text-brand" : "border-line bg-white hover:border-ink/30",
              )}
            >
              <div className={cn("text-xl", f.cls)}>Aa</div>
              <div className="mt-0.5 text-[11px]">{f.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Spacing</h3>
        <Segmented
          value={d.density}
          onChange={(density) => setDesign({ density })}
          options={[
            { value: "comfortable", label: "Comfortable" },
            { value: "compact", label: "Compact (fit more)" },
          ]}
        />
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Format & region</h3>
        <div className="grid grid-cols-2 gap-2">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => setDesign({ region: r.id })}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-left transition",
                d.region === r.id ? "border-brand bg-brand/5" : "border-line bg-white hover:border-ink/30",
              )}
            >
              <div className="text-[13px] font-medium">{r.label}</div>
              <div className="text-[11px] text-muted">{r.note} · regional headings</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
