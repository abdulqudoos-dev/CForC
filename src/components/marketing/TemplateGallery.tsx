"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { ScaledResume } from "@/components/resume/ScaledResume";
import { TEMPLATE_CATEGORIES, TEMPLATE_META, type TemplateCategory } from "@/components/resume/ResumeDocument";
import { PreviewModal } from "@/components/resume/PreviewModal";
import { Badge } from "@/components/ui";
import { sampleResume } from "@/lib/sample";
import type { TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";

const ACCENTS: Record<string, string> = {
  aurora: "#4f46e5",
  classic: "#0f766e",
  minimal: "#334155",
  executive: "#1e3a8a",
  sidebar: "#e11d48",
  compact: "#9333ea",
  harvard: "#1d1d24",
  plain: "#1d1d24",
  timeline: "#0d9488",
  nordic: "#2563eb",
  elegant: "#a16207",
  tech: "#16a34a",
  corporate: "#1e40af",
  banner: "#7c3aed",
  columns: "#ea580c",
};

export function TemplateGallery() {
  const [cat, setCat] = useState<TemplateCategory | "all">("all");
  const [preview, setPreview] = useState<TemplateId | null>(null);
  const list = TEMPLATE_META.filter((t) => cat === "all" || t.category === cat);
  return (
    <>
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {TEMPLATE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition",
              cat === c.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-2 hover:bg-paper-2",
            )}
          >
            {c.label}
            <span className="ml-1.5 opacity-60">{c.id === "all" ? TEMPLATE_META.length : TEMPLATE_META.filter((m) => m.category === c.id).length}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <div key={t.id} className="group">
            <button onClick={() => setPreview(t.id)} className="paper-shadow relative mx-auto block w-fit overflow-hidden rounded-lg text-left transition duration-300 group-hover:-translate-y-2">
              <ScaledResume resume={sampleResume({ template: t.id, accent: ACCENTS[t.id] }, t.id)} scale={0.44} />
              <span className="absolute inset-0 grid place-items-center bg-ink/0 transition group-hover:bg-ink/30">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink opacity-0 shadow-lg transition group-hover:opacity-100">
                  <Eye className="size-4" /> Preview
                </span>
              </span>
            </button>
            <div className="mx-auto mt-4 flex max-w-[350px] items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{t.name}</div>
                <div className="text-sm text-muted">{t.blurb}</div>
                <div className="mt-1 text-xs text-muted">Best for: {t.bestFor}</div>
              </div>
              <Badge tone={t.ats === "Excellent" ? "green" : t.ats === "Great" ? "brand" : "amber"}>ATS {t.ats}</Badge>
            </div>
          </div>
        ))}
      </div>
      {preview && (
        <PreviewModal
          resume={sampleResume({ template: preview, accent: ACCENTS[preview] === "#1d1d24" ? "#4f46e5" : ACCENTS[preview] }, "preview")}
          initialTemplate={preview}
          applyHref={(id) => `/app/new?template=${id}`}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
