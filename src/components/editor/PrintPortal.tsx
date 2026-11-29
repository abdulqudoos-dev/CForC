"use client";

import { useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

/** Renders children into a body-level node that is the only thing printed. */
export function PrintPortal({ children, size }: { children: ReactNode; size: "A4" | "letter" }) {
  // false during SSR and hydration, true afterwards — keeps server and client markup identical.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const el = useMemo(() => {
    if (!mounted) return null;
    const node = document.createElement("div");
    node.id = "print-portal";
    return node;
  }, [mounted]);
  useEffect(() => {
    if (!el) return;
    document.body.appendChild(el);
    return () => el.remove();
  }, [el]);
  if (!el) return null;
  return createPortal(
    <>
      <style>{`@page { size: ${size}; margin: 0; }`}</style>
      {children}
    </>,
    el,
  );
}
