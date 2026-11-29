"use client";

import Link from "next/link";
import { Puzzle } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { NewJobForm } from "@/components/app/NewJobForm";

export default function NewJobPage() {
  return (
    <AppPage title="New application">
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">New application</h1>
        <p className="mt-2 text-muted">Paste the job ad. Everything you need to apply ends up on one page.</p>
        <NewJobForm autoFocus className="mt-6" />
        <Link href="/app/extension" className="mt-4 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
          <Puzzle className="size-4" /> Save jobs from LinkedIn, Indeed or Workday in one click with the Chrome extension
        </Link>
      </main>
    </AppPage>
  );
}
