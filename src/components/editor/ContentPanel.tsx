"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Award,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  HelpCircle,
  Languages,
  Plus,
  Sparkles,
  Trash2,
  User,
  Wrench,
  AlignLeft,
  Check,
  X,
} from "lucide-react";
import type { Resume, SectionKey } from "@/lib/types";
import { Button, Field, Input, Textarea } from "@/components/ui";
import { api } from "@/lib/client/api";
import { cn, uid } from "@/lib/utils";

type Update = (patch: Partial<Resume>) => void;

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

function Section({
  icon,
  title,
  sectionKey,
  resume,
  update,
  children,
  defaultOpen = false,
  count,
}: {
  icon: ReactNode;
  title: string;
  sectionKey?: SectionKey;
  resume: Resume;
  update: Update;
  children: ReactNode;
  defaultOpen?: boolean;
  count?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const hidden = sectionKey ? resume.design.hidden.includes(sectionKey) : false;
  const order = resume.design.sectionOrder;
  const idx = sectionKey ? order.indexOf(sectionKey) : -1;
  return (
    <div className={cn("rounded-2xl border border-line bg-white transition", open && "shadow-sm")}>
      <div className="flex items-center gap-1 pr-2">
        <button onClick={() => setOpen((v) => !v)} className="flex flex-1 items-center gap-3 px-4 py-3.5 text-left">
          <span className={cn("grid size-8 place-items-center rounded-lg bg-paper-2 text-ink-2 [&_svg]:size-4", hidden && "opacity-40")}>{icon}</span>
          <span className={cn("text-[14px] font-semibold", hidden && "text-muted line-through")}>{title}</span>
          {count !== undefined && <span className="rounded-full bg-paper-2 px-1.5 text-[11px] text-muted">{count}</span>}
          <ChevronDown className={cn("ml-auto size-4 text-muted transition", open && "rotate-180")} />
        </button>
        {sectionKey && (
          <div className="flex items-center">
            <IconBtn title="Move section up" disabled={idx <= 0} onClick={() => update({ design: { ...resume.design, sectionOrder: move(order, idx, -1) } })}>
              <ChevronUp />
            </IconBtn>
            <IconBtn title="Move section down" disabled={idx >= order.length - 1} onClick={() => update({ design: { ...resume.design, sectionOrder: move(order, idx, 1) } })}>
              <ChevronDown />
            </IconBtn>
            <IconBtn
              title={hidden ? "Show section" : "Hide section"}
              onClick={() =>
                update({
                  design: {
                    ...resume.design,
                    hidden: hidden ? resume.design.hidden.filter((h) => h !== sectionKey) : [...resume.design.hidden, sectionKey],
                  },
                })
              }
            >
              {hidden ? <EyeOff /> : <Eye />}
            </IconBtn>
          </div>
        )}
      </div>
      {open && <div className="space-y-3 border-t border-line px-4 pb-4 pt-4">{children}</div>}
    </div>
  );
}

function IconBtn({ children, onClick, title, disabled, className }: { children: ReactNode; onClick: () => void; title: string; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={cn("grid size-7 place-items-center rounded-lg text-muted transition hover:bg-paper-2 hover:text-ink disabled:opacity-25 [&_svg]:size-3.5", className)}
    >
      {children}
    </button>
  );
}

function ItemCard({ title, sub, onUp, onDown, onDelete, children, first, last }: { title: string; sub?: string; onUp: () => void; onDown: () => void; onDelete: () => void; children: ReactNode; first: boolean; last: boolean }) {
  const [open, setOpen] = useState(!title);
  return (
    <div className="rounded-xl border border-line bg-paper/60">
      <div className="flex items-center gap-1 pr-1.5">
        <button onClick={() => setOpen((v) => !v)} className="min-w-0 flex-1 px-3 py-2.5 text-left">
          <div className="truncate text-[13px] font-medium">{title || "New item"}</div>
          {sub && <div className="truncate text-xs text-muted">{sub}</div>}
        </button>
        <IconBtn title="Move up" disabled={first} onClick={onUp}>
          <ChevronUp />
        </IconBtn>
        <IconBtn title="Move down" disabled={last} onClick={onDown}>
          <ChevronDown />
        </IconBtn>
        <IconBtn title="Delete" onClick={onDelete} className="hover:bg-rose-50 hover:text-rose-600">
          <Trash2 />
        </IconBtn>
      </div>
      {open && <div className="space-y-3 border-t border-line p-3">{children}</div>}
    </div>
  );
}

function BulletEditor({
  bullets,
  onChange,
  role,
  company,
}: {
  bullets: string[];
  onChange: (b: string[]) => void;
  role?: string;
  company?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState<{ bullets: string[]; questions: string[] } | null>(null);
  async function improve() {
    const list = bullets.filter((b) => b.trim());
    if (!list.length) return toast.message("Write a bullet or two first, then I'll sharpen them.");
    setBusy(true);
    try {
      const { data } = await api.improve({ bullets: list, role, company });
      setSuggestion(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't improve bullets");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-muted">Achievements — one per line</span>
        <button onClick={improve} disabled={busy} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand hover:bg-brand/5 disabled:opacity-50">
          <Sparkles className={cn("size-3.5", busy && "animate-spin")} /> {busy ? "Improving…" : "Improve with AI"}
        </button>
      </div>
      <Textarea rows={Math.max(3, bullets.length + 1)} value={bullets.join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} placeholder="Cut onboarding time from 3 days to 4 hours by…" />
      {suggestion && (
        <div className="mt-2 rounded-xl border border-brand/20 bg-brand/[0.04] p-3">
          <div className="mb-2 text-xs font-semibold text-brand">Suggested rewrite</div>
          <ul className="space-y-1.5 text-[13px]">
            {suggestion.bullets.map((b, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-brand">•</span>
                {b}
              </li>
            ))}
          </ul>
          {suggestion.questions.length > 0 && (
            <div className="mt-3 space-y-1 border-t border-brand/10 pt-2">
              {suggestion.questions.map((q, i) => (
                <div key={i} className="flex gap-1.5 text-xs text-ink-2">
                  <HelpCircle className="mt-0.5 size-3.5 shrink-0 text-amber-500" /> {q}
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              variant="brand"
              onClick={() => {
                onChange(suggestion.bullets);
                setSuggestion(null);
              }}
            >
              <Check /> Apply
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSuggestion(null)}>
              <X /> Dismiss
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ContentPanel({ resume, update }: { resume: Resume; update: Update }) {
  const b = resume.basics;
  const setBasics = (k: keyof typeof b, v: string) => update({ basics: { ...b, [k]: v } });

  return (
    <div className="space-y-3">
      <Section icon={<User />} title="Personal details" resume={resume} update={update} defaultOpen>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Full name" className="col-span-2">
            <Input value={b.name} onChange={(e) => setBasics("name", e.target.value)} placeholder="Your name" />
          </Field>
          <Field label="Headline" className="col-span-2">
            <Input value={b.headline} onChange={(e) => setBasics("headline", e.target.value)} placeholder="Senior Product Designer" />
          </Field>
          <Field label="Email">
            <Input value={b.email} onChange={(e) => setBasics("email", e.target.value)} />
          </Field>
          <Field label="Phone">
            <Input value={b.phone} onChange={(e) => setBasics("phone", e.target.value)} />
          </Field>
          <Field label="Location">
            <Input value={b.location} onChange={(e) => setBasics("location", e.target.value)} />
          </Field>
          <Field label="Website">
            <Input value={b.website} onChange={(e) => setBasics("website", e.target.value)} />
          </Field>
          <Field label="LinkedIn">
            <Input value={b.linkedin} onChange={(e) => setBasics("linkedin", e.target.value)} />
          </Field>
          <Field label="GitHub">
            <Input value={b.github} onChange={(e) => setBasics("github", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section icon={<AlignLeft />} title="Summary" sectionKey="summary" resume={resume} update={update}>
        <Textarea rows={5} value={b.summary} onChange={(e) => setBasics("summary", e.target.value)} placeholder="2–3 sentences: who you are, what you're great at, one proof point." />
        <div className="text-right text-[11px] text-muted">{b.summary.split(/\s+/).filter(Boolean).length} words</div>
      </Section>

      <Section icon={<Briefcase />} title="Experience" sectionKey="experience" resume={resume} update={update} count={resume.experience.length}>
        {resume.experience.map((e, i) => {
          const set = (patch: Partial<typeof e>) => update({ experience: resume.experience.map((x) => (x.id === e.id ? { ...x, ...patch } : x)) });
          return (
            <ItemCard
              key={e.id}
              title={[e.role, e.company].filter(Boolean).join(" · ")}
              sub={[e.start, e.current ? "Present" : e.end].filter(Boolean).join(" – ")}
              first={i === 0}
              last={i === resume.experience.length - 1}
              onUp={() => update({ experience: move(resume.experience, i, -1) })}
              onDown={() => update({ experience: move(resume.experience, i, 1) })}
              onDelete={() => update({ experience: resume.experience.filter((x) => x.id !== e.id) })}
            >
              <div className="grid grid-cols-2 gap-3">
                <Field label="Job title">
                  <Input value={e.role} onChange={(ev) => set({ role: ev.target.value })} />
                </Field>
                <Field label="Company">
                  <Input value={e.company} onChange={(ev) => set({ company: ev.target.value })} />
                </Field>
                <Field label="Start">
                  <Input value={e.start} onChange={(ev) => set({ start: ev.target.value })} placeholder="Mar 2021" />
                </Field>
                <Field label="End">
                  <Input value={e.current ? "" : e.end} disabled={e.current} onChange={(ev) => set({ end: ev.target.value })} placeholder={e.current ? "Present" : "Jun 2023"} />
                </Field>
                <Field label="Location">
                  <Input value={e.location} onChange={(ev) => set({ location: ev.target.value })} />
                </Field>
                <label className="mt-6 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={e.current} onChange={(ev) => set({ current: ev.target.checked })} className="size-4 accent-[var(--brand)]" />
                  I work here now
                </label>
              </div>
              <BulletEditor bullets={e.bullets} onChange={(bullets) => set({ bullets })} role={e.role} company={e.company} />
            </ItemCard>
          );
        })}
        <AddButton
          label="Add role"
          onClick={() =>
            update({
              experience: [...resume.experience, { id: uid("exp"), company: "", role: "", location: "", start: "", end: "", current: false, bullets: [""] }],
            })
          }
        />
      </Section>

      <Section icon={<FolderGit2 />} title="Projects" sectionKey="projects" resume={resume} update={update} count={resume.projects.length}>
        {resume.projects.map((p, i) => {
          const set = (patch: Partial<typeof p>) => update({ projects: resume.projects.map((x) => (x.id === p.id ? { ...x, ...patch } : x)) });
          return (
            <ItemCard
              key={p.id}
              title={p.name}
              sub={p.link}
              first={i === 0}
              last={i === resume.projects.length - 1}
              onUp={() => update({ projects: move(resume.projects, i, -1) })}
              onDown={() => update({ projects: move(resume.projects, i, 1) })}
              onDelete={() => update({ projects: resume.projects.filter((x) => x.id !== p.id) })}
            >
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name">
                  <Input value={p.name} onChange={(ev) => set({ name: ev.target.value })} />
                </Field>
                <Field label="Link">
                  <Input value={p.link} onChange={(ev) => set({ link: ev.target.value })} />
                </Field>
                <Field label="Short description" className="col-span-2">
                  <Input value={p.description} onChange={(ev) => set({ description: ev.target.value })} />
                </Field>
              </div>
              <BulletEditor bullets={p.bullets} onChange={(bullets) => set({ bullets })} role={p.name} />
            </ItemCard>
          );
        })}
        <AddButton label="Add project" onClick={() => update({ projects: [...resume.projects, { id: uid("prj"), name: "", link: "", description: "", bullets: [""] }] })} />
      </Section>

      <Section icon={<Wrench />} title="Skills" sectionKey="skills" resume={resume} update={update} count={resume.skills.reduce((n, s) => n + s.items.filter(Boolean).length, 0)}>
        {resume.skills.map((s, i) => (
          <div key={s.id} className="rounded-xl border border-line bg-paper/60 p-3">
            <div className="flex items-center gap-2">
              <Input
                value={s.name}
                onChange={(e) => update({ skills: resume.skills.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)) })}
                placeholder="Group (e.g. Tools)"
                className="h-8 text-[13px] font-medium"
              />
              <IconBtn title="Move up" disabled={i === 0} onClick={() => update({ skills: move(resume.skills, i, -1) })}>
                <ChevronUp />
              </IconBtn>
              <IconBtn title="Delete group" onClick={() => update({ skills: resume.skills.filter((x) => x.id !== s.id) })} className="hover:text-rose-600">
                <Trash2 />
              </IconBtn>
            </div>
            <Textarea
              rows={2}
              className="mt-2"
              value={s.items.join(", ")}
              onChange={(e) =>
                update({
                  skills: resume.skills.map((x) => (x.id === s.id ? { ...x, items: e.target.value.split(",").map((t) => t.replace(/^\s+/, "")) } : x)),
                })
              }
              placeholder="Comma separated: Figma, Prototyping, User research"
            />
          </div>
        ))}
        <AddButton label="Add skill group" onClick={() => update({ skills: [...resume.skills, { id: uid("sk"), name: "", items: [] }] })} />
      </Section>

      <Section icon={<GraduationCap />} title="Education" sectionKey="education" resume={resume} update={update} count={resume.education.length}>
        {resume.education.map((e, i) => {
          const set = (patch: Partial<typeof e>) => update({ education: resume.education.map((x) => (x.id === e.id ? { ...x, ...patch } : x)) });
          return (
            <ItemCard
              key={e.id}
              title={e.school}
              sub={[e.degree, e.field].filter(Boolean).join(" in ")}
              first={i === 0}
              last={i === resume.education.length - 1}
              onUp={() => update({ education: move(resume.education, i, -1) })}
              onDown={() => update({ education: move(resume.education, i, 1) })}
              onDelete={() => update({ education: resume.education.filter((x) => x.id !== e.id) })}
            >
              <div className="grid grid-cols-2 gap-3">
                <Field label="School" className="col-span-2">
                  <Input value={e.school} onChange={(ev) => set({ school: ev.target.value })} />
                </Field>
                <Field label="Degree">
                  <Input value={e.degree} onChange={(ev) => set({ degree: ev.target.value })} placeholder="B.Sc." />
                </Field>
                <Field label="Field">
                  <Input value={e.field} onChange={(ev) => set({ field: ev.target.value })} placeholder="Computer Science" />
                </Field>
                <Field label="Start">
                  <Input value={e.start} onChange={(ev) => set({ start: ev.target.value })} />
                </Field>
                <Field label="End">
                  <Input value={e.end} onChange={(ev) => set({ end: ev.target.value })} />
                </Field>
                <Field label="Location">
                  <Input value={e.location} onChange={(ev) => set({ location: ev.target.value })} />
                </Field>
                <Field label="Details">
                  <Input value={e.details} onChange={(ev) => set({ details: ev.target.value })} placeholder="GPA, honours…" />
                </Field>
              </div>
            </ItemCard>
          );
        })}
        <AddButton
          label="Add education"
          onClick={() => update({ education: [...resume.education, { id: uid("edu"), school: "", degree: "", field: "", location: "", start: "", end: "", details: "" }] })}
        />
      </Section>

      <Section icon={<Award />} title="Certifications" sectionKey="certifications" resume={resume} update={update} count={resume.certifications.length}>
        {resume.certifications.map((c) => (
          <div key={c.id} className="grid grid-cols-[1fr_1fr_80px_auto] items-end gap-2">
            <Field label="Name">
              <Input value={c.name} onChange={(e) => update({ certifications: resume.certifications.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)) })} />
            </Field>
            <Field label="Issuer">
              <Input value={c.issuer} onChange={(e) => update({ certifications: resume.certifications.map((x) => (x.id === c.id ? { ...x, issuer: e.target.value } : x)) })} />
            </Field>
            <Field label="Year">
              <Input value={c.date} onChange={(e) => update({ certifications: resume.certifications.map((x) => (x.id === c.id ? { ...x, date: e.target.value } : x)) })} />
            </Field>
            <IconBtn title="Delete" className="mb-1.5" onClick={() => update({ certifications: resume.certifications.filter((x) => x.id !== c.id) })}>
              <Trash2 />
            </IconBtn>
          </div>
        ))}
        <AddButton label="Add certification" onClick={() => update({ certifications: [...resume.certifications, { id: uid("cert"), name: "", issuer: "", date: "" }] })} />
      </Section>

      <Section icon={<Languages />} title="Languages" sectionKey="languages" resume={resume} update={update} count={resume.languages.length}>
        {resume.languages.map((l) => (
          <div key={l.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
            <Field label="Language">
              <Input value={l.name} onChange={(e) => update({ languages: resume.languages.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x)) })} />
            </Field>
            <Field label="Level">
              <Input
                value={l.level}
                onChange={(e) => update({ languages: resume.languages.map((x) => (x.id === l.id ? { ...x, level: e.target.value } : x)) })}
                placeholder={resume.design.region === "eu" ? "C1" : "Fluent"}
              />
            </Field>
            <IconBtn title="Delete" className="mb-1.5" onClick={() => update({ languages: resume.languages.filter((x) => x.id !== l.id) })}>
              <Trash2 />
            </IconBtn>
          </div>
        ))}
        <AddButton label="Add language" onClick={() => update({ languages: [...resume.languages, { id: uid("lang"), name: "", level: "" }] })} />
      </Section>
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2.5 text-sm font-medium text-muted transition hover:border-brand/50 hover:bg-brand/[0.03] hover:text-brand"
    >
      <Plus className="size-4" /> {label}
    </button>
  );
}
