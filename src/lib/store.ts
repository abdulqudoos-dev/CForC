"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useSyncExternalStore } from "react";
import type {
  ChatMessage,
  CoverLetter,
  JobApplication,
  JobStatus,
  LinkedInDraft,
  Profile,
  Resume,
  ResumeContent,
  ResumeDesign,
  ShareInfo,
} from "./types";
import { newCoverLetter, newResume, normalizeContent } from "./sample";
import { emptyProfile, fillBasicsFromProfile, fillProfileFromResume } from "./profile";
import { uid } from "./utils";
import { FREE_CV_LIMIT } from "./supabase/config";

export type Plan = "free" | "premium";
export type SyncStatus = "local" | "syncing" | "saved" | "saving" | "offline" | "error";

export class PlanLimitError extends Error {
  constructor() {
    super(`The free plan includes ${FREE_CV_LIMIT} CVs. Upgrade to Premium for unlimited CVs.`);
    this.name = "PlanLimitError";
  }
}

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
  profile: Profile;
  linkedin: Record<string, LinkedInDraft>;
  shares: Record<string, ShareInfo>;
  /** Supabase user the local data belongs to (null = guest / local-only). */
  ownerId: string | null;
  plan: Plan;
  /** When the current Premium month ends (ISO), if known. */
  premiumUntil: string | null;
  /** Not persisted. */
  sync: SyncStatus;
  upgradeOpen: boolean;
  /** CV ids the database refused (free limit), kept on this device only. */
  blockedCvIds: string[];
  /** When this device last finished a sync (used to tell "deleted elsewhere" from "created offline"). */
  lastSyncAt: number;

  /** True if another CV can be created; otherwise opens the upgrade dialog. */
  canCreateCv: () => boolean;
  setUpgradeOpen: (open: boolean) => void;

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
  updateProfile: (patch: Partial<Profile>) => void;
  saveLinkedIn: (draft: LinkedInDraft) => void;
  setShare: (resumeId: string, share: ShareInfo | null) => void;
}

export function newJob(partial: Partial<JobApplication> = {}): JobApplication {
  const now = Date.now();
  return {
    id: uid("job"),
    company: "",
    role: "",
    url: "",
    location: "",
    description: "",
    status: "saved",
    resumeId: null,
    tailoredResumeId: null,
    coverLetterId: null,
    notes: "",
    fitScore: null,
    fit: null,
    unsupported: [],
    contactName: "",
    contactRole: "",
    contactEmail: "",
    messages: {},
    source: "",
    appliedAt: null,
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      resumes: [],
      letters: [],
      jobs: [],
      chats: {},
      profile: emptyProfile(),
      linkedin: {},
      shares: {},

      ownerId: null,
      plan: "free",
      premiumUntil: null,
      sync: "local",
      upgradeOpen: false,
      blockedCvIds: [],
      lastSyncAt: 0,

      canCreateCv: () => {
        const { ownerId, plan, resumes } = get();
        if (!ownerId || plan === "premium" || resumes.length < FREE_CV_LIMIT) return true;
        set({ upgradeOpen: true });
        return false;
      },
      setUpgradeOpen: (upgradeOpen) => set({ upgradeOpen }),

      createResume: (content, title, design) => {
        if (!get().canCreateCv()) throw new PlanLimitError();
        const { profile, resumes } = get();
        const filled = fillBasicsFromProfile(normalizeContent(content), profile);
        const r = newResume(filled, title, design);
        set((s) => ({
          resumes: [r, ...s.resumes],
          // The first CV seeds the profile, and becomes the master CV.
          profile: {
            ...fillProfileFromResume(s.profile, filled),
            defaultResumeId: s.profile.defaultResumeId ?? (resumes.length === 0 ? r.id : null),
          },
        }));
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
        if (!get().canCreateCv()) throw new PlanLimitError();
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
          const shares = { ...s.shares };
          delete shares[id];
          return {
            resumes: s.resumes.filter((r) => r.id !== id),
            chats,
            shares,
            profile: s.profile.defaultResumeId === id ? { ...s.profile, defaultResumeId: null } : s.profile,
          };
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
        const job = newJob(partial);
        set((s) => ({ jobs: [job, ...s.jobs] }));
        return job.id;
      },
      updateJob: (id, patch) =>
        set((s) => ({
          jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch, updatedAt: Date.now() } : j)),
        })),
      moveJob: (id, status) => {
        const job = get().jobs.find((j) => j.id === id);
        get().updateJob(id, { status, appliedAt: status === "applied" && !job?.appliedAt ? Date.now() : (job?.appliedAt ?? null) });
      },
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
      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      saveLinkedIn: (draft) => set((s) => ({ linkedin: { ...s.linkedin, [draft.resumeId]: draft } })),
      setShare: (resumeId, share) =>
        set((s) => {
          const shares = { ...s.shares };
          if (share) shares[resumeId] = share;
          else delete shares[resumeId];
          return { shares };
        }),
    }),
    {
      name: "cforc-store-v1",
      version: 3,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // Always complete the profile when loading saved data (defensive against partial saves).
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return { ...current, ...p, profile: { ...emptyProfile(), ...(p.profile ?? {}) } };
      },
      // Runtime-only fields are not saved to the device.
      partialize: (s) => {
        const { sync: _sync, upgradeOpen: _u, ...rest } = s;
        void _sync;
        void _u;
        return rest;
      },
      // v1 → v2: profile, LinkedIn drafts, shares and richer jobs.
      migrate: (persisted, version) => {
        const s = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          const voice = typeof s.voiceSample === "string" ? s.voiceSample : "";
          delete s.voiceSample;
          s.profile = { ...emptyProfile(), voiceSample: voice };
          s.linkedin = {};
          s.shares = {};
          s.jobs = ((s.jobs as JobApplication[]) ?? []).map((j) => newJob({ ...j }));
        }
        // Always fill any missing profile fields (defensive against partial saves).
        s.profile = { ...emptyProfile(), ...((s.profile as Partial<Profile>) ?? {}) };
        if (version < 3) {
          // v2 → v3: cover letter templates ("match" keeps letters looking like their CV).
          s.letters = ((s.letters as CoverLetter[]) ?? []).map((l) => ({ ...l, template: l.template ?? "match" }));
        }
        return s as unknown as State;
      },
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
