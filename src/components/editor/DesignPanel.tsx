"use client";

import { Check } from "lucide-react";
import type { FontId, RegionId, Resume, ResumeDesign } from "@/lib/types";
import { ACCENTS } from "@/lib/sample";
import { TEMPLATE_META } from "@/components/resume/ResumeDocument";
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

export function DesignPanel({ resume, setDesign }: { resume: Resume; setDesign: (p: Partial<ResumeDesign>) => void }) {
  const d = resume.design;
  return (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Template</h3>
        <div className="grid grid-cols-2 gap-3">
          {TEMPLATE_META.map((t) => (
            <button key={t.id} onClick={() => setDesign({ template: t.id })} className="group text-left">
              <div
                className={cn(
                  "relative overflow-hidden rounded-lg ring-1 transition",
                  d.template === t.id ? "ring-2 ring-brand" : "ring-line group-hover:ring-ink/30",
                )}
              >
                <ScaledResume resume={{ ...resume, design: { ...d, template: t.id } }} scale={0.2} />
                {d.template === t.id && (
                  <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-brand text-white">
                    <Check className="size-3" />
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[13px] font-medium">{t.name}</span>
                <Badge tone={t.ats === "Excellent" ? "green" : t.ats === "Great" ? "brand" : "amber"}>ATS {t.ats}</Badge>
              </div>
            </button>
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
