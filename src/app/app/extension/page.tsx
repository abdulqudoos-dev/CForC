"use client";

import { Check, Puzzle, ClipboardCheck, FolderOpen, MousePointerClick, RefreshCw, Settings, Wand2 } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { CopyButton } from "@/components/app/Copy";
import { useEffect, useState } from "react";

const STEPS = [
  { icon: FolderOpen, title: "Get the extension folder", body: "It's the extension/ folder in the CForC repository (or the .zip your team shares)." },
  { icon: Puzzle, title: "Load it in Chrome", body: "Open chrome://extensions, switch on Developer mode (top right), click “Load unpacked” and choose the extension folder." },
  { icon: Settings, title: "Connect it to this site", body: "Click the CForC icon in your toolbar, open Settings, and paste this site's address (below)." },
  { icon: RefreshCw, title: "Sync your profile", body: "With this page open, click the extension and press “Sync my profile”. Do it again whenever you update your profile." },
];

const USES = [
  { icon: MousePointerClick, title: "Save a job in one click", body: "On any LinkedIn, Indeed, Workday, Greenhouse or Lever job page, click “Save this job”. It opens here with your tailored CV, cover letter and messages being prepared." },
  { icon: Wand2, title: "Autofill application forms", body: "On an application form, click “Fill this form”. Name, email, phone, links, location and your saved answers are filled in and highlighted. Nothing is submitted — you check and send." },
  { icon: ClipboardCheck, title: "Copy anything", body: "Every detail from your profile is one click to copy from the popup, for the fields autofill can't reach." },
];

export default function ExtensionPage() {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    queueMicrotask(() => setOrigin(location.origin));
  }, []);
  return (
    <AppPage title="Chrome extension">
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Chrome extension</h1>
          <p className="mt-1 max-w-2xl text-muted">Save jobs from any job board in one click, and fill application forms with your details — you always review before you submit.</p>
        </div>
        <section className="grid gap-4 sm:grid-cols-3">
          {USES.map((u) => (
            <div key={u.title} className="rounded-3xl border border-line bg-white p-5">
              <u.icon className="size-5 text-brand" />
              <div className="mt-3 font-semibold">{u.title}</div>
              <p className="mt-1 text-sm text-muted">{u.body}</p>
            </div>
          ))}
        </section>
        <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 className="font-semibold">Install in 2 minutes</h2>
          <ol className="mt-4 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{i + 1}</span>
                <div>
                  <div className="font-medium">{s.title}</div>
                  <p className="text-sm text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex items-center gap-2 rounded-2xl bg-paper p-3">
            <span className="text-xs text-muted">This site&apos;s address</span>
            <code className="min-w-0 flex-1 truncate font-mono text-sm">{origin}</code>
            <CopyButton text={origin} label="Address copied">
              Copy
            </CopyButton>
          </div>
        </section>
        <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
          <div className="flex items-center gap-2 font-semibold">
            <Check className="size-4" /> Privacy
          </div>
          <p className="mt-1">The extension only runs when you click it, on the tab you&apos;re on. It never submits forms, never applies for you, and keeps your profile in Chrome&apos;s local storage.</p>
        </section>
      </main>
    </AppPage>
  );
}
