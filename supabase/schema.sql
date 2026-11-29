-- =====================================================================
-- CForC database schema for Supabase
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Plans: free = 3 CVs, premium ($15/month or $144/year) = unlimited while premium_until is in the future
-- (null = no end date, e.g. a manual grant).
-- Users can READ their plan but never change it (no write policies);
-- upgrades happen from the dashboard / a payment webhook (service role).
-- ---------------------------------------------------------------------
create table if not exists public.user_plans (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  plan          text not null default 'free' check (plan in ('free', 'premium')),
  premium_since timestamptz,
  premium_until timestamptz,
  updated_at    timestamptz not null default now()
);
alter table public.user_plans add column if not exists premium_until timestamptz;
alter table public.user_plans add column if not exists billing_interval text check (billing_interval in ('month', 'year'));

-- Profile: links, application answers and AI context (one JSON document per user).
create table if not exists public.profiles (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Documents. Each row stores the app's JSON for one item; ids are generated in the app.
create table if not exists public.resumes (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.cover_letters (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.jobs (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- LinkedIn drafts are keyed by the CV they were written from.
create table if not exists public.linkedin_drafts (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- AI chat history per document.
create table if not exists public.chats (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Public CV links + view tracking.
create table if not exists public.shared_cvs (
  id         text primary key,
  user_id    uuid default auth.uid() references auth.users(id) on delete cascade,
  resume_id  text,
  data       jsonb not null,
  token_hash text,                       -- only used by the optional server-side mode
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.shared_cvs add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;
alter table public.shared_cvs add column if not exists resume_id text;
alter table public.shared_cvs alter column token_hash drop not null;

create table if not exists public.shared_cv_views (
  id        bigserial primary key,
  cv_id     text not null references public.shared_cvs(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  referrer  text
);
create index if not exists shared_cv_views_cv_id_idx on public.shared_cv_views (cv_id, viewed_at desc);

-- ---------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------
alter table public.user_plans      enable row level security;
alter table public.profiles        enable row level security;
alter table public.resumes         enable row level security;
alter table public.cover_letters   enable row level security;
alter table public.jobs            enable row level security;
alter table public.linkedin_drafts enable row level security;
alter table public.chats           enable row level security;
alter table public.shared_cvs      enable row level security;
alter table public.shared_cv_views enable row level security;

drop policy if exists "read own plan" on public.user_plans;
create policy "read own plan" on public.user_plans
  for select to authenticated using (user_id = (select auth.uid()));

do $$
declare t text;
begin
  foreach t in array array['profiles', 'resumes', 'cover_letters', 'jobs', 'linkedin_drafts', 'chats'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Shared CVs: owners manage their own; nobody can list them. Public reads go
-- through get_shared_cv(id), so a link only works if you know its id.
drop policy if exists "own shares" on public.shared_cvs;
create policy "own shares" on public.shared_cvs
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "owners read views" on public.shared_cv_views;
create policy "owners read views" on public.shared_cv_views
  for select to authenticated
  using (exists (select 1 from public.shared_cvs s where s.id = cv_id and s.user_id = (select auth.uid())));

-- ---------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------

-- Free plan: at most 3 CVs. Updates (including upserts of existing rows) are always allowed.
create or replace function public.enforce_cv_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_plan  text;
  v_count int;
begin
  if exists (select 1 from public.resumes where user_id = new.user_id and id = new.id) then
    return new;
  end if;
  select plan into v_plan from public.user_plans
   where user_id = new.user_id and (premium_until is null or premium_until > now());
  if coalesce(v_plan, 'free') = 'premium' then
    return new;
  end if;
  select count(*) into v_count from public.resumes where user_id = new.user_id;
  if v_count >= 3 then
    raise exception 'FREE_LIMIT: The free plan includes 3 CVs. Upgrade to Premium for unlimited CVs.'
      using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists resumes_free_limit on public.resumes;
create trigger resumes_free_limit
  before insert on public.resumes
  for each row execute function public.enforce_cv_limit();

-- Every new user starts on the free plan.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_plans (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users who signed up before this schema existed.
insert into public.user_plans (user_id) select id from auth.users on conflict (user_id) do nothing;

-- Public read of one shared CV by id.
create or replace function public.get_shared_cv(p_id text)
returns jsonb language sql stable security definer set search_path = public as $$
  select data from public.shared_cvs where id = p_id;
$$;

-- Count a view (anyone with the link). Bots are filtered in the app.
create or replace function public.record_cv_view(p_id text, p_referrer text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.shared_cvs where id = p_id) then
    insert into public.shared_cv_views (cv_id, referrer) values (p_id, left(p_referrer, 300));
  end if;
end $$;

revoke all on function public.get_shared_cv(text) from public;
revoke all on function public.record_cv_view(text, text) from public;
grant execute on function public.get_shared_cv(text) to anon, authenticated;
grant execute on function public.record_cv_view(text, text) to anon, authenticated;
revoke all on function public.enforce_cv_limit() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- To give someone one month of Premium (until payments are connected), run:
--   insert into public.user_plans (user_id, plan, premium_since, premium_until)
--   select id, 'premium', now(), now() + interval '1 month' from auth.users where email = 'someone@example.com'
--   on conflict (user_id) do update
--     set plan = 'premium', premium_since = coalesce(user_plans.premium_since, now()),
--         premium_until = greatest(coalesce(user_plans.premium_until, now()), now()) + interval '1 month',
--         updated_at = now();
-- For a yearly plan use interval '1 year' and also set billing_interval = 'year'.
-- A payment webhook (Stripe invoice.paid) should do the same with premium_until = the period end.
-- ---------------------------------------------------------------------
