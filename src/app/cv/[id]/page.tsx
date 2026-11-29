import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getSharedCv } from "@/lib/server/shares";
import { PublicCv } from "@/components/resume/PublicCv";
import { DynamicMarker } from "@/components/app/DynamicMarker";
import type { Resume } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shared CV",
  robots: { index: false, follow: false },
};

async function SharedCv({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getSharedCv(id);
  if (!data) notFound();
  const resume = { ...(data as Omit<Resume, "id">), id } as Resume;
  return <PublicCv resume={resume} shareId={id} />;
}

export default function Page({ params }: PageProps<"/cv/[id]">) {
  return (
    <>
      <DynamicMarker />
      <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-muted">Loading CV…</div>}>
        <SharedCv params={params} />
      </Suspense>
    </>
  );
}
