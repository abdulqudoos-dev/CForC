"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { HydrationGate } from "@/components/app/AppShell";
import { LetterEditor } from "@/components/editor/LetterEditor";
import { useStore } from "@/lib/store";
import { buttonClass } from "@/components/ui";

export function LetterClient() {
  return (
    <HydrationGate>
      <Suspense>
        <Inner />
      </Suspense>
    </HydrationGate>
  );
}

function Inner() {
  const { id } = useParams<{ id: string }>();
  const letter = useStore((s) => s.letters.find((l) => l.id === id));
  if (!letter)
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-4xl">Letter not found</h1>
          <Link href="/app" className={buttonClass("primary", "md", "mt-6")}>
            Back to documents
          </Link>
        </div>
      </div>
    );
  return <LetterEditor letter={letter} />;
}
