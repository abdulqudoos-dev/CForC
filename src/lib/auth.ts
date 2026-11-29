"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase/client";
import { startSync, stopSync } from "./sync";
import { useHydrated, useStore } from "./store";

type AuthState = { user: User | null; ready: boolean };
/** What the server rendered. Hydration must use this exact value, even if auth resolves mid-hydration. */
const SERVER_STATE: AuthState = { user: null, ready: false };
let state: AuthState = SERVER_STATE;
const listeners = new Set<() => void>();
let started = false;

function set(next: AuthState) {
  state = next;
  listeners.forEach((l) => l());
}

function ensureListening() {
  if (started) return;
  started = true;
  const sb = supabase();
  if (!sb) {
    set({ user: null, ready: true });
    return;
  }
  void sb.auth.getUser().then(({ data }) => set({ user: data.user ?? null, ready: true }));
  sb.auth.onAuthStateChange((_event, session) => set({ user: session?.user ?? null, ready: true }));
}

export function useAuth(): AuthState {
  const snap = useSyncExternalStore(
    (cb) => {
      ensureListening();
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => SERVER_STATE,
  );
  return snap;
}

/** Starts cloud sync once the local store is loaded and a user is signed in. */
export function AuthSync() {
  const hydrated = useHydrated();
  const { user, ready } = useAuth();
  useEffect(() => {
    if (!hydrated || !ready) return;
    if (user) void startSync(user);
    else {
      stopSync();
      if (useStore.getState().sync !== "local") useStore.setState({ sync: "local" });
    }
  }, [hydrated, ready, user]);
  return null;
}
