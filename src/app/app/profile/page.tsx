"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Brain, Briefcase, Download, Link2, Plus, ShieldCheck, Star, Trash2, UserRound } from "lucide-react";
import { AppPage } from "@/components/app/AppShell";
import { CopyButton } from "@/components/app/Copy";
import { Button, Input, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import { fillProfileFromResume, masterResume, profileCompleteness } from "@/lib/profile";
import { contentOf } from "@/lib/sample";
import type { Profile } from "@/lib/types";
import { uid } from "@/lib/utils";

export default function ProfilePage() {
  return (
    <AppPage title="Profile">
      <ProfileInner />
    </AppPage>
  );
}

function Card({ icon, title, sub, children }: { icon: ReactNode; title: string; sub: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-paper-2 [&_svg]:size-5">{icon}</span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-muted">{sub}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Input with a copy button inside it — fill once, copy forever. */
function F({ label, k, placeholder, type = "text", className }: { label: string; k: keyof Profile; placeholder?: string; type?: string; className?: string }) {
  const value = useStore((s) => s.profile[k]) as string;
  const update = useStore((s) => s.updateProfile);
  return (
    <label className={className}>
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      <div className="relative">
        <Input type={type} value={value} onChange={(e) => update({ [k]: e.target.value } as Partial<Profile>)} placeholder={placeholder} className="pr-12" />
        {value && <CopyButton text={value} label={`${label} copied`} size="xs" className="absolute right-1.5 top-1/2 -translate-y-1/2" />}
      </div>
    </label>
  );
}

function T({ label, k, placeholder, rows = 4, hint }: { label: string; k: keyof Profile; placeholder?: string; rows?: number; hint?: string }) {
  const value = useStore((s) => s.profile[k]) as string;
  const update = useStore((s) => s.updateProfile);
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
        {label}
        {hint && <span className="font-normal">{hint}</span>}
      </span>
      <Textarea rows={rows} value={value} onChange={(e) => update({ [k]: e.target.value } as Partial<Profile>)} placeholder={placeholder} />
    </label>
  );
}

function ProfileInner() {
  const { profile, updateProfile, resumes } = useStore();
  const [, force] = useState(0);
  const complete = profileCompleteness(profile);
  const master = masterResume(resumes, profile);

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Your profile</h1>
          <p className="mt-1 max-w-xl text-muted">Fill this in once. Copy any detail while applying, autofill forms with the extension, and give the AI the context it needs.</p>
        </div>
        <div className="w-full max-w-[220px]">
          <div className="flex justify-between text-xs text-muted">
            <span>Profile</span>
            <span className="font-medium text-ink">{complete}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-2">
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-emerald-500 transition-all" style={{ width: `${complete}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-muted">Saved automatically</p>
        </div>
      </div>

      {master && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm">
          <Star className="size-4 text-amber-500" />
          <span>
            Master CV: <strong>{master.title}</strong>
          </span>
          <select
            value={profile.defaultResumeId ?? master.id}
            onChange={(e) => updateProfile({ defaultResumeId: e.target.value })}
            className="h-8 rounded-lg border border-line bg-white px-2 text-xs"
            aria-label="Master CV"
          >
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            onClick={() => {
              updateProfile(fillProfileFromResume(profile, contentOf(master)));
              toast.success("Filled empty fields from your CV");
              force((n) => n + 1);
            }}
          >
            <Download /> Fill empty fields from CV
          </Button>
        </div>
      )}

      <Card icon={<UserRound />} title="Basics" sub="Used on every new CV and in your messages.">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Full name" k="name" placeholder="Amira Khan" />
          <F label="Headline" k="headline" placeholder="Senior Product Engineer" />
          <F label="Email" k="email" type="email" placeholder="you@email.com" />
          <F label="Phone" k="phone" type="tel" placeholder="+1 415 555 0142" />
          <F label="Location" k="location" placeholder="San Francisco, CA" />
          <F label="Years of experience" k="yearsExperience" placeholder="7" />
        </div>
      </Card>

      <Card icon={<Link2 />} title="Links" sub="One click to copy from anywhere via “My info”.">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="LinkedIn" k="linkedin" placeholder="linkedin.com/in/you" />
          <F label="GitHub" k="github" placeholder="github.com/you" />
          <F label="Portfolio" k="portfolio" placeholder="you.design" />
          <F label="Website" k="website" placeholder="you.dev" />
        </div>
        <div className="mt-4 space-y-2">
          {profile.links.map((l) => (
            <div key={l.id} className="grid grid-cols-[140px_1fr_auto_auto] items-center gap-2">
              <Input
                value={l.label}
                placeholder="Label"
                onChange={(e) => updateProfile({ links: profile.links.map((x) => (x.id === l.id ? { ...x, label: e.target.value } : x)) })}
              />
              <Input value={l.url} placeholder="https://…" onChange={(e) => updateProfile({ links: profile.links.map((x) => (x.id === l.id ? { ...x, url: e.target.value } : x)) })} />
              <CopyButton text={l.url} label="Link copied" />
              <button
                onClick={() => updateProfile({ links: profile.links.filter((x) => x.id !== l.id) })}
                className="grid size-8 place-items-center rounded-lg text-muted hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove link"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            onClick={() => updateProfile({ links: [...profile.links, { id: uid("ln"), label: "", url: "" }] })}
            className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-medium text-brand hover:bg-brand/5"
          >
            <Plus className="size-4" /> Add another link (Behance, Dribbble, X, Medium…)
          </button>
        </div>
      </Card>

      <Card icon={<Briefcase />} title="Application answers" sub="The questions every form asks. Used by the Chrome extension's autofill too.">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Work authorization / visa" k="workAuthorization" placeholder="US citizen · UK Skilled Worker visa · Need sponsorship" />
          <F label="Notice period / availability" k="noticePeriod" placeholder="4 weeks · Immediately" />
          <F label="Salary expectation" k="salaryExpectation" placeholder="$140–160k base" />
          <F label="Preferred work mode" k="workMode" placeholder="Remote · Hybrid (2 days) · On-site" />
          <F label="Open to relocation" k="relocation" placeholder="Yes, within Europe" className="sm:col-span-2" />
        </div>
      </Card>

      <Card icon={<Brain />} title="Context for the AI" sub="Everything here is sent with every AI request so your CVs, letters and messages get more specific.">
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          The AI treats “extra facts” as true and may use them in your documents — only add things you can back up in an interview.
        </div>
        <div className="space-y-4">
          <T
            label="Extra facts about you"
            k="about"
            rows={5}
            hint="Not on your CV yet"
            placeholder="e.g. Led the migration to Postgres (saved $40k/yr). Mentor at a local bootcamp. Built an internal tool used by 300 support agents. Speak at meetups."
          />
          <T label="Career goals & target roles" k="goals" rows={3} placeholder="e.g. Staff/Principal engineer roles in fintech or climate tech. Want more product ownership. Not interested in agencies." />
          <T label="Style preferences" k="preferences" rows={2} placeholder="e.g. British English. No exclamation marks. Keep it modest. Avoid the word 'passionate'." />
          <T label="A sample of your own writing" k="voiceSample" rows={4} hint="So everything sounds like you" placeholder="Paste an email, a LinkedIn post, or a few paragraphs you wrote…" />
        </div>
      </Card>

      <p className="pb-6 text-center text-xs text-muted">
        Want forms filled in for you?{" "}
        <Link href="/app/extension" className="font-medium text-brand">
          Get the Chrome extension
        </Link>
      </p>
    </main>
  );
}
