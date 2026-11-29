# CForC — AI CV & Cover Letter Studio

An AI CV builder and cover letter generator that keeps users **specific and truthful**. Upload an old CV, paste LinkedIn, or describe yourself in a few sentences — the AI builds an ATS-ready CV, tailors it to each job, writes matching cover letters, and lets you change anything by chatting.

Built with **Next.js 16 (App Router, Cache Components)**, **Tailwind CSS v4**, **Zustand** (local-first, Supabase-ready), and **Claude or OpenAI** via structured outputs.

## Supabase setup (accounts, cloud saving, plans)

1. **Create the tables.** Supabase → SQL Editor → New query → paste all of [`supabase/schema.sql`](supabase/schema.sql) → Run. (Safe to run again.)
2. **Set redirect URLs.** Supabase → Authentication → URL Configuration:
   - Site URL: your production URL, e.g. `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`
3. **Add env vars** (Vercel → Settings → Environment Variables, and `.env.local` locally):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://czubkiowdxpzpoepbobu.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Redeploy after adding them (they're baked in at build time).

What you get: email + password sign-up (with email confirmation), magic-link sign-in, password reset, `/app` protected by `src/proxy.ts`, and every CV, letter, job, LinkedIn draft, chat and profile synced to the account (`src/lib/sync.ts`, local-first: instant UI, works offline, newest edit wins). Row level security keeps each user's data private. Without the env vars the app still runs, local-only.

### Google sign-in
The login page has **Continue with Google**. It checks whether the Google provider is enabled first, so until you switch it on users see a friendly message instead of an error. To enable: Google Cloud Console → APIs & Services → Credentials → OAuth client (Web), authorized redirect URI `https://czubkiowdxpzpoepbobu.supabase.co/auth/v1/callback`; then Supabase → Authentication → Providers → Google → paste the client ID and secret → Save. No code changes needed.

### Plans
- **Free:** 3 CVs (tailored copies count), every feature.
- **Premium:** $15/month or $144/year (save 20%, set in `src/lib/supabase/config.ts`), unlimited CVs while `user_plans.premium_until` is in the future (null = no end date). When it lapses, existing CVs stay editable; only new ones beyond 3 are blocked.
- The limit is enforced **in the database** (`enforce_cv_limit` trigger) and in the UI (upgrade dialog). Users can read but never change their plan.
- **Taking payments (Creem, merchant of record):** the Upgrade button calls `POST /api/creem/checkout`, which creates a Creem checkout for the signed-in user (their id travels in the checkout metadata) and redirects there. Creem then calls `POST /api/creem/webhook`; the route verifies the `creem-signature` HMAC and calls the `apply_billing_event` SQL function with the Supabase secret key. That function is idempotent (every event id is stored in `billing_events`), ignores out-of-order events, and sets `plan`/`premium_until` from the subscription's period end: paid/active → Premium, scheduled cancel → Premium until the period ends, canceled/expired/paused/unpaid/full refund/dispute → free. Members manage or cancel from Upgrade → "Manage or cancel subscription" (Creem's customer portal via `POST /api/creem/portal`). Env vars: `CREEM_API_KEY`, `CREEM_PRODUCT_MONTHLY`, `CREEM_PRODUCT_YEARLY`, `CREEM_WEBHOOK_SECRET`, `SUPABASE_SECRET_KEY` (see `.env.example`).
- **Testing payments locally:** `creem listen --forward-to http://localhost:3000/api/creem/webhook` forwards real signed test-mode webhooks and prints the signing secret to use as `CREEM_WEBHOOK_SECRET`. Pay with the test card `4111 1111 1111 1111`, any future expiry and any CVC.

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
| Home | `/app` | Paste a job → everything prepared. Active applications, follow-up reminders, recent docs |
| Application page | `/app/jobs/[id]` | One page per job: tailored CV, cover letter, recruiter email, LinkedIn note & message, follow-up, thank-you, fit score, share link, your details to copy |
| Jobs | `/app/jobs` | Kanban (drag & drop); each card opens its application page |
| CVs & letters | `/app/documents` | All documents, master CV, duplicate / delete, view counts |
| Start | `/app/new` | Upload (PDF/DOCX/TXT) · paste text / LinkedIn · create with AI · scratch |
| CV editor | `/app/resume/[id]` | Content · Design · Tailor · Checks · live preview · **AI chat on the right** · Share · My info |
| Letter editor | `/app/letter/[id]` | Generate from CV + job, tone/length, inline editing, AI chat |
| LinkedIn | `/app/linkedin` | Headline options, About, experience text and skills from your CV |
| Profile | `/app/profile` | Details, links, application answers and context for the AI — all one click to copy |
| Extension | `/app/extension` | Install guide for the Chrome extension |
| Public CV | `/cv/[id]` · `/cv/view#…` | Shareable web CV with view alerts for the owner |

**“My info”** sits in the top bar of every app page and editor: one click copies your email, phone, links or answers into any application form.

### AI features
- **Import & structure** — PDF/DOCX text is extracted in the browser (pdf.js / mammoth), then parsed into a typed resume. Scanned PDFs are sent to the model as a document.
- **Create with AI** — a full first draft from a short description.
- **Chat editor** — returns the full updated resume + design changes (template, colour, font, density) as structured JSON; every AI change is undoable.
- **Tailor to job** — honest fit score, matched/missing requirements, and a tailored CV. Requirements without evidence are listed as *unsupported* rather than invented (**truth-lock**).
- **Improve bullets** — outcome-first rewrites plus questions asking for real metrics.
- **Cover letters** — built from real CV stories, tone & length controls, optional writing sample to match the user's voice.
- **Local checks** — ATS health, "sounds human" cliché detector, and a parser plain-text view.

- **Profile context** — extra facts, goals, style preferences and a writing sample are sent with every AI request (`src/lib/profile.ts`), so output gets more specific and sounds like the user.
- **Outreach messages** — recruiter email, LinkedIn connection note (<300 chars), LinkedIn message, follow-up and thank-you note, each built around one real result.
- **LinkedIn profile writer** — headlines, About, experience descriptions and skills in the CV's voice.

### Shareable CV links
`/api/share` stores published CVs and view events. With `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (run `supabase/schema.sql` first) links are short and tracked; owners see view counts and get a toast when someone opens their CV. In local dev an in-memory store is used. With neither, links fall back to a self-contained URL (CV compressed into the hash, no tracking).

### Chrome extension
See [`extension/README.md`](extension/README.md). Manifest V3, permissions `activeTab`, `scripting`, `storage` only. **Save this job** reads the posting (LinkedIn, Indeed, Workday, Greenhouse, Lever, Ashby, or any page) and opens `/app/capture`, which creates the job and prepares the kit. **Fill this form** fills recognised fields from the synced profile and highlights them — it never submits.

### Templates & preview
15 templates, each rated for ATS compatibility (Excellent / Great / Good) and grouped as **ATS-safe** (Plain ATS, Harvard, Classic, Compact), **Modern** (Aurora, Corporate, Nordic, Minimal, Timeline, Elegant, Tech) and **Creative** (Executive, Banner, Sidebar, Columns). **Preview** opens any CV full-size with a template strip: browse with ← →, see the ATS note and page count, download a PDF, or apply the template (undoable). Available in the editor, the Design tab, CVs & letters, the job page and the public `/templates` gallery.

### Cover letter templates
12 letter designs — Simple (Plain, Harvard, Classic, Memo), Modern (Modern, Minimal, Corporate, Elegant, Tech) and Creative (Executive, Banner, Sidebar). The default, **Match my CV**, picks the letter design that pairs with the CV's template and uses the CV's colour and font, so both documents look like a set. Change it in the letter editor's Design section, on the job page, from Preview, or by asking the AI chat.

### Export
PDF (browser print engine → real, selectable text, correct A4/Letter size), Word (.docx), plain text and JSON.

## Architecture

```
src/
  app/
    (marketing)/          landing + SEO pages
    app/                  the product (client, local-first)
    cv/                   public shared CV pages
    api/ai/*              parse · generate · chat · tailor · match · cover-letter · messages · linkedin · improve · status
    api/share/*           shareable links + view tracking
    sitemap.ts robots.ts manifest.ts opengraph-image.tsx
  components/
    resume/               ResumeDocument (15 templates in ATS-safe / Modern / Creative, 4 regional formats), PreviewModal
    editor/               ChatPanel, ContentPanel, DesignPanel, TailorPanel, ChecksPanel, …
    app/                  AppShell (sidebar), JobKit, QuickInfo, ShareCard, NewJobForm
    marketing/            landing sections
  lib/
    ai/                   provider switch, anthropic.ts, openai.ts, prompts, demo engine
    schema.ts             Zod schemas shared by both providers
    store.ts              Zustand store (localStorage today, Supabase later; versioned migrations)
    profile.ts            profile → AI context, quick-copy items, CV ↔ profile filling
    client/kit.ts         one-job pipeline: tailor → cover letter + messages
    server/shares.ts      share storage (Supabase REST / memory)
extension/                Chrome extension (MV3)
supabase/schema.sql       tables for shared CVs and views
    analysis.ts           ATS checks, keyword match, human check, plain-text render
```

### AI providers
`src/lib/ai/provider.ts` picks the engine: `AI_PROVIDER` if set, else Claude when `ANTHROPIC_API_KEY` exists, else OpenAI when `OPENAI_API_KEY` exists, else demo.
- **Claude** (`anthropic.ts`): `client.beta.messages.parse` with Zod structured outputs, `effort` per task, prompt caching on the system prompt, and server-side refusal fallback (`fallbacks: "default"`).
- **OpenAI** (`openai.ts`): `responses.parse` with `zodTextFormat`.

## Connecting Supabase (next step)
All persistence goes through `useStore` in `src/lib/store.ts`. To move to Supabase: add auth, create `profiles`, `resumes`, `cover_letters`, `jobs` tables (JSONB for content/design), and sync in the store actions (or swap the persist `storage` adapter). Components don't need to change.
