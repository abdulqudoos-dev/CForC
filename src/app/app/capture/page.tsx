"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { useStore } from "@/lib/store";
import { guessJobMeta } from "@/lib/client/kit";

interface Captured {
  title?: string;
  company?: string;
  location?: string;
  url?: string;
  description?: string;
  source?: string;
}

/** Landing point for the Chrome extension: /app/capture#<json> → a new job. */
export default function CapturePage() {
  return (
    <AppPage title="Saving job">
      <Capture />
    </AppPage>
  );
}

function decode(hash: string): Captured | null {
  try {
    const b64 = hash.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function Capture() {
  const router = useRouter();
  const [error, setError] = useState(false);
  useEffect(() => {
    let saved = "";
    try {
      saved = sessionStorage.getItem("cforc-login-hash") || "";
      sessionStorage.removeItem("cforc-login-hash");
    } catch {}
    const data = decode(location.hash.slice(1) || saved.slice(1));
    if (!data?.description) {
      queueMicrotask(() => setError(true));
      return;
    }
    const st = useStore.getState();
    const existing = data.url ? st.jobs.find((j) => j.url && j.url === data.url) : undefined;
    const guess = guessJobMeta(data.description);
    const id =
      existing?.id ??
      st.addJob({
        role: (data.title || guess.role).slice(0, 120),
        company: (data.company || guess.company).slice(0, 100),
        location: (data.location || "").slice(0, 100),
        url: data.url || "",
        description: data.description.slice(0, 20000),
        source: data.source || "extension",
      });
    history.replaceState(null, "", location.pathname);
    router.replace(`/app/jobs/${id}${existing ? "" : "?prepare=1"}`);
  }, [router]);

  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      {error ? (
        <div>
          <div className="font-semibold">Nothing to save</div>
          <p className="mt-1 text-sm text-muted">Open a job posting and click “Save this job” in the CForC extension.</p>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-muted">
          <Loader2 className="size-5 animate-spin text-brand" /> Saving the job and preparing your application…
        </div>
      )}
    </div>
  );
}
