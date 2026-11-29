import Link from "next/link";
import { Logo } from "../Logo";

const COLS = [
  {
    title: "Product",
    links: [
      ["AI CV builder", "/app/new"],
      ["Cover letter generator", "/cover-letter-generator"],
      ["ATS resume checker", "/ats-resume-checker"],
      ["CV templates", "/templates"],
      ["Job tracker", "/app/jobs"],
      ["LinkedIn profile writer", "/app/linkedin"],
      ["Chrome extension", "/app/extension"],
    ],
  },
  {
    title: "Formats",
    links: [
      ["US resume", "/templates#us"],
      ["UK CV", "/templates#uk"],
      ["Europass-style CV", "/templates#eu"],
      ["Gulf / Middle East CV", "/templates#gulf"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Pricing", "/pricing"],
      ["How the AI works", "/#truth-lock"],
      ["FAQ", "/#faq"],
      ["Terms of Service", "/terms"],
      ["Privacy Policy", "/privacy"],
      ["Refund Policy", "/refund"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">
            The AI CV and cover letter studio that keeps you specific — and truthful. 3 CVs free, then from $12/month. Cancel anytime.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{c.title}</div>
            <ul className="space-y-2">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-ink-2 hover:text-brand">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:px-6">
          <span>© 2026 CForC. Built for job seekers.</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link href="/refund" className="hover:text-ink">
              Refunds
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
