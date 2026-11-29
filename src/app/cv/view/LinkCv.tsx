"use client";

import { useEffect, useState } from "react";
import type { Resume } from "@/lib/types";
import { inflate } from "@/lib/client/share";
import { PublicCv } from "@/components/resume/PublicCv";

/** Renders a CV carried entirely in the URL hash (no server storage needed). */
export function LinkCv() {
  const [state, setState] = useState<{ resume: Resume | null; error: boolean }>({ resume: null, error: false });
  useEffect(() => {
    const hash = location.hash.slice(1);
    if (!hash) {
      queueMicrotask(() => setState({ resume: null, error: true }));
      return;
    }
    inflate(hash)
      .then((t) => setState({ resume: { ...JSON.parse(t), id: "link" } as Resume, error: false }))
      .catch(() => setState({ resume: null, error: true }));
  }, []);
  if (state.error) return <div className="grid min-h-screen place-items-center text-sm text-muted">This CV link is incomplete or broken.</div>;
  if (!state.resume) return <div className="grid min-h-screen place-items-center text-sm text-muted">Loading CV…</div>;
  return <PublicCv resume={state.resume} />;
}
