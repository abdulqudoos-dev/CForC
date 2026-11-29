"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Link2 } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import { guessJobMeta } from "@/lib/client/kit";
import { cn } from "@/lib/utils";

/** Paste a job ad → one page with CV, cover letter and messages for it. */
export function NewJobForm({ autoFocus, className }: { autoFocus?: boolean; className?: string }) {
  const router = useRouter();
  const addJob = useStore((s) => s.addJob);
  const [jd, setJd] = useState("");
  const [url, setUrl] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const guess = guessJobMeta(jd);

  function go(prepare: boolean) {
    const id = addJob({
      description: jd.trim(),
      url: url.trim(),
      company: company.trim() || guess.company,
      role: role.trim() || guess.role,
      source: "manual",
    });
    router.push(`/app/jobs/${id}${prepare ? "?prepare=1" : ""}`);
  }

  const ready = jd.trim().length >= 40;
  return (
    <div className={cn("rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5", className)}>
      <Textarea
        autoFocus={autoFocus}
        rows={7}
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder="Paste the job description here…"
        className="border-0 bg-paper px-4 py-3 text-[15px] focus:ring-0"
      />
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder={guess.role ? `Role: ${guess.role}` : "Role (optional)"} />
        <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={guess.company ? `Company: ${guess.company}` : "Company (optional)"} />
        <div className="relative">
          <Link2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Job link (optional)" className="pl-9" />
        </div>
      </div>
      <div className="mt-4 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-muted">We&apos;ll tailor your CV, write the cover letter and draft your outreach &amp; follow-up messages.</p>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button variant="ghost" disabled={!ready} onClick={() => go(false)}>
            Just save
          </Button>
          <Button variant="brand" size="lg" disabled={!ready} onClick={() => go(true)} className="flex-1 px-4 sm:flex-none">
            Prepare my application <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
