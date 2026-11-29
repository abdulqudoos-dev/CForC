"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import type { Resume } from "@/lib/types";
import { ResumeDocument, pageFor } from "./ResumeDocument";
import { PrintPortal } from "@/components/editor/PrintPortal";
import { LogoMark } from "@/components/Logo";

function isOwner(id: string) {
  try {
    const raw = localStorage.getItem("cforc-store-v1");
    const shares = raw ? (JSON.parse(raw).state?.shares ?? {}) : {};
    return Object.values(shares).some((s) => (s as { id?: string }).id === id);
  } catch {
    return false;
  }
}

export function PublicCv({ resume, shareId }: { resume: Resume; shareId?: string }) {
  const page = pageFor(resume.design.region);
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [h, setH] = useState(page.h);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, (el.clientWidth - 2) / page.w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [page.w]);

  useEffect(() => {
    if (!shareId || isOwner(shareId)) return;
    const key = `cforc-viewed-${shareId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    void fetch(`/api/share/${shareId}/view`, { method: "POST" });
  }, [shareId]);

  const name = resume.basics.name || "CV";
  return (
    <div className="min-h-screen bg-[#efece5]">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{name}</div>
            {resume.basics.headline && <div className="truncate text-xs text-muted">{resume.basics.headline}</div>}
          </div>
          <button
            onClick={() => {
              const prev = document.title;
              document.title = `${name} CV`;
              window.print();
              setTimeout(() => (document.title = prev), 500);
            }}
            className="ml-auto inline-flex h-9 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-white hover:bg-ink-2"
          >
            <Download className="size-4" /> Download PDF
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-10">
        <div ref={box} className="mx-auto w-full" style={{ maxWidth: page.w }}>
          <div style={{ width: page.w * scale, height: h * scale }}>
            <div ref={inner} className="paper-shadow origin-top-left" style={{ transform: `scale(${scale})`, width: page.w }}>
              <ResumeDocument resume={resume} />
            </div>
          </div>
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
          <LogoMark className="size-4" /> Made with{" "}
          <Link href="/" className="font-medium text-ink hover:text-brand">
            CForC
          </Link>
        </p>
      </main>
      <PrintPortal size={resume.design.region === "us" ? "letter" : "A4"}>
        <ResumeDocument resume={resume} style={{ minHeight: 0 }} />
      </PrintPortal>
    </div>
  );
}
