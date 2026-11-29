"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { useStore, type Plan } from "./store";
import { supabase } from "./supabase/client";
import { emptyProfile } from "./profile";
import type { ChatMessage, CoverLetter, JobApplication, LinkedInDraft, Profile, Resume, ShareInfo } from "./types";

/**
 * Local-first sync: the app keeps working from the Zustand store (instant UI,
 * offline-friendly) and this module mirrors every change to Supabase.
 *
 * On sign-in it merges the account's rows with what's on this device
 * (newest edit wins), imports guest data the first time, then pushes a diff
 * of each collection ~0.7s after any change.
 */

type Coll = "resumes" | "letters" | "jobs" | "linkedin" | "chats";
const TABLE: Record<Coll, string> = {
  resumes: "resumes",
  letters: "cover_letters",
  jobs: "jobs",
  linkedin: "linkedin_drafts",
  chats: "chats",
};
const COLLS = Object.keys(TABLE) as Coll[];

type State = ReturnType<typeof useStore.getState>;
type Row = { id: string; data: unknown; updated_at: string };

function itemsOf(s: State, c: Coll): Map<string, unknown> {
  switch (c) {
    case "resumes":
      return new Map(s.resumes.filter((r) => !s.blockedCvIds.includes(r.id)).map((r) => [r.id, r]));
    case "letters":
      return new Map(s.letters.map((l) => [l.id, l]));
    case "jobs":
      return new Map(s.jobs.map((j) => [j.id, j]));
    case "linkedin":
      return new Map(Object.entries(s.linkedin));
    case "chats":
      return new Map(Object.entries(s.chats));
  }
}

function stamp(c: Coll, v: unknown): number {
  if (c === "chats") {
    const msgs = v as ChatMessage[];
    return msgs[msgs.length - 1]?.createdAt ?? 0;
  }
  return (v as { updatedAt?: number }).updatedAt ?? 0;
}

/** Premium only counts while premium_until is in the future (null = no end date). */
function effectivePlan(row: { plan?: string; premium_until?: string | null } | null): Plan {
  if (row?.plan !== "premium") return "free";
  return !row.premium_until || Date.parse(row.premium_until) > Date.now() ? "premium" : "free";
}

let sb: SupabaseClient | null = null;
let userId: string | null = null;
let unsub: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;
let again = false;
const synced: Record<Coll, Map<string, string>> = {
  resumes: new Map(),
  letters: new Map(),
  jobs: new Map(),
  linkedin: new Map(),
  chats: new Map(),
};
let syncedProfile = "";

const setSync = (sync: State["sync"]) => useStore.setState({ sync });

async function fetchAll(client: SupabaseClient) {
  const [rows, profile, plan, shares] = await Promise.all([
    Promise.all(COLLS.map((c) => client.from(TABLE[c]).select("id,data,updated_at"))),
    client.from("profiles").select("data").maybeSingle(),
    client.from("user_plans").select("plan,premium_until").maybeSingle(),
    client.from("shared_cvs").select("id,resume_id,created_at,updated_at"),
  ]);
  for (const r of rows) if (r.error) throw r.error;
  if (profile.error) throw profile.error;
  const byColl = Object.fromEntries(COLLS.map((c, i) => [c, (rows[i].data ?? []) as Row[]])) as Record<Coll, Row[]>;
  return {
    byColl,
    profile: (profile.data?.data ?? null) as Partial<Profile> | null,
    plan: effectivePlan(plan.data),
    premiumUntil: (plan.data?.premium_until as string | null) ?? null,
    shares: (shares.data ?? []) as { id: string; resume_id: string | null; created_at: string; updated_at: string }[],
  };
}

export async function startSync(user: User) {
  const client = supabase();
  if (!client) return;
  if (userId === user.id && unsub) return;
  stopSync();
  sb = client;
  userId = user.id;
  setSync("syncing");

  let cloud: Awaited<ReturnType<typeof fetchAll>>;
  try {
    cloud = await fetchAll(client);
  } catch (e) {
    console.error("[sync] load failed", e);
    setSync("error");
    const msg = e instanceof Error ? e.message : String(e);
    if (/relation|schema cache|does not exist|PGRST205/i.test(msg)) {
      toast.error("Database not set up yet", { description: "Run supabase/schema.sql in your Supabase SQL editor, then reload." });
    }
    return;
  }

  const st = useStore.getState();
  // Same user → merge. Guest data → import into the account. Someone else's data → replace.
  const mode = st.ownerId === user.id ? "merge" : st.ownerId === null ? "import" : "replace";

  const merged = {} as Record<Coll, Map<string, unknown>>;
  for (const c of COLLS) {
    const local = mode === "replace" ? new Map<string, unknown>() : itemsOf(st, c);
    const out = new Map<string, unknown>();
    const cloudRows = new Map(cloud.byColl[c].map((r) => [r.id, r.data]));
    for (const [id, data] of cloudRows) {
      const mine = local.get(id);
      out.set(id, mine && stamp(c, mine) > stamp(c, data) ? mine : data);
    }
    for (const [id, data] of local) {
      if (out.has(id)) continue;
      // In merge mode, a local-only item older than our last sync was deleted on another device.
      const blocked = c === "resumes" && st.blockedCvIds.includes(id);
      if (mode === "merge" && st.lastSyncAt && !blocked && stamp(c, data) <= st.lastSyncAt) continue;
      out.set(id, data);
    }
    merged[c] = out;
    synced[c] = new Map([...cloudRows].map(([id, d]) => [id, JSON.stringify(d)]));
  }

  const profile: Profile = {
    ...emptyProfile(),
    ...(mode === "replace" ? {} : st.profile),
    ...(cloud.profile && (mode === "replace" || !st.profile.name) ? cloud.profile : {}),
  };
  syncedProfile = JSON.stringify(cloud.profile ?? {});

  const shares: Record<string, ShareInfo> = mode === "replace" ? {} : { ...st.shares };
  for (const s of cloud.shares) {
    if (!s.resume_id) continue;
    const prev = shares[s.resume_id];
    shares[s.resume_id] = {
      id: s.id,
      token: "",
      mode: "cloud",
      url: `${location.origin}/cv/${s.id}`,
      createdAt: Date.parse(s.created_at),
      syncedAt: Date.parse(s.updated_at),
      views: prev?.id === s.id ? prev.views : 0,
      lastViewedAt: prev?.id === s.id ? prev.lastViewedAt : null,
      seenViews: prev?.id === s.id ? prev.seenViews : 0,
    };
  }

  const byNewest = <T extends { updatedAt: number }>(xs: T[]) => xs.sort((a, b) => b.updatedAt - a.updatedAt);
  useStore.setState({
    ownerId: user.id,
    plan: cloud.plan,
    premiumUntil: cloud.premiumUntil,
    blockedCvIds: mode === "replace" ? [] : st.blockedCvIds,
    resumes: byNewest([...merged.resumes.values()] as Resume[]),
    letters: byNewest([...merged.letters.values()] as CoverLetter[]),
    jobs: byNewest([...merged.jobs.values()] as JobApplication[]),
    linkedin: Object.fromEntries(merged.linkedin) as Record<string, LinkedInDraft>,
    chats: Object.fromEntries(merged.chats) as Record<string, ChatMessage[]>,
    profile,
    shares,
  });

  if (mode === "import" && [...COLLS].some((c) => merged[c].size > synced[c].size)) {
    toast.success("Saved your work to your account", { description: "Everything you made on this device is now synced." });
  }

  await flush();
  unsub = useStore.subscribe((s, prev) => {
    if (
      s.resumes !== prev.resumes ||
      s.letters !== prev.letters ||
      s.jobs !== prev.jobs ||
      s.linkedin !== prev.linkedin ||
      s.chats !== prev.chats ||
      s.profile !== prev.profile ||
      s.plan !== prev.plan
    ) {
      schedule();
    }
  });
}

function schedule(delay = 700) {
  if (timer) clearTimeout(timer);
  setSync("saving");
  timer = setTimeout(() => void flush(), delay);
}

function isLimitError(e: { message?: string; code?: string } | null) {
  return !!e && (/FREE_LIMIT/.test(e.message ?? "") || e.code === "P0001");
}

export async function flush() {
  if (!sb || !userId) return;
  if (flushing) {
    again = true;
    return;
  }
  flushing = true;
  const client = sb;
  const uidNow = userId;
  try {
    const st = useStore.getState();
    // Premium users: retry CVs the free limit blocked earlier.
    if (st.plan === "premium" && st.blockedCvIds.length) useStore.setState({ blockedCvIds: [] });
    const state = useStore.getState();
    const now = new Date().toISOString();

    for (const c of COLLS) {
      const cur = itemsOf(state, c);
      const changed: { id: string; json: string; data: unknown }[] = [];
      for (const [id, data] of cur) {
        const json = JSON.stringify(data);
        if (synced[c].get(id) !== json) changed.push({ id, json, data });
      }
      const removed = [...synced[c].keys()].filter((id) => !cur.has(id) && !(c === "resumes" && state.blockedCvIds.includes(id)));

      if (c === "resumes") {
        // One by one so the free-plan limit only rejects the CVs over the limit.
        const blocked: string[] = [];
        for (const it of changed) {
          const { error } = await client.from("resumes").upsert({ user_id: uidNow, id: it.id, data: it.data, updated_at: now }, { onConflict: "user_id,id" });
          if (isLimitError(error)) blocked.push(it.id);
          else if (error) throw error;
          else synced.resumes.set(it.id, it.json);
        }
        if (blocked.length) {
          useStore.setState((s) => ({ blockedCvIds: [...new Set([...s.blockedCvIds, ...blocked])], upgradeOpen: true }));
        }
      } else if (changed.length) {
        const { error } = await client
          .from(TABLE[c])
          .upsert(
            changed.map((it) => ({ user_id: uidNow, id: it.id, data: it.data, updated_at: now })),
            { onConflict: "user_id,id" },
          );
        if (error) throw error;
        changed.forEach((it) => synced[c].set(it.id, it.json));
      }

      if (removed.length) {
        const { error } = await client.from(TABLE[c]).delete().in("id", removed);
        if (error) throw error;
        removed.forEach((id) => synced[c].delete(id));
      }
    }

    const profileJson = JSON.stringify(state.profile);
    if (profileJson !== syncedProfile) {
      const { error } = await client.from("profiles").upsert({ user_id: uidNow, data: state.profile, updated_at: now }, { onConflict: "user_id" });
      if (error) throw error;
      syncedProfile = profileJson;
    }
    useStore.setState({ sync: "saved", lastSyncAt: Date.now() });
  } catch (e) {
    console.error("[sync] save failed", e);
    setSync(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error");
    // Try again shortly; nothing is lost — it's all still on this device.
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void flush(), 8000);
  } finally {
    flushing = false;
    if (again) {
      again = false;
      schedule(200);
    }
  }
}

export async function refreshPlan(): Promise<Plan | null> {
  if (!sb) return null;
  const { data } = await sb.from("user_plans").select("plan,premium_until").maybeSingle();
  const plan = effectivePlan(data);
  useStore.setState({ plan, premiumUntil: (data?.premium_until as string | null) ?? null });
  return plan;
}

export function stopSync() {
  unsub?.();
  unsub = null;
  if (timer) clearTimeout(timer);
  timer = null;
  sb = null;
  userId = null;
  for (const c of COLLS) synced[c] = new Map();
  syncedProfile = "";
}

/** Sign out and remove this account's data from the device. */
export async function signOutEverywhere() {
  await flush().catch(() => {});
  stopSync();
  await supabase()?.auth.signOut();
  useStore.setState({
    resumes: [],
    letters: [],
    jobs: [],
    chats: {},
    linkedin: {},
    shares: {},
    profile: emptyProfile(),
    ownerId: null,
    plan: "free",
    premiumUntil: null,
    blockedCvIds: [],
    lastSyncAt: 0,
    sync: "local",
  });
}
