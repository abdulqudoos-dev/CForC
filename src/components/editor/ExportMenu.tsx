"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FileJson, FileText, FileType2, Printer } from "lucide-react";
import { Button } from "@/components/ui";

export interface ExportItem {
  label: string;
  hint: string;
  icon: "pdf" | "docx" | "txt" | "json";
  run: () => void | Promise<void>;
}

const ICONS = { pdf: Printer, docx: FileType2, txt: FileText, json: FileJson };

export function ExportMenu({ items }: { items: ExportItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <Button size="sm" onClick={() => setOpen((v) => !v)}>
        <Download /> <span className="hidden sm:inline">Export</span> <ChevronDown className="!size-3.5 opacity-60" />
      </Button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-line bg-white p-1.5 shadow-2xl">
          {items.map((it) => {
            const Icon = ICONS[it.icon];
            return (
              <button
                key={it.label}
                onClick={async () => {
                  setOpen(false);
                  await it.run();
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-paper-2"
              >
                <Icon className="mt-0.5 size-4 text-brand" />
                <span>
                  <span className="block text-sm font-medium">{it.label}</span>
                  <span className="block text-xs text-muted">{it.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
