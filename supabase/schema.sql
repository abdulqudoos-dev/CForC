-- Shared CV links + view tracking for CForC.
-- Run in the Supabase SQL editor, then set SUPABASE_URL and
-- SUPABASE_SERVICE_ROLE_KEY in your Vercel environment variables.

create table if not exists public.shared_cvs (
  id          text primary key,
  data        jsonb not null,
  token_hash  text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.shared_cv_views (
  id         bigserial primary key,
  cv_id      text not null references public.shared_cvs(id) on delete cascade,
  viewed_at  timestamptz not null default now(),
  referrer   text
);

create index if not exists shared_cv_views_cv_id_idx on public.shared_cv_views (cv_id, viewed_at desc);

-- Only the server (service role) touches these tables; no public policies.
alter table public.shared_cvs enable row level security;
alter table public.shared_cv_views enable row level security;
