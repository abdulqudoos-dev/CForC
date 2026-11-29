"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ExternalLink, Lightbulb, RefreshCw, Sparkles, Upload } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { CopyButton } from "@/components/app/Copy";
import { LinkedinIcon } from "@/components/icons";
import { Button, buttonClass, Field, Input, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import { api } from "@/lib/client/api";
import { contentOf } from "@/lib/sample";
import { masterResume } from "@/lib/profile";
import type { LinkedInDraft } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function LinkedInPage() {
  return (
    <AppPage title="LinkedIn">
      <Inner />
    </AppPage>
  );
}

function Count({ n, max }: { n: number; max: number }) {
  return <span className={cn("text-[11px] tabular-nums", n > max ? "font-semibold text-rose-600" : "text-muted")}>{n}/{max}</span>;
}

function Inner() {
  const { resumes, profile, linkedin, saveLinkedIn } = useStore();
  const master = masterResume(resumes, profile);
  const [resumeId, setResumeId] = useState(master?.id ?? "");
  const resume = resumes.find((r) => r.id === resumeId) ?? master;
  const draft = resume ? linkedin[resume.id] : undefined;
  const [target, setTarget] = useState(draft?.targetRole ?? profile.goals.split(/[.,\n]/)[0]?.slice(0, 80) ?? "");
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState(0);

  async function generate() {
    if (!resume) return;
    setBusy(true);
    try {
      const { data } = await api.linkedin({ resume: contentOf(resume), targetRole: target });
      saveLinkedIn({ resumeId: resume.id, targetRole: target, ...data, updatedAt: Date.now() });
      setPick(0);
      toast.success("Your LinkedIn sections are ready");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't generate");
    } finally {
      setBusy(false);
    }
  }
  const edit = (patch: Partial<LinkedInDraft>) => draft && saveLinkedIn({ ...draft, ...patch, updatedAt: Date.now() });

  if (!resume)
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <LinkedinIcon className="mx-auto size-10 text-[#0a66c2]" />
        <h1 className="mt-4 font-display text-4xl">LinkedIn profile writer</h1>
        <p className="mt-2 text-muted">Add your CV first — your headline, About and experience are written from it, in the same voice.</p>
        <Link href="/app/new?mode=upload" className={buttonClass("primary", "md", "mt-6")}>
          <Upload /> Add my CV
        </Link>
      </main>
    );

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">LinkedIn profile</h1>
          <p className="mt-1 max-w-xl text-muted">Headline, About, experience and skills — written from your CV so both read like the same person.</p>
        </div>
        {profile.linkedin && (
          <a href={/^https?:/.test(profile.linkedin) ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noreferrer" className={buttonClass("outline", "sm")}>
            <LinkedinIcon className="size-4 text-[#0a66c2]" /> Open my LinkedIn <ExternalLink className="!size-3" />
          </a>
        )}
      </div>

      <div className="grid gap-3 rounded-3xl border border-line bg-white p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="From CV">
          <select value={resume.id} onChange={(e) => setResumeId(e.target.value)} className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm">
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Roles you want to be found for">
          <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="e.g. Staff Frontend Engineer" />
        </Field>
        <Button variant="brand" size="lg" loading={busy} onClick={generate}>
          {!busy && (draft ? <RefreshCw /> : <Sparkles />)} {draft ? "Rewrite" : "Write my profile"}
        </Button>
      </div>

      {!draft ? (
        <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted">
          Click <strong className="text-ink">Write my profile</strong> — then copy each section straight into LinkedIn.
        </div>
      ) : (
        <>
          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="mb-3 font-semibold">Headline</div>
            <div className="space-y-2">
              {draft.headlines.map((h, i) => (
                <div
                  key={i}
                  onClick={() => setPick(i)}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition", pick === i ? "border-brand bg-brand/[0.04]" : "border-line hover:bg-paper")}
                >
                  <span className={cn("size-4 shrink-0 rounded-full border-2", pick === i ? "border-brand bg-brand" : "border-line")} />
                  <span className="flex-1 text-[14px]">{h}</span>
                  <Count n={h.length} max={220} />
                  <CopyButton text={h} label="Headline copied" />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-semibold">About</div>
              <div className="flex items-center gap-2">
                <Count n={draft.about.length} max={2600} />
                <CopyButton text={draft.about} label="About copied">
                  Copy
                </CopyButton>
              </div>
            </div>
            <Textarea rows={Math.min(16, draft.about.split("\n").length + 4)} value={draft.about} onChange={(e) => edit({ about: e.target.value })} className="bg-paper text-[14px]" />
          </section>

          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="mb-3 font-semibold">Experience</div>
            <div className="space-y-3">
              {draft.experiences.map((x, i) => (
                <div key={x.id || i} className="rounded-2xl border border-line p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{x.role}</div>
                      <div className="truncate text-xs text-muted">{x.company}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Count n={x.description.length} max={2000} />
                      <CopyButton text={x.description} label="Description copied">
                        Copy
                      </CopyButton>
                    </div>
                  </div>
                  <Textarea
                    rows={Math.min(10, x.description.split("\n").length + 1)}
                    value={x.description}
                    onChange={(e) => edit({ experiences: draft.experiences.map((y, j) => (j === i ? { ...y, description: e.target.value } : y)) })}
                    className="bg-paper text-[13.5px]"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-semibold">Top skills</div>
                <CopyButton text={draft.skills.join(", ")} label="Skills copied">
                  Copy all
                </CopyButton>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {draft.skills.map((s) => (
                  <CopyButton key={s} text={s} label={`${s} copied`} size="xs">
                    {s}
                  </CopyButton>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-line bg-white p-5">
              <div className="mb-3 flex items-center gap-2 font-semibold">
                <Lightbulb className="size-4 text-amber-500" /> Tips
              </div>
              <ul className="space-y-2 text-sm text-ink-2">
                {draft.tips.map((t, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-brand">→</span> {t}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
