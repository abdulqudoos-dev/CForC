"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bell, ChevronRight, FileText, Plus, Sparkles, Upload, UserRound } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { PremiumBanner } from "@/components/app/Upgrade";
import { NewJobForm } from "@/components/app/NewJobForm";
import { KitProgress, followUpDue } from "@/components/app/jobs";
import { ScaledResume } from "@/components/resume/ScaledResume";
import { Badge, buttonClass } from "@/components/ui";
import { useStore } from "@/lib/store";
import { masterResume, profileCompleteness } from "@/lib/profile";
import { sampleContent } from "@/lib/sample";
import { timeAgo } from "@/lib/utils";

export default function Home() {
  return (
    <AppPage title="Home">
      <HomeInner />
    </AppPage>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function HomeInner() {
  const router = useRouter();
  const { resumes, letters, jobs, profile, createResume } = useStore();
  const first = profile.name.split(/\s+/)[0];
  const master = masterResume(resumes, profile);
  const active = jobs.filter((j) => j.status !== "rejected" && j.status !== "offer").slice(0, 6);
  const due = jobs.filter(followUpDue);
  const complete = profileCompleteness(profile);

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
      <section>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
          {greeting()}
          {first ? `, ${first}` : ""}.
        </h1>
        <p className="mt-1 text-muted">Applying somewhere? Paste the job — we&apos;ll prepare everything for it.</p>
        <NewJobForm className="mt-5" />
      </section>

      {!master && (
        <section className="grid gap-3 rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/[0.06] to-transparent p-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <div className="font-semibold">First, add your CV</div>
            <p className="text-sm text-muted">Everything (tailored CVs, letters, messages, LinkedIn) is built from it. Takes about a minute.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/app/new?mode=upload" className={buttonClass("primary", "md")}>
              <Upload /> Upload CV
            </Link>
            <Link href="/app/new?mode=ai" className={buttonClass("outline", "md")}>
              <Sparkles className="text-brand" /> Create with AI
            </Link>
            <button onClick={() => {
              try {
                router.push(`/app/resume/${createResume(sampleContent(), "Sample CV")}`);
              } catch {
                /* free limit — upgrade dialog shown */
              }
            }} className={buttonClass("ghost", "md")}>
              Try a sample
            </button>
          </div>
        </section>
      )}

      <PremiumBanner />

      {due.length > 0 && (
        <section className="space-y-2">
          {due.map((j) => (
            <Link key={j.id} href={`/app/jobs/${j.id}?tab=messages`} className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 hover:bg-amber-100">
              <Bell className="size-4" />
              <span>
                It&apos;s been a week since you applied to <strong>{j.role || "a role"}</strong>
                {j.company ? ` at ${j.company}` : ""}. Your follow-up message is ready.
              </span>
              <ChevronRight className="ml-auto size-4" />
            </Link>
          ))}
        </section>
      )}

      {active.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Your applications</h2>
            <Link href="/app/jobs" className="text-sm font-medium text-brand">
              All jobs →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((j) => (
              <Link key={j.id} href={`/app/jobs/${j.id}`} className="group rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{j.role || "Untitled role"}</div>
                    <div className="truncate text-sm text-muted">{j.company || "Company"}</div>
                  </div>
                  {j.fitScore !== null && <Badge tone={j.fitScore >= 75 ? "green" : j.fitScore >= 55 ? "amber" : "rose"}>{j.fitScore}</Badge>}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <KitProgress job={j} />
                  <span className="text-[11px] capitalize text-muted">{j.status === "saved" ? "to apply" : j.status}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Recent documents</h2>
            <Link href="/app/documents" className="text-sm font-medium text-brand">
              All documents →
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            <Link href="/app/new" className="grid h-[210px] w-[160px] shrink-0 place-items-center rounded-xl border-2 border-dashed border-line text-muted transition hover:border-brand hover:text-brand">
              <div className="text-center">
                <Plus className="mx-auto size-5" />
                <div className="mt-1 text-sm font-medium">New CV</div>
              </div>
            </Link>
            {resumes.slice(0, 4).map((r) => (
              <Link key={r.id} href={`/app/resume/${r.id}`} className="group w-[160px] shrink-0">
                <div className="h-[210px] overflow-hidden rounded-xl bg-white ring-1 ring-line transition group-hover:-translate-y-1 group-hover:shadow-lg">
                  <ScaledResume resume={r} scale={0.196} />
                </div>
                <div className="mt-1.5 truncate text-[13px] font-medium">{r.title}</div>
                <div className="text-[11px] text-muted">{timeAgo(r.updatedAt)}</div>
              </Link>
            ))}
            {letters.slice(0, 2).map((l) => (
              <Link key={l.id} href={`/app/letter/${l.id}`} className="group w-[160px] shrink-0">
                <div className="h-[210px] overflow-hidden rounded-xl bg-white p-3 ring-1 ring-line transition group-hover:-translate-y-1 group-hover:shadow-lg">
                  <FileText className="size-4 text-brand" />
                  <p className="mt-2 line-clamp-[9] text-[9px] leading-relaxed text-ink-2">{l.body || "Empty letter"}</p>
                </div>
                <div className="mt-1.5 truncate text-[13px] font-medium">{l.title}</div>
                <div className="text-[11px] text-muted">{timeAgo(l.updatedAt)}</div>
              </Link>
            ))}
          </div>
        </div>

        <Link href="/app/profile" className="group flex flex-col justify-between rounded-3xl border border-line bg-white p-5 transition hover:shadow-lg">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-paper-2">
              <UserRound className="size-5" />
            </span>
            <div>
              <div className="font-semibold">Your profile</div>
              <div className="text-xs text-muted">Links, application answers & context for the AI</div>
            </div>
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">{complete}% complete</span>
              <span className="font-medium text-brand group-hover:underline">
                {complete < 100 ? "Finish it" : "Edit"} <ArrowRight className="inline size-3" />
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${complete}%` }} />
            </div>
            <p className="mt-3 text-xs text-muted">The more the AI knows (that&apos;s true), the more specific your CVs and messages get.</p>
          </div>
        </Link>
      </section>
    </main>
  );
}
