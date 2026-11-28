"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, KanbanSquare, LayoutGrid, Plus } from "lucide-react";
import { Logo } from "../Logo";
import { buttonClass } from "../ui";
import { useHydrated } from "@/lib/store";
import { ProviderBadge } from "./ProviderBadge";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/app", label: "Documents", icon: LayoutGrid },
  { href: "/app/tracker", label: "Tracker", icon: KanbanSquare },
];

/** Top bar for dashboard-style pages (editors render their own full-screen chrome). */
export function AppTopBar() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo href="/" />
        <nav className="ml-4 flex items-center gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition",
                path === l.href ? "bg-white text-ink shadow-sm ring-1 ring-line" : "text-muted hover:text-ink",
              )}
            >
              <l.icon className="size-4" />
              <span className="hidden sm:inline">{l.label}</span>
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ProviderBadge />
          <Link href="/app/new" className={buttonClass("primary", "sm")}>
            <Plus /> New
          </Link>
        </div>
      </div>
    </header>
  );
}

export function HydrationGate({ children }: { children: React.ReactNode }) {
  const ready = useHydrated();
  if (!ready)
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex items-center gap-3 text-sm text-muted">
          <FileText className="size-4 animate-pulse" /> Loading your documents…
        </div>
      </div>
    );
  return <>{children}</>;
}
