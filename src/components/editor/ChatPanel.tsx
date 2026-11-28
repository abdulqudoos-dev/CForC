"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUp, Eraser, Sparkles, Undo2, Wand2, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

export interface ChatResult {
  reply: string;
  changes: string[];
  followUps: string[];
}

/** Tiny markdown: **bold**, _italic_, `code`, line breaks. */
function Md({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`|\n)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p === "\n") return <br key={i} />;
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("_") && p.endsWith("_") && p.length > 2) return <em key={i} className="opacity-80">{p.slice(1, -1)}</em>;
        if (p.startsWith("`") && p.endsWith("`")) return <code key={i} className="rounded bg-black/5 px-1 text-[12px]">{p.slice(1, -1)}</code>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export function ChatPanel({
  docId,
  title = "AI editor",
  intro,
  starters,
  onSend,
  onUndo,
  canUndo,
  onClose,
  header,
  queued,
}: {
  docId: string;
  title?: string;
  intro: string;
  starters: string[];
  onSend: (message: string, history: { role: "user" | "assistant"; content: string }[]) => Promise<ChatResult>;
  onUndo?: () => void;
  canUndo?: boolean;
  onClose?: () => void;
  header?: ReactNode;
  /** Programmatic prompt: sent whenever `id` changes. */
  queued?: { id: number; text: string } | null;
}) {
  const messages = useStore((s) => s.chats[docId]) ?? EMPTY;
  const push = useStore((s) => s.pushChat);
  const clear = useStore((s) => s.clearChat);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, busy]);

  const lastQueued = useRef<number | null>(null);
  useEffect(() => {
    if (queued && queued.id !== lastQueued.current) {
      lastQueued.current = queued.id;
      void send(queued.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queued]);

  async function send(text: string) {
    const msg = text.trim();
    if (!msg || busy) return;
    setInput("");
    setFollowUps([]);
    const history = messages.slice(-12).map((m) => ({ role: m.role, content: m.content }));
    push(docId, { role: "user", content: msg });
    setBusy(true);
    try {
      const r = await onSend(msg, history);
      push(docId, { role: "assistant", content: r.reply, changes: r.changes });
      setFollowUps(r.followUps.slice(0, 3));
    } catch (e) {
      push(docId, { role: "assistant", content: `Sorry — ${e instanceof Error ? e.message : "something went wrong"}` });
    } finally {
      setBusy(false);
      ta.current?.focus();
    }
  }

  const suggestions = messages.length === 0 ? starters : followUps;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
        <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-brand to-fuchsia-500 text-white">
          <Sparkles className="size-3.5" />
        </span>
        <span className="text-sm font-semibold">{title}</span>
        <div className="ml-auto flex items-center gap-1">
          {onUndo && (
            <button
              disabled={!canUndo}
              onClick={onUndo}
              title="Undo last AI change"
              className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper-2 hover:text-ink disabled:opacity-30"
            >
              <Undo2 className="size-4" />
            </button>
          )}
          {messages.length > 0 && (
            <button onClick={() => clear(docId)} title="Clear chat" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper-2 hover:text-ink">
              <Eraser className="size-4" />
            </button>
          )}
          {onClose && (
            <button onClick={onClose} title="Close" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper-2 hover:text-ink">
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      {header}

      <div ref={scroller} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {messages.length === 0 && (
          <div className="rounded-2xl bg-gradient-to-br from-brand/[0.07] to-fuchsia-500/[0.06] p-4 text-sm leading-relaxed text-ink-2">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
              <Wand2 className="size-4 text-brand" /> Just tell me what to change
            </div>
            {intro}
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
        </AnimatePresence>
        {busy && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-bounce rounded-full bg-brand" style={{ animationDelay: `${i * 0.12}s` }} />
              ))}
            </span>
            Editing…
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-line p-3">
        {suggestions.length > 0 && !busy && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full border border-line bg-paper px-2.5 py-1 text-left text-xs text-ink-2 transition hover:border-brand/40 hover:bg-brand/5 hover:text-brand"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="relative rounded-2xl border border-line bg-paper focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10">
          <textarea
            ref={ta}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="Ask for any change… (Enter to send)"
            className="block w-full resize-none bg-transparent px-3.5 py-3 pr-12 text-sm outline-none placeholder:text-muted/70"
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || busy}
            className="absolute bottom-2.5 right-2.5 grid size-8 place-items-center rounded-xl bg-ink text-white transition hover:bg-brand disabled:opacity-30"
            aria-label="Send"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

const EMPTY: ChatMessage[] = [];

function Bubble({ m }: { m: ChatMessage }) {
  const mine = m.role === "user";
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", mine && "justify-end")}>
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed",
          mine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-paper-2 text-ink-2",
        )}
      >
        <Md text={m.content} />
        {!!m.changes?.length && (
          <div className="mt-2 flex flex-wrap gap-1">
            {m.changes.map((c, i) => (
              <span key={i} className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-brand ring-1 ring-brand/15">
                <Wand2 className="size-3" /> {c}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
