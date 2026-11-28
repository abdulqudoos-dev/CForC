"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useSyncExternalStore } from "react";
import type {
  ChatMessage,
  CoverLetter,
  JobApplication,
  JobStatus,
  Resume,
  ResumeContent,
  ResumeDesign,
} from "./types";
import { newCoverLetter, newResume, normalizeContent } from "./sample";
import { uid } from "./utils";

/**
 * Local-first store. Everything persists to localStorage for now; when
 * Supabase is connected, swap the `storage` adapter (or sync in actions)
 * without touching the components.
 */
interface State {
  resumes: Resume[];
  letters: CoverLetter[];
  jobs: JobApplication[];
  chats: Record<string, ChatMessage[]>;
  /** User's own writing sample used by the "sounds human" rewrite. */
  voiceSample: string;

  createResume: (content: ResumeContent, title?: string, design?: Partial<ResumeDesign>) => string;
  updateResume: (id: string, patch: Partial<Resume>) => void;
  setResumeContent: (id: string, content: ResumeContent) => void;
  updateDesign: (id: string, patch: Partial<ResumeDesign>) => void;
  duplicateResume: (id: string) => string | null;
  deleteResume: (id: string) => void;

  createLetter: (partial?: Partial<CoverLetter>) => string;
  updateLetter: (id: string, patch: Partial<CoverLetter>) => void;
  deleteLetter: (id: string) => void;

  addJob: (partial: Partial<JobApplication>) => string;
  updateJob: (id: string, patch: Partial<JobApplication>) => void;
  moveJob: (id: string, status: JobStatus) => void;
  deleteJob: (id: string) => void;

  pushChat: (docId: string, msg: Omit<ChatMessage, "id" | "createdAt">) => void;
  clearChat: (docId: string) => void;
  setVoiceSample: (s: string) => void;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      resumes: [],
      letters: [],
      jobs: [],
      chats: {},
      voiceSample: "",

      createResume: (content, title, design) => {
        const r = newResume(normalizeContent(content), title, design);
        set((s) => ({ resumes: [r, ...s.resumes] }));
        return r.id;
      },
      updateResume: (id, patch) =>
        set((s) => ({
          resumes: s.resumes.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: Date.now() } : r)),
        })),
      setResumeContent: (id, content) =>
        set((s) => ({
          resumes: s.resumes.map((r) =>
            r.id === id ? { ...r, ...normalizeContent(content), updatedAt: Date.now() } : r,
          ),
        })),
      updateDesign: (id, patch) =>
        set((s) => ({
          resumes: s.resumes.map((r) =>
            r.id === id ? { ...r, design: { ...r.design, ...patch }, updatedAt: Date.now() } : r,
          ),
        })),
      duplicateResume: (id) => {
        const src = get().resumes.find((r) => r.id === id);
        if (!src) return null;
        const now = Date.now();
        const copy: Resume = {
          ...structuredClone(src),
          id: uid("cv"),
          title: `${src.title} (copy)`,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ resumes: [copy, ...s.resumes] }));
        return copy.id;
      },
      deleteResume: (id) =>
        set((s) => {
          const chats = { ...s.chats };
          delete chats[id];
          return { resumes: s.resumes.filter((r) => r.id !== id), chats };
        }),

      createLetter: (partial) => {
        const l = newCoverLetter(partial);
        set((s) => ({ letters: [l, ...s.letters] }));
        return l.id;
      },
      updateLetter: (id, patch) =>
        set((s) => ({
          letters: s.letters.map((l) => (l.id === id ? { ...l, ...patch, updatedAt: Date.now() } : l)),
        })),
      deleteLetter: (id) => set((s) => ({ letters: s.letters.filter((l) => l.id !== id) })),

      addJob: (partial) => {
        const now = Date.now();
        const job: JobApplication = {
          id: uid("job"),
          company: "",
          role: "",
          url: "",
          location: "",
          description: "",
          status: "saved",
          resumeId: null,
          coverLetterId: null,
          notes: "",
          fitScore: null,
          createdAt: now,
          updatedAt: now,
          ...partial,
        };
        set((s) => ({ jobs: [job, ...s.jobs] }));
        return job.id;
      },
      updateJob: (id, patch) =>
        set((s) => ({
          jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch, updatedAt: Date.now() } : j)),
        })),
      moveJob: (id, status) => get().updateJob(id, { status }),
      deleteJob: (id) => set((s) => ({ jobs: s.jobs.filter((j) => j.id !== id) })),

      pushChat: (docId, msg) =>
        set((s) => ({
          chats: {
            ...s.chats,
            [docId]: [...(s.chats[docId] || []), { ...msg, id: uid("m"), createdAt: Date.now() }],
          },
        })),
      clearChat: (docId) =>
        set((s) => {
          const chats = { ...s.chats };
          delete chats[docId];
          return { chats };
        }),
      setVoiceSample: (voiceSample) => set({ voiceSample }),
    }),
    {
      name: "cforc-store-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

/** Rehydrate once on the client and report when ready (avoids SSR mismatch). */
export function useHydrated() {
  const ready = useSyncExternalStore(
    (cb) => useStore.persist.onFinishHydration(cb),
    () => useStore.persist.hasHydrated(),
    () => false,
  );
  useEffect(() => {
    if (!useStore.persist.hasHydrated()) void useStore.persist.rehydrate();
  }, []);
  return ready;
}
