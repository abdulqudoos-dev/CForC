import type { Metadata } from "next";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/app/DynamicMarker";
import { ResumeClient } from "./Client";

export const metadata: Metadata = { title: "CV editor" };

export default function Page() {
  return (
    <>
      <DynamicMarker />
      <Suspense>
        <ResumeClient />
      </Suspense>
    </>
  );
}
