import type { Metadata } from "next";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/app/DynamicMarker";
import { LetterClient } from "./Client";

export const metadata: Metadata = { title: "Cover letter editor" };

export default function Page() {
  return (
    <>
      <DynamicMarker />
      <Suspense>
        <LetterClient />
      </Suspense>
    </>
  );
}
