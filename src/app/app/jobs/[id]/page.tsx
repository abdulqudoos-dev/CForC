import type { Metadata } from "next";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/app/DynamicMarker";
import { JobClient } from "./Client";

export const metadata: Metadata = { title: "Application" };

export default function Page() {
  return (
    <>
      <DynamicMarker />
      <Suspense>
        <JobClient />
      </Suspense>
    </>
  );
}
