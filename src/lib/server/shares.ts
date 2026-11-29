import "server-only";
import { createHash, randomBytes } from "node:crypto";

/**
 * Storage for public CV links and their view counts.
 *  - Supabase (REST, service role) when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 *  - In-memory store in local development (resets on restart).
 *  - Otherwise unavailable: the client falls back to a self-contained link without view tracking.
 * Owners prove ownership with a random token; only its SHA-256 hash is stored.
 */

export interface SharedCv {
  id: string;
  data: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface ShareStats {
  views: number;
  lastViewedAt: string | null;
  recent: string[];
}

interface Store {
  create(data: unknown): Promise<{ id: string; token: string }>;
  get(id: string): Promise<SharedCv | null>;
  update(id: string, token: string, data: unknown): Promise<boolean>;
  remove(id: string, token: string): Promise<boolean>;
  recordView(id: string, referrer: string): Promise<void>;
  stats(id: string, token: string): Promise<ShareStats | null>;
}

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const newId = () => randomBytes(6).toString("base64url");
const newToken = () => randomBytes(24).toString("base64url");

/* ------------------------------- memory -------------------------------- */

type MemRow = SharedCv & { tokenHash: string; views: string[] };
const g = globalThis as unknown as { __cforcShares?: Map<string, MemRow> };
const mem = (g.__cforcShares ??= new Map());

const memoryStore: Store = {
  async create(data) {
    const id = newId();
    const token = newToken();
    const now = new Date().toISOString();
    mem.set(id, { id, data, createdAt: now, updatedAt: now, tokenHash: hash(token), views: [] });
    return { id, token };
  },
  async get(id) {
    const r = mem.get(id);
    return r ? { id: r.id, data: r.data, createdAt: r.createdAt, updatedAt: r.updatedAt } : null;
  },
  async update(id, token, data) {
    const r = mem.get(id);
    if (!r || r.tokenHash !== hash(token)) return false;
    r.data = data;
    r.updatedAt = new Date().toISOString();
    return true;
  },
  async remove(id, token) {
    const r = mem.get(id);
    if (!r || r.tokenHash !== hash(token)) return false;
    mem.delete(id);
    return true;
  },
  async recordView(id) {
    mem.get(id)?.views.unshift(new Date().toISOString());
  },
  async stats(id, token) {
    const r = mem.get(id);
    if (!r || r.tokenHash !== hash(token)) return null;
    return { views: r.views.length, lastViewedAt: r.views[0] ?? null, recent: r.views.slice(0, 20) };
  },
};

/* ------------------------------ supabase ------------------------------- */

function supabaseStore(url: string, key: string): Store {
  const base = `${url.replace(/\/$/, "")}/rest/v1`;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const req = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(`${base}${path}`, { ...init, headers: { ...headers, ...(init.headers || {}) }, cache: "no-store" });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    return res;
  };
  const owned = async (id: string, token: string) => {
    const res = await req(`/shared_cvs?id=eq.${encodeURIComponent(id)}&token_hash=eq.${hash(token)}&select=id`);
    return ((await res.json()) as unknown[]).length > 0;
  };
  return {
    async create(data) {
      const id = newId();
      const token = newToken();
      await req("/shared_cvs", { method: "POST", body: JSON.stringify({ id, data, token_hash: hash(token) }) });
      return { id, token };
    },
    async get(id) {
      const res = await req(`/shared_cvs?id=eq.${encodeURIComponent(id)}&select=id,data,created_at,updated_at`);
      const rows = (await res.json()) as { id: string; data: unknown; created_at: string; updated_at: string }[];
      const r = rows[0];
      return r ? { id: r.id, data: r.data, createdAt: r.created_at, updatedAt: r.updated_at } : null;
    },
    async update(id, token, data) {
      if (!(await owned(id, token))) return false;
      await req(`/shared_cvs?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ data, updated_at: new Date().toISOString() }),
      });
      return true;
    },
    async remove(id, token) {
      if (!(await owned(id, token))) return false;
      await req(`/shared_cvs?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
      return true;
    },
    async recordView(id, referrer) {
      await req("/shared_cv_views", { method: "POST", body: JSON.stringify({ cv_id: id, referrer: referrer.slice(0, 300) }) });
    },
    async stats(id, token) {
      if (!(await owned(id, token))) return null;
      const res = await req(`/shared_cv_views?cv_id=eq.${encodeURIComponent(id)}&select=viewed_at&order=viewed_at.desc&limit=20`, {
        headers: { Prefer: "count=exact" },
      });
      const rows = (await res.json()) as { viewed_at: string }[];
      const total = Number(res.headers.get("content-range")?.split("/")[1] ?? rows.length);
      return { views: total, lastViewedAt: rows[0]?.viewed_at ?? null, recent: rows.map((r) => r.viewed_at) };
    },
  };
}

export function shareStore(): Store | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return supabaseStore(url, key);
  if (process.env.NODE_ENV !== "production" || process.env.SHARE_STORE === "memory") return memoryStore;
  return null;
}

/* ------------------- Supabase public functions (publishable key) ------------------- */

const PUB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const PUB_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

async function rpc(fn: string, args: Record<string, unknown>) {
  if (!PUB_URL || !PUB_KEY) return null;
  const res = await fetch(`${PUB_URL.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: PUB_KEY, Authorization: `Bearer ${PUB_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${fn} ${res.status}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/** A shared CV by id: Supabase first (signed-in users' links), then the optional server store. */
export async function getSharedCv(id: string): Promise<unknown | null> {
  const fromCloud = await rpc("get_shared_cv", { p_id: id }).catch(() => null);
  if (fromCloud) return fromCloud;
  const store = shareStore();
  const row = store ? await store.get(id).catch(() => null) : null;
  return row?.data ?? null;
}

export async function recordSharedView(id: string, referrer: string) {
  if (PUB_URL && PUB_KEY) {
    try {
      await rpc("record_cv_view", { p_id: id, p_referrer: referrer || null });
    } catch (e) {
      console.error("[share view]", e);
    }
  }
  const store = shareStore();
  if (store && (await store.get(id).catch(() => null))) await store.recordView(id, referrer).catch(() => {});
}
