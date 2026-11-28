"use client";

import type {
  ChatLetterResponse,
  ChatResumeResponse,
  CoverLetterResponse,
  ImproveBulletsResponse,
  JobFitOut,
  ResumeContentOut,
  TailorResponse,
} from "../schema";

export type Provider = "anthropic" | "openai" | "demo";

async function post<T>(path: string, body: unknown): Promise<{ data: T; provider: Provider }> {
  const res = await fetch(`/api/ai/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ error: "Bad response from server" }));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

export const api = {
  status: async (): Promise<{ provider: Provider; model: string }> => {
    const res = await fetch("/api/ai/status");
    return res.json();
  },
  parse: (body: { text: string; pdfBase64?: string; source: "pdf" | "docx" | "text" | "linkedin" }) =>
    post<ResumeContentOut>("parse", body),
  generate: (body: { prompt: string; role: string; level: string; region: string }) =>
    post<ResumeContentOut>("generate", body),
  chatResume: (body: {
    message: string;
    history: { role: "user" | "assistant"; content: string }[];
    resume: unknown;
    design?: unknown;
    jobDescription?: string;
  }) => post<ChatResumeResponse>("chat", { kind: "resume", ...body }),
  chatLetter: (body: {
    message: string;
    history: { role: "user" | "assistant"; content: string }[];
    body: string;
    resume: unknown | null;
    company: string;
    role: string;
    jobDescription: string;
  }) => post<ChatLetterResponse>("chat", { kind: "letter", ...body }),
  tailor: (body: { resume: unknown; jobDescription: string; company?: string; role?: string }) =>
    post<TailorResponse>("tailor", body),
  match: (body: { resume: unknown; jobDescription: string }) => post<JobFitOut>("match", body),
  coverLetter: (body: {
    resume: unknown;
    company: string;
    role: string;
    hiringManager: string;
    jobDescription: string;
    companyNotes?: string;
    tone: string;
    length: string;
    voiceSample?: string;
  }) => post<CoverLetterResponse>("cover-letter", body),
  improve: (body: { bullets: string[]; role?: string; company?: string; instruction?: string }) =>
    post<ImproveBulletsResponse>("improve", body),
};
