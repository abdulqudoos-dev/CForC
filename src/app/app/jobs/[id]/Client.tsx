"use client";

import { useParams } from "next/navigation";
import { AppPage } from "@/components/app/AppShell";
import { JobKit } from "@/components/app/JobKit";

export function JobClient() {
  const { id } = useParams<{ id: string }>();
  return (
    <AppPage title="Application">
      <JobKit jobId={id} />
    </AppPage>
  );
}
