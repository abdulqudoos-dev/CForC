"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { api, type Provider } from "@/lib/client/api";
import { cn } from "@/lib/utils";

let cached: { provider: Provider; model: string } | null = null;

export function useProvider() {
  const [p, setP] = useState(cached);
  useEffect(() => {
    if (cached) return;
    api
      .status()
      .then((s) => {
        cached = s;
        setP(s);
      })
      .catch(() => {});
  }, []);
  return p;
}

export function ProviderBadge({ className }: { className?: string }) {
  const p = useProvider();
  if (!p) return null;
  const demo = p.provider === "demo";
  return (
    <span
      title={demo ? "No API key configured — using the local demo engine. Add ANTHROPIC_API_KEY or OPENAI_API_KEY." : `Model: ${p.model}`}
      className={cn(
        "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex",
        demo ? "border-amber-200 bg-amber-50 text-amber-800" : "border-emerald-200 bg-emerald-50 text-emerald-800",
        className,
      )}
    >
      <Sparkles className="size-3" />
      {demo ? "Demo AI" : p.provider === "anthropic" ? "Claude" : "OpenAI"}
    </span>
  );
}
