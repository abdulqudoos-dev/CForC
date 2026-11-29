"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { LETTER_TEMPLATE_META, ScaledLetter, type LetterLayoutId } from "@/components/resume/LetterDocument";
import { LETTER_CATEGORIES, LetterPreviewModal } from "@/components/resume/LetterPreview";
import { sampleLetter, sampleResume } from "@/lib/sample";
import { cn } from "@/lib/utils";

const ACCENT: Partial<Record<LetterLayoutId, string>> = {
  modern: "#4f46e5",
  minimal: "#2563eb",
  corporate: "#1e40af",
  elegant: "#a16207",
  tech: "#16a34a",
  executive: "#1e3a8a",
  banner: "#7c3aed",
  sidebar: "#e11d48",
  classic: "#0f766e",
  memo: "#ea580c",
};

export function LetterGallery() {
  const [cat, setCat] = useState("all");
  const [preview, setPreview] = useState<LetterLayoutId | null>(null);
  const resume = sampleResume({ region: "uk" });
  const list = LETTER_TEMPLATE_META.filter((m) => cat === "all" || m.category === cat);
  return (
    <>
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {LETTER_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={cn("rounded-full border px-4 py-2 text-sm font-medium transition", cat === c.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-2 hover:bg-paper-2")}
          >
            {c.label}
            <span className="ml-1.5 opacity-60">{c.id === "all" ? LETTER_TEMPLATE_META.length : LETTER_TEMPLATE_META.filter((m) => m.category === c.id).length}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((m) => (
          <div key={m.id} className="group">
            <button onClick={() => setPreview(m.id)} className="paper-shadow relative mx-auto block w-fit overflow-hidden rounded-lg text-left transition duration-300 group-hover:-translate-y-2">
              <ScaledLetter letter={sampleLetter({ template: m.id, accent: ACCENT[m.id] ?? "#4f46e5" })} resume={resume} scale={0.32} />
              <span className="absolute inset-0 grid place-items-center bg-ink/0 transition group-hover:bg-ink/30">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink opacity-0 shadow-lg transition group-hover:opacity-100">
                  <Eye className="size-4" /> Preview
                </span>
              </span>
            </button>
            <div className="mx-auto mt-3 max-w-[254px]">
              <div className="font-semibold">{m.name}</div>
              <div className="text-sm text-muted">{m.blurb}</div>
              <div className="mt-0.5 text-xs text-muted">Pairs with: {m.pairs}</div>
            </div>
          </div>
        ))}
      </div>
      {preview && (
        <LetterPreviewModal
          letter={sampleLetter({ template: preview, accent: ACCENT[preview] ?? "#4f46e5" })}
          resume={resume}
          initialTemplate={preview}
          applyHref={() => "/app/new?doc=letter"}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
