# CForC — AI CV & Cover Letter Studio

An AI CV builder and cover letter generator that keeps users **specific and truthful**. Upload an old CV, paste LinkedIn, or describe yourself in a few sentences — the AI builds an ATS-ready CV, tailors it to each job, writes matching cover letters, and lets you change anything by chatting.

Built with **Next.js 16 (App Router, Cache Components)**, **Tailwind CSS v4**, **Zustand** (local-first, Supabase-ready), and **Claude or OpenAI** via structured outputs.

## Quick start

```bash
npm install          # also copies the pdf.js worker into /public
cp .env.example .env.local   # add ANTHROPIC_API_KEY or OPENAI_API_KEY
npm run dev
```

No key? The app runs in **Demo AI** mode (local heuristics) so every screen works. The badge in the top bar shows which engine is active.

## What's inside

| Area | Route | What it does |
| --- | --- | --- |
| Landing (SEO) | `/` | Hero, features, templates, comparison, pricing, FAQ (+ JSON-LD) |
| SEO pages | `/templates`, `/cover-letter-generator`, `/ats-resume-checker`, `/pricing` | Keyword-targeted pages; the ATS checker is a working free tool |
| Dashboard | `/app` | All CVs and letters, duplicate / delete |
| Start | `/app/new` | Upload (PDF/DOCX/TXT) · paste text / LinkedIn · create with AI · scratch |
| CV editor | `/app/resume/[id]` | Content forms · Design · Tailor to job · ATS & human checks · live preview · **AI chat on the right** |
| Letter editor | `/app/letter/[id]` | Generate from CV + job, tone/length, inline editing, AI chat |
| Tracker | `/app/tracker` | Kanban (drag & drop) linking jobs to the CV/letter sent |

### AI features
- **Import & structure** — PDF/DOCX text is extracted in the browser (pdf.js / mammoth), then parsed into a typed resume. Scanned PDFs are sent to the model as a document.
- **Create with AI** — a full first draft from a short description.
- **Chat editor** — returns the full updated resume + design changes (template, colour, font, density) as structured JSON; every AI change is undoable.
- **Tailor to job** — honest fit score, matched/missing requirements, and a tailored CV. Requirements without evidence are listed as *unsupported* rather than invented (**truth-lock**).
- **Improve bullets** — outcome-first rewrites plus questions asking for real metrics.
- **Cover letters** — built from real CV stories, tone & length controls, optional writing sample to match the user's voice.
- **Local checks** — ATS health, "sounds human" cliché detector, and a parser plain-text view.

### Export
PDF (browser print engine → real, selectable text, correct A4/Letter size), Word (.docx), plain text and JSON.

## Architecture

```
src/
  app/
    (marketing)/          landing + SEO pages
    app/                  the product (client, local-first)
    api/ai/*              parse · generate · chat · tailor · match · cover-letter · improve · status
    sitemap.ts robots.ts manifest.ts opengraph-image.tsx
  components/
    resume/               ResumeDocument (6 templates, 4 regional formats)
    editor/               ChatPanel, ContentPanel, DesignPanel, TailorPanel, ChecksPanel, …
    marketing/            landing sections
  lib/
    ai/                   provider switch, anthropic.ts, openai.ts, prompts, demo engine
    schema.ts             Zod schemas shared by both providers
    store.ts              Zustand store (localStorage today, Supabase later)
    analysis.ts           ATS checks, keyword match, human check, plain-text render
```

### AI providers
`src/lib/ai/provider.ts` picks the engine: `AI_PROVIDER` if set, else Claude when `ANTHROPIC_API_KEY` exists, else OpenAI when `OPENAI_API_KEY` exists, else demo.
- **Claude** (`anthropic.ts`): `client.beta.messages.parse` with Zod structured outputs, `effort` per task, prompt caching on the system prompt, and server-side refusal fallback (`fallbacks: "default"`).
- **OpenAI** (`openai.ts`): `responses.parse` with `zodTextFormat`.

## Connecting Supabase (next step)
All persistence goes through `useStore` in `src/lib/store.ts`. To move to Supabase: add auth, create `resumes`, `cover_letters`, `jobs` tables (JSONB for content/design), and sync in the store actions (or swap the persist `storage` adapter). Components don't need to change.
