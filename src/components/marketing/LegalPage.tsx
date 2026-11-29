import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

const PAGES = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund", label: "Refund Policy" },
];

export function LegalPage({ title, intro, sections, current }: { title: string; intro: ReactNode; sections: LegalSection[]; current: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1" aria-label="Policies">
            {PAGES.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition ${current === p.href ? "bg-ink text-white" : "text-ink-2 hover:bg-paper-2"}`}
              >
                {p.label}
              </Link>
            ))}
          </nav>
          <div className="mt-6 hidden border-t border-line pt-4 lg:block">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">On this page</div>
            <ol className="space-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted hover:text-ink">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </aside>
        <article className="legal max-w-3xl">
          <h1 className="font-display text-5xl tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted">Last updated: {LEGAL.updated}</p>
          <div className="mt-6 text-[16px] leading-relaxed text-ink-2">{intro}</div>
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2>
                {i + 1}. {s.title}
              </h2>
              {s.body}
            </section>
          ))}
          <div className="mt-12 rounded-2xl border border-line bg-white p-5 text-sm">
            Questions about this policy? Email{" "}
            <a href={`mailto:${LEGAL.email}`} className="font-medium text-brand">
              {LEGAL.email}
            </a>
            {LEGAL.address && <> or write to {LEGAL.address}</>}.
          </div>
        </article>
      </div>
    </div>
  );
}
