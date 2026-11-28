"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { keywordMatch } from "@/lib/analysis";
import { Badge, buttonClass, ScoreRing, Textarea } from "@/components/ui";

export function AtsCheckerTool() {
  const [cv, setCv] = useState("");
  const [jd, setJd] = useState("");
  const result = useMemo(() => (cv.length > 80 && jd.length > 80 ? keywordMatch(cv, jd) : null), [cv, jd]);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr_340px]">
      <div>
        <div className="mb-2 text-sm font-medium">Your CV (paste text)</div>
        <Textarea rows={14} value={cv} onChange={(e) => setCv(e.target.value)} placeholder="Paste the text of your CV here…" />
      </div>
      <div>
        <div className="mb-2 text-sm font-medium">Job description</div>
        <Textarea rows={14} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job post here…" />
      </div>
      <div className="rounded-3xl border border-line bg-white p-6">
        {result ? (
          <>
            <div className="flex items-center gap-4">
              <ScoreRing score={result.score} size={76} label="match" />
              <div>
                <div className="font-semibold">Keyword match</div>
                <div className="text-sm text-muted">
                  {result.matched.length} of {result.keywords.length} key terms found
                </div>
              </div>
            </div>
            <div className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted">Missing</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.missing.slice(0, 14).map((k) => (
                <Badge key={k} tone="rose"><X className="size-3" />{k}</Badge>
              ))}
            </div>
            <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Found</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.matched.slice(0, 14).map((k) => (
                <Badge key={k} tone="green"><Check className="size-3" />{k}</Badge>
              ))}
            </div>
            <Link href="/app/new?mode=upload" className={buttonClass("brand", "md", "mt-6 w-full")}>
              Fix it with AI <ArrowRight />
            </Link>
          </>
        ) : (
          <div className="grid h-full place-items-center text-center text-sm text-muted">
            Paste both your CV and the job description to see your match.
          </div>
        )}
      </div>
    </div>
  );
}
