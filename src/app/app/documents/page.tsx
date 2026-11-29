"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Eye, FileText, MoreHorizontal, Plus, Sparkles, Star, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { AppPage } from "@/components/app/AppShell";
import { PremiumBanner } from "@/components/app/Upgrade";
import { ScaledResume } from "@/components/resume/ScaledResume";
import { PreviewButton } from "@/components/resume/PreviewModal";
import { Badge, Button, buttonClass } from "@/components/ui";
import { useStore } from "@/lib/store";
import { sampleContent } from "@/lib/sample";
import { timeAgo } from "@/lib/utils";

export default function DocumentsPage() {
  return (
    <AppPage title="CVs & letters">
      <DashboardInner />
    </AppPage>
  );
}

function DashboardInner() {
  const router = useRouter();
  const { resumes, letters, jobs, createResume, duplicateResume, deleteResume, deleteLetter, profile, updateProfile, shares, updateDesign } = useStore();
  const masterId = profile.defaultResumeId;
  const [menu, setMenu] = useState<string | null>(null);
  const empty = resumes.length === 0 && letters.length === 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">CVs & letters</h1>
          <p className="mt-1 text-muted">
            {resumes.length} CV{resumes.length === 1 ? "" : "s"} · {letters.length} cover letter{letters.length === 1 ? "" : "s"} · {jobs.length} tracked job
            {jobs.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/new?doc=letter" className={buttonClass("outline", "md")}>
            <FileText /> New cover letter
          </Link>
          <Link href="/app/new" className={buttonClass("primary", "md")}>
            <Plus /> New CV
          </Link>
        </div>
      </div>

      <PremiumBanner className="mb-8" />

      {empty && (
        <div className="mb-10 grid gap-4 md:grid-cols-3">
          {[
            { href: "/app/new?mode=upload", icon: Upload, title: "Upload your CV", body: "PDF, Word or text — AI structures it for you." },
            { href: "/app/new?mode=ai", icon: Sparkles, title: "Create with AI", body: "Describe yourself in a few sentences." },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="group rounded-3xl border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <c.icon className="size-6 text-brand" />
              <div className="mt-4 font-semibold">{c.title}</div>
              <div className="text-sm text-muted">{c.body}</div>
            </Link>
          ))}
          <button
            onClick={() => {
              try {
                router.push(`/app/resume/${createResume(sampleContent(), "Sample CV")}`);
              } catch {
                /* free limit — upgrade dialog shown */
              }
            }}
            className="rounded-3xl border border-dashed border-line bg-paper-2/50 p-6 text-left transition hover:bg-white"
          >
            <FileText className="size-6 text-muted" />
            <div className="mt-4 font-semibold">Explore with a sample</div>
            <div className="text-sm text-muted">Open a filled-in example CV to try the editor.</div>
          </button>
        </div>
      )}

      {resumes.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">CVs</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,228px))] gap-5">
            <Link
              href="/app/new"
              className="grid h-[296px] place-items-center rounded-xl border-2 border-dashed border-line text-muted transition hover:border-brand hover:text-brand"
            >
              <div className="text-center">
                <Plus className="mx-auto size-6" />
                <div className="mt-1 text-sm font-medium">New CV</div>
              </div>
            </Link>
            {resumes.map((r) => (
              <div key={r.id} className="group relative">
                <Link href={`/app/resume/${r.id}`} className="relative block overflow-hidden rounded-xl ring-1 ring-line transition group-hover:-translate-y-1 group-hover:shadow-xl">
                  <div className="absolute left-2 top-2 z-10 flex gap-1">
                    {r.id === masterId && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">
                        <Star className="size-3" /> Master
                      </span>
                    )}
                    {shares[r.id]?.views ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        <Eye className="size-3" /> {shares[r.id].views}
                      </span>
                    ) : null}
                  </div>
                  <div className="h-[296px] overflow-hidden bg-white">
                    <ScaledResume resume={r} scale={0.28} />
                  </div>
                </Link>
                <PreviewButton
                  resume={r}
                  onApply={(template) => updateDesign(r.id, { template })}
                  className="absolute inset-x-3 top-[244px] z-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-ink/85 py-2 text-xs font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
                >
                  <Eye className="size-3.5" /> Preview
                </PreviewButton>
                <div className="mt-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{r.title}</div>
                    <div className="text-xs text-muted">
                      {r.targetJob?.company ? <Badge tone="brand" className="mr-1">{r.targetJob.company}</Badge> : null}
                      Edited {timeAgo(r.updatedAt)}
                    </div>
                  </div>
                  <div className="relative">
                    <button onClick={() => setMenu(menu === r.id ? null : r.id)} className="grid size-7 place-items-center rounded-lg hover:bg-paper-2" aria-label="More">
                      <MoreHorizontal className="size-4" />
                    </button>
                    {menu === r.id && (
                      <div className="absolute right-0 z-10 mt-1 w-48 rounded-xl border border-line bg-white p-1 shadow-xl" onMouseLeave={() => setMenu(null)}>
                        {r.id !== masterId && (
                          <button
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2"
                            onClick={() => {
                              updateProfile({ defaultResumeId: r.id });
                              setMenu(null);
                            }}
                          >
                            <Star className="size-4" /> Make master CV
                          </button>
                        )}
                        <button
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-paper-2"
                          onClick={() => {
                            setMenu(null);
                            try {
                              const id = duplicateResume(r.id);
                              if (id) router.push(`/app/resume/${id}`);
                            } catch {
                              /* free limit — upgrade dialog shown */
                            }
                          }}
                        >
                          <Copy className="size-4" /> Duplicate
                        </button>
                        <button
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-rose-600 hover:bg-rose-50"
                          onClick={() => {
                            if (confirm(`Delete “${r.title}”?`)) deleteResume(r.id);
                            setMenu(null);
                          }}
                        >
                          <Trash2 className="size-4" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {letters.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Cover letters</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {letters.map((l) => (
              <div key={l.id} className="group relative rounded-2xl border border-line bg-white p-5 transition hover:shadow-lg">
                <Link href={`/app/letter/${l.id}`} className="block">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg bg-brand/10 text-brand">
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{l.title}</div>
                      <div className="text-xs text-muted">
                        {l.role || "Role"} · edited {timeAgo(l.updatedAt)}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm text-muted">{l.body || "Empty letter — open to generate."}</p>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-3 top-3 opacity-0 group-hover:opacity-100"
                  onClick={() => confirm("Delete this letter?") && deleteLetter(l.id)}
                  aria-label="Delete letter"
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
