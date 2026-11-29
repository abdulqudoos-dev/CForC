"use client";

import type { Resume, ShareInfo } from "../types";

/** What gets published: the CV as displayed, nothing else from the account. */
export function publicSnapshot(r: Resume) {
  const { id: _id, targetJob: _t, createdAt: _c, ...rest } = r;
  void _id;
  void _t;
  void _c;
  return rest;
}

async function deflate(text: string) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const buf = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function inflate(b64: string) {
  const bin = atob(b64.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Response(stream).text();
}

export async function createShare(r: Resume): Promise<ShareInfo> {
  const now = Date.now();
  const res = await fetch("/api/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume: publicSnapshot(r) }),
  });
  if (res.ok) {
    const { id, token } = await res.json();
    return { id, token, mode: "tracked", url: `${location.origin}/cv/${id}`, createdAt: now, syncedAt: now, views: 0, lastViewedAt: null, seenViews: 0 };
  }
  if (res.status !== 503) throw new Error((await res.json().catch(() => ({}))).error || "Could not create link");
  // No server storage configured: self-contained link (works anywhere, no view tracking).
  const data = await deflate(JSON.stringify(publicSnapshot(r)));
  return { id: "", token: "", mode: "link", url: `${location.origin}/cv/view#${data}`, createdAt: now, syncedAt: now, views: 0, lastViewedAt: null, seenViews: 0 };
}

export async function syncShare(r: Resume, s: ShareInfo): Promise<ShareInfo> {
  if (s.mode === "link") {
    const data = await deflate(JSON.stringify(publicSnapshot(r)));
    return { ...s, url: `${location.origin}/cv/view#${data}`, syncedAt: Date.now() };
  }
  const res = await fetch(`/api/share/${s.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: s.token, resume: publicSnapshot(r) }),
  });
  if (!res.ok) throw new Error("Could not update the link");
  return { ...s, syncedAt: Date.now() };
}

export async function deleteShare(s: ShareInfo) {
  if (s.mode !== "tracked") return;
  await fetch(`/api/share/${s.id}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: s.token }) });
}

export async function fetchStats(s: ShareInfo): Promise<{ views: number; lastViewedAt: string | null } | null> {
  if (s.mode !== "tracked") return null;
  const res = await fetch(`/api/share/${s.id}/stats?token=${encodeURIComponent(s.token)}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}
