"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus, Maximize2 } from "lucide-react";

/** Scales a fixed-width page to fit the available width, with zoom controls. */
export function PreviewPane({ pageWidth, pageHeight, children, footer }: { pageWidth: number; pageHeight: number; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.7);
  const [zoom, setZoom] = useState<number | null>(null);
  const [h, setH] = useState(pageHeight);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - 48;
      setFit(Math.max(0.3, Math.min(1.1, w / pageWidth)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [pageWidth]);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = zoom ?? fit;
  const pages = Math.max(1, Math.ceil((h - 4) / pageHeight));

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div ref={ref} className="scrollbar-thin bg-dots flex-1 overflow-auto bg-[#efece5] px-6 py-8">
        <div className="mx-auto" style={{ width: pageWidth * scale, height: h * scale }}>
          <div
            ref={inner}
            className="paper-shadow cv-guides origin-top-left rounded-[2px]"
            style={{ transform: `scale(${scale})`, width: pageWidth, ["--page-h" as string]: `${pageHeight}px` }}
          >
            {children}
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-line bg-white/95 px-1.5 py-1 shadow-lg backdrop-blur">
          <button className="grid size-7 place-items-center rounded-full hover:bg-paper-2" onClick={() => setZoom(Math.max(0.3, scale - 0.1))} aria-label="Zoom out">
            <Minus className="size-3.5" />
          </button>
          <span className="w-11 text-center text-xs tabular-nums text-muted">{Math.round(scale * 100)}%</span>
          <button className="grid size-7 place-items-center rounded-full hover:bg-paper-2" onClick={() => setZoom(Math.min(1.6, scale + 0.1))} aria-label="Zoom in">
            <Plus className="size-3.5" />
          </button>
          <button className="grid size-7 place-items-center rounded-full hover:bg-paper-2" onClick={() => setZoom(null)} aria-label="Fit width">
            <Maximize2 className="size-3.5" />
          </button>
          <span className="mx-1 h-4 w-px bg-line" />
          <span className={`px-2 text-xs ${pages > 2 ? "text-rose-600" : "text-muted"}`}>
            {pages} page{pages > 1 ? "s" : ""}
          </span>
          {footer}
        </div>
      </div>
    </div>
  );
}
