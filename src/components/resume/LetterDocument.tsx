"use client";

import { useEffect, useMemo, useRef } from "react";
import type { CoverLetter, Resume } from "@/lib/types";
import { PAGE } from "./ResumeDocument";

export function LetterDocument({ letter, resume, editable, onBody }: { letter: CoverLetter; resume: Resume | null; editable?: boolean; onBody?: (b: string) => void }) {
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

