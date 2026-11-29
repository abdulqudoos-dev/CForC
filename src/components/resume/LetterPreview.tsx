"use client";

import { useState, type ReactNode } from "react";
import type { CoverLetter, LetterTemplateId, Resume } from "@/lib/types";
import { DocPreview, type PreviewItem } from "./PreviewModal";
import { CV_TO_LETTER, LETTER_TEMPLATE_META, LetterDocument, ScaledLetter } from "./LetterDocument";
import { TEMPLATE_META, pageFor } from "./ResumeDocument";

export const LETTER_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "ats", label: "Simple" },
  { id: "modern", label: "Modern" },
  { id: "creative", label: "Creative" },
];

function items(resume: Resume | null): PreviewItem[] {
  const cvName = resume ? (TEMPLATE_META.find((t) => t.id === resume.design.template)?.name ?? "your CV") : null;
  const match: PreviewItem[] = resume
    ? [
        {
          id: "match",
          name: "Match my CV",
          category: "all",
          badge: { label: "Recommended", tone: "green" },
          note: `Uses the ${LETTER_TEMPLATE_META.find((m) => m.id === CV_TO_LETTER[resume.design.template])?.name} letter design with your CV's colour and font (CV: ${cvName}), so they look like a set.`,
        },
      ]
    : [];
  return [
    ...match,
    ...LETTER_TEMPLATE_META.map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category,
      note: `${m.blurb}. Pairs with: ${m.pairs}.`,
    })),
  ];
}

export function LetterPreviewModal({
  letter,
  resume,
  onClose,
  onApply,
  applyHref,
  initialTemplate,
}: {
  letter: CoverLetter;
  resume: Resume | null;
  onClose: () => void;
  onApply?: (t: LetterTemplateId) => void;
  applyHref?: (t: LetterTemplateId) => string;
  initialTemplate?: LetterTemplateId;
}) {
  const current = letter.template ?? "match";
  const [tpl, setTpl] = useState<string>(initialTemplate ?? (current === "match" && !resume ? "modern" : current));
  const withTpl = (id: string): CoverLetter => ({ ...letter, template: id as LetterTemplateId });
  return (
    <DocPreview
      items={items(resume)}
      categories={LETTER_CATEGORIES}
      value={tpl}
      onChange={setTpl}
      current={current}
      render={(id) => <LetterDocument letter={withTpl(id)} resume={resume} />}
      thumb={(id) => <ScaledLetter letter={withTpl(id)} resume={resume} scale={0.11} />}
      page={pageFor(resume?.design.region ?? "uk")}
      printSize={resume?.design.region === "us" ? "letter" : "A4"}
      title={letter.title || "cover-letter"}
      onClose={onClose}
      onApply={onApply ? (id) => onApply(id as LetterTemplateId) : undefined}
      applyHref={applyHref ? (id) => applyHref(id as LetterTemplateId) : undefined}
    />
  );
}

export function LetterPreviewButton({
  letter,
  resume,
  onApply,
  className,
  children,
}: {
  letter: CoverLetter;
  resume: Resume | null;
  onApply?: (t: LetterTemplateId) => void;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className} title="Preview at full size">
        {children}
      </button>
      {open && <LetterPreviewModal letter={letter} resume={resume} onApply={onApply} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Compact template picker used in the letter editor and job page. */
export function LetterTemplatePicker({
  letter,
  resume,
  onChange,
}: {
  letter: CoverLetter;
  resume: Resume | null;
  onChange: (t: LetterTemplateId) => void;
}) {
  const [preview, setPreview] = useState<LetterTemplateId | null>(null);
  const current = letter.template ?? "match";
  const options: { id: LetterTemplateId; name: string }[] = [
    ...(resume ? [{ id: "match" as const, name: "Match my CV" }] : []),
    ...LETTER_TEMPLATE_META.map((m) => ({ id: m.id, name: m.name })),
  ];
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <div key={o.id} className="group">
            <div className={`relative overflow-hidden rounded-md ring-1 transition ${current === o.id ? "ring-2 ring-brand" : "ring-line hover:ring-ink/30"}`}>
              <button type="button" onClick={() => onChange(o.id)} className="block text-left" aria-label={`Use ${o.name}`}>
                <ScaledLetter letter={{ ...letter, template: o.id }} resume={resume} scale={0.135} />
              </button>
              <button
                type="button"
                onClick={() => setPreview(o.id)}
                className="absolute inset-x-1 bottom-1 rounded bg-ink/85 py-1 text-[10px] font-medium text-white opacity-0 transition group-hover:opacity-100"
              >
                Preview
              </button>
            </div>
            <div className={`mt-1 truncate text-[11px] ${current === o.id ? "font-semibold text-brand" : "text-ink-2"}`}>{o.name}</div>
          </div>
        ))}
      </div>
      {preview && <LetterPreviewModal letter={letter} resume={resume} initialTemplate={preview} onApply={onChange} onClose={() => setPreview(null)} />}
    </div>
  );
}
