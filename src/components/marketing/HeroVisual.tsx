"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Check, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { ScaledResume } from "../resume/ScaledResume";
import { sampleResume } from "@/lib/sample";
import type { TemplateId } from "@/lib/types";

const CYCLE: { template: TemplateId; accent: string; prompt: string; reply: string }[] = [
  {
    template: "aurora",
    accent: "#4f46e5",
    prompt: "Tailor this for a Staff Engineer role at Stripe",
    reply: "Rewrote your summary and moved payments work to the top. Kept every number you gave me.",
  },
  {
    template: "classic",
    accent: "#0f766e",
    prompt: "Switch to a classic serif look, teal accent",
    reply: "Done — Classic template with a teal accent. Still one page.",
  },
  {
    template: "sidebar",
    accent: "#e11d48",
    prompt: "Make my bullets sound less like AI",
    reply: "Removed “leveraged” and “spearheaded”, led each bullet with the result.",
  },
];

export function HeroVisual() {
  const [i, setI] = useState(0);
  const item = CYCLE[i];

  useEffect(() => {
    const next = setTimeout(() => setI((v) => (v + 1) % CYCLE.length), 6200);
    return () => clearTimeout(next);
  }, [i]);

  return (
    <div className="relative mx-auto h-[520px] w-full max-w-[560px] select-none sm:h-[580px]">
      {/* glow */}
      <div className="absolute inset-0 -z-10 rounded-[40px] bg-[radial-gradient(60%_50%_at_50%_40%,rgb(79_70_229/0.22),transparent_70%)]" />

      {/* back paper */}
      <div className="absolute left-[8%] top-[6%] rotate-[-6deg] opacity-60">
        <div className="paper-shadow overflow-hidden rounded-md">
          <ScaledResume resume={sampleResume({ template: "minimal", accent: "#64748b" })} scale={0.42} />
        </div>
      </div>

      {/* main paper */}
      <motion.div
        key={item.template}
        initial={{ opacity: 0, y: 14, rotate: 1 }}
        animate={{ opacity: 1, y: 0, rotate: 2 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-[4%] top-0"
      >
        <div className="paper-shadow overflow-hidden rounded-md ring-1 ring-black/5">
          <ScaledResume resume={sampleResume({ template: item.template, accent: item.accent })} scale={0.5} />
        </div>
      </motion.div>

      {/* chat card */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="absolute bottom-[6%] left-0 w-[300px] rounded-2xl border border-line bg-white/95 p-3 shadow-2xl backdrop-blur sm:w-[330px]"
      >
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted">
          <span className="grid size-6 place-items-center rounded-full bg-brand text-white">
            <Sparkles className="size-3.5" />
          </span>
          AI editor
          <span className="ml-auto flex items-center gap-1 text-emerald-600">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" /> live
          </span>
        </div>
        <ChatDemo key={i} prompt={item.prompt} reply={item.reply} />
      </motion.div>

      {/* ATS score chip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6 }}
        className="absolute left-[2%] top-[38%] hidden animate-float rounded-2xl border border-line bg-white p-3 shadow-xl sm:block"
      >
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">Job fit</div>
        <div className="mt-0.5 flex items-end gap-1">
          <span className="text-3xl font-semibold tabular-nums">87</span>
          <span className="mb-1 text-xs text-emerald-600">strong</span>
        </div>
        <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-paper-2">
          <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-brand to-emerald-500" />
        </div>
      </motion.div>

      {/* truth-lock chip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="absolute bottom-[34%] right-0 flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 shadow-lg"
      >
        <ShieldCheck className="size-4" /> Every claim traced to your facts
        <Check className="size-3.5" />
      </motion.div>
    </div>
  );
}

function ChatDemo({ prompt, reply }: { prompt: string; reply: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((v) => (v >= prompt.length ? v : v + 1)), 32);
    return () => clearInterval(t);
  }, [prompt]);
  const done = n >= prompt.length;
  return (
    <>
      <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-ink px-3 py-2 text-[13px] text-white">
        {prompt.slice(0, n)}
        {!done && <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-white align-middle" />}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: done ? 1 : 0, y: done ? 0 : 6 }}
        transition={{ duration: 0.35, delay: 0.25 }}
        className="mt-2 w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-paper-2 px-3 py-2 text-[13px] text-ink-2"
      >
        {reply}
        <div className="mt-1.5 flex flex-wrap gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-medium text-brand">
            <Wand2 className="size-3" /> 3 edits applied
          </span>
        </div>
      </motion.div>
    </>
  );
}
