"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { HydrationGate } from "@/components/app/AppShell";
import { ResumeEditor } from "@/components/editor/ResumeEditor";
import { useStore } from "@/lib/store";
import { buttonClass } from "@/components/ui";

export function ResumeClient() {
  return (
    <HydrationGate>
      <Inner />
    </HydrationGate>
  );
}

function Inner() {
  const { id } = useParams<{ id: string }>();
  const resume = useStore((s) => s.resumes.find((r) => r.id === id));
  if (!resume)
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-4xl">CV not found</h1>
          <p className="mt-2 text-muted">It may have been deleted, or it lives in another browser.</p>
          <Link href="/app" className={buttonClass("primary", "md", "mt-6")}>
            Back to documents
          </Link>
        </div>
      </div>
    );
  return <ResumeEditor resume={resume} />;
}
