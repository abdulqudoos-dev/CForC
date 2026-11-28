import Link from "next/link";
import { Logo } from "../Logo";
import { buttonClass } from "../ui";
import { MobileNav } from "./MobileNav";

export const NAV = [
  { href: "/#features", label: "Features" },
  { href: "/templates", label: "Templates" },
  { href: "/cover-letter-generator", label: "Cover letters" },
  { href: "/ats-resume-checker", label: "ATS checker" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-paper/75 backdrop-blur-xl supports-[backdrop-filter]:bg-paper/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm text-ink-2 transition hover:bg-paper-2 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/app" className={buttonClass("ghost", "sm", "hidden sm:inline-flex")}>
            My documents
          </Link>
          <Link href="/app/new" className={buttonClass("primary", "sm")}>
            Build my CV
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
