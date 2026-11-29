"use client";

import { PlanLimitError, useStore } from "../store";
import { api } from "./api";
import { contentOf } from "../sample";
import { masterResume } from "../profile";
import type { JobApplication, MessageKind, Resume } from "../types";

const S = () => useStore.getState();
const jobOf = (id: string) => {
  const j = S().jobs.find((x) => x.id === id);
  if (!j) throw new Error("Job not found");
  return j;
};

export function baseResume(job: JobApplication): Resume | null {
  const { resumes, profile } = S();
  return resumes.find((r) => r.id === job.resumeId) ?? masterResume(resumes, profile);
}

/** The CV that goes with this application: the tailored copy if there is one. */
export function applicationResume(job: JobApplication): Resume | null {
  return S().resumes.find((r) => r.id === job.tailoredResumeId) ?? baseResume(job);
}

/** Best-effort company / role from pasted text so the user rarely types them. */
export function guessJobMeta(jd: string): { role: string; company: string } {
  const text = jd.trim();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const field = (re: RegExp) => text.match(re)?.[1]?.trim() ?? "";
  let role = field(/^(?:job title|title|position|role)\s*[:\-–]\s*(.+)$/im);
  if (!role && lines[0] && lines[0].length < 70 && !/[.!?]$/.test(lines[0])) role = lines[0];
  let company = field(/^(?:company|employer|organisation|organization)\s*[:\-–]\s*(.+)$/im);
  if (!company) company = field(/\babout ([A-Z][\w&.'\- ]{1,40}?)\s*(?:\n|:)/);
  if (!company) company = field(/\b([A-Z][\w&.'\-]{1,30}(?: [A-Z][\w&.'\-]{1,30})?) is (?:hiring|looking for|seeking)/);
  if (!company) company = field(/\bjoin ([A-Z][\w&.'\-]{1,30}(?: [A-Z][\w&.'\-]{1,30})?)(?:[,.!\s]| as)/);
  return { role: role.slice(0, 100), company: company.slice(0, 80) };
}

export async function tailorForJob(jobId: string) {
  const job = jobOf(jobId);
  const base = baseResume(job);
  if (!base) throw new Error("Add a CV first — it's what everything is built from.");
  if (job.description.trim().length < 40) throw new Error("Paste the job description first.");
  const hasCopy = !!job.tailoredResumeId && S().resumes.some((r) => r.id === job.tailoredResumeId);
  // A new tailored copy uses a CV slot; check before spending an AI call.
  if (!hasCopy && !S().canCreateCv()) throw new PlanLimitError();
  const { data } = await api.tailor({ resume: contentOf(base), jobDescription: job.description, company: job.company, role: job.role });
  const st = S();
  const targetJob = { company: job.company, role: job.role, description: job.description };
  let id = job.tailoredResumeId && st.resumes.some((r) => r.id === job.tailoredResumeId) ? job.tailoredResumeId : null;
  if (id) {
    st.setResumeContent(id, data.updatedResume);
    st.updateResume(id, { targetJob });
  } else {
    id = st.createResume(data.updatedResume, `${base.basics.name || "CV"} — ${job.company || job.role || "tailored"}`, base.design);
    S().updateResume(id, { targetJob });
  }
  S().updateJob(jobId, { resumeId: base.id, tailoredResumeId: id, fit: data.fit, fitScore: data.fit.score, unsupported: data.unsupported });
  return data;
}

export async function letterForJob(jobId: string, opts: { tone?: "warm" | "confident" | "formal" | "concise"; length?: "short" | "standard" } = {}) {
  const job = jobOf(jobId);
  const cv = applicationResume(job);
  if (!cv) throw new Error("Add a CV first.");
  const existing = S().letters.find((l) => l.id === job.coverLetterId);
  const tone = opts.tone ?? existing?.tone ?? "warm";
  const length = opts.length ?? existing?.length ?? "standard";
  const { data } = await api.coverLetter({
    resume: contentOf(cv),
    company: job.company,
    role: job.role,
    hiringManager: job.contactName,
    jobDescription: job.description,
    tone,
    length,
  });
  if (existing) {
    S().updateLetter(existing.id, { body: data.body, resumeId: cv.id, tone, length, company: job.company, role: job.role, hiringManager: job.contactName });
  } else {
    const id = S().createLetter({
      resumeId: cv.id,
      company: job.company,
      role: job.role,
      jobDescription: job.description,
      hiringManager: job.contactName,
      tone,
      length,
      body: data.body,
      title: `Cover letter — ${job.company || job.role || "job"}`,
    });
    S().updateJob(jobId, { coverLetterId: id });
  }
  return data;
}

export async function messagesForJob(jobId: string, instruction = "") {
  const job = jobOf(jobId);
  const cv = applicationResume(job);
  if (!cv) throw new Error("Add a CV first.");
  const { data } = await api.messages({
    resume: contentOf(cv),
    company: job.company,
    role: job.role,
    jobDescription: job.description,
    contactName: job.contactName,
    contactRole: job.contactRole,
    instruction,
  });
  const messages: JobApplication["messages"] = {};
  (Object.keys(data) as MessageKind[]).forEach((k) => (messages[k] = data[k]));
  S().updateJob(jobId, { messages });
  return data;
}

export type KitStep = "cv" | "letter" | "messages";

/** Tailor first (letter & messages use the tailored CV), then the rest in parallel. */
export async function prepareEverything(jobId: string, onStep: (step: KitStep, state: "running" | "done" | "error", err?: string) => void) {
  const step = async (s: KitStep, fn: () => Promise<unknown>) => {
    onStep(s, "running");
    try {
      await fn();
      onStep(s, "done");
    } catch (e) {
      onStep(s, "error", e instanceof Error ? e.message : "Failed");
      throw e;
    }
  };
  await step("cv", () => tailorForJob(jobId));
  await Promise.allSettled([step("letter", () => letterForJob(jobId)), step("messages", () => messagesForJob(jobId))]);
}
