"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, FileText, Home, Plus, Puzzle, UserRound } from "lucide-react";
import { LinkedinIcon } from "../icons";
import { Logo } from "../Logo";
import { buttonClass } from "../ui";
import { useHydrated } from "@/lib/store";
import { ProviderBadge } from "./ProviderBadge";
import { QuickInfo } from "./QuickInfo";
import { AccountMenu, PlanMeter, SyncBadge } from "./Account";
import { UpgradeButton } from "./Upgrade";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/app", label: "Home", icon: Home, exact: true },
  { href: "/app/jobs", label: "Jobs", icon: Briefcase },
  { href: "/app/documents", label: "CVs & letters", short: "Docs", icon: FileText },
  { href: "/app/linkedin", label: "LinkedIn", icon: LinkedinIcon },
  { href: "/app/profile", label: "Profile", icon: UserRound },
];

function useActive() {
  const path = usePathname();
  return (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(`${href}/`));
}

/**
 * Frame for every non-editor page: a calm sidebar on desktop, bottom tabs on
 * mobile, and "My info" + "New job" always one click away.
 */
export function AppFrame({ children, title, actions }: { children: React.ReactNode; title?: string; actions?: React.ReactNode }) {
  const active = useActive();
  return (
    <div className="min-h-screen bg-paper lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white/70 px-3 py-4 backdrop-blur lg:flex">
        <div className="px-2">
          <Logo href="/" />
        </div>
        <Link href="/app/jobs/new" className={buttonClass("brand", "md", "mt-6 w-full")}>
          <Plus /> New application
        </Link>
        <nav className="mt-6 space-y-0.5">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active(n.href, n.exact) ? "bg-ink text-white" : "text-ink-2 hover:bg-paper-2",
              )}
            >
              <n.icon className="size-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-0.5">
          <Link
            href="/app/extension"
            className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition", active("/app/extension") ? "bg-paper-2 text-ink" : "text-muted hover:bg-paper-2 hover:text-ink")}
          >
            <Puzzle className="size-4" /> Chrome extension
          </Link>
          <div className="space-y-2 px-1 pt-2">
            <PlanMeter />
            <div className="flex items-center justify-between px-2">
              <ProviderBadge className="!inline-flex" />
              <SyncBadge />
            </div>
            <AccountMenu />
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <div className="lg:hidden">
            <Logo href="/" />
          </div>
          {title && <h1 className="hidden text-[15px] font-semibold lg:block">{title}</h1>}
          <div className="ml-auto flex items-center gap-2">
            <SyncBadge className="lg:hidden" />
            <UpgradeButton />
            {actions}
            <QuickInfo />
            <Link href="/app/jobs/new" className={buttonClass("brand", "sm", "lg:hidden")}>
              <Plus /> <span className="hidden sm:inline">New application</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="pb-24 lg:pb-0">{children}</div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/95 backdrop-blur lg:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[10.5px] font-medium", active(n.href, n.exact) ? "text-brand" : "text-muted")}>
            <n.icon className="size-5" />
            {n.short ?? n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function HydrationGate({ children }: { children: React.ReactNode }) {
  const ready = useHydrated();
  if (!ready)
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex items-center gap-3 text-sm text-muted">
          <FileText className="size-4 animate-pulse" /> Loading…
        </div>
      </div>
    );
  return <>{children}</>;
}

/** Page wrapper: frame + hydration gate. */
export function AppPage({ children, title, actions }: { children: React.ReactNode; title?: string; actions?: React.ReactNode }) {
  return (
    <AppFrame title={title} actions={actions}>
      <HydrationGate>{children}</HydrationGate>
    </AppFrame>
  );
}
