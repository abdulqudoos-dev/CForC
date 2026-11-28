import type { Resume } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ResumeDocument, pageFor } from "./ResumeDocument";

/** Renders a resume at a fixed scale, clipped to one page. Works on server. */
export function ScaledResume({ resume, scale = 0.4, className, full = false }: { resume: Resume; scale?: number; className?: string; full?: boolean }) {
  const page = pageFor(resume.design.region);
  return (
    <div
      className={cn("relative overflow-hidden bg-white", className)}
      style={{ width: page.w * scale, height: full ? undefined : page.h * scale }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: page.w }}>
        <ResumeDocument resume={resume} />
      </div>
    </div>
  );
}
