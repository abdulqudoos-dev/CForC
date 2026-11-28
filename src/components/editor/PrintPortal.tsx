"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Renders children into a body-level node that is the only thing printed. */
export function PrintPortal({ children, size }: { children: ReactNode; size: "A4" | "letter" }) {
  const [el] = useState<HTMLElement | null>(() => {
    if (typeof document === "undefined") return null;
    const node = document.createElement("div");
    node.id = "print-portal";
    return node;
  });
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
