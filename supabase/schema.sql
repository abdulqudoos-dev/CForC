-- =====================================================================
-- CForC database schema for Supabase
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Plans: free = 3 CVs, premium ($15/month or $144/year) = unlimited while premium_until is in the future
-- (null = no end date, e.g. a manual grant).
-- Users can READ their plan but never change it (no write policies);
-- upgrades happen from the dashboard or the Creem payment webhook (service role).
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
-- Subscription details mirrored from the payment provider (Creem) by the webhook.
alter table public.user_plans add column if not exists billing_provider         text;
alter table public.user_plans add column if not exists provider_customer_id     text;
alter table public.user_plans add column if not exists provider_subscription_id text;
alter table public.user_plans add column if not exists subscription_status      text;
alter table public.user_plans add column if not exists cancel_at_period_end     boolean not null default false;
alter table public.user_plans add column if not exists billing_event_at         timestamptz;
create index if not exists user_plans_provider_customer_idx on public.user_plans (provider_customer_id);

-- Every payment webhook we've processed (makes retries harmless). Service role only.
create table if not exists public.billing_events (
  id          text primary key,
  provider    text not null,
  type        text not null,
  user_id     uuid references auth.users(id) on delete set null,
  payload     jsonb not null,
  received_at timestamptz not null default now()
);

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
alter table public.billing_events  enable row level security; -- no policies: only the service role can read it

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
-- Payment webhook → plan. Called only by the server (service role) after it has
-- verified the provider's signature. Idempotent and ignores out-of-order events.
--   p_access: 'grant'           — paid/active: Premium until p_period_end
--             'schedule_cancel' — cancelled at period end: keep Premium until then
--             'status'          — e.g. past due: record status, access runs out at premium_until
--             'revoke'          — canceled/expired/refunded: back to free now
--             'info'            — just record the event
-- Returns: applied | duplicate | stale | no_user | recorded
-- ---------------------------------------------------------------------
create or replace function public.apply_billing_event(
  p_event_id        text,
  p_provider        text,
  p_type            text,
  p_access          text,
  p_user_id         uuid,
  p_customer_id     text,
  p_subscription_id text,
  p_status          text,
  p_interval        text,
  p_period_end      timestamptz,
  p_event_at        timestamptz,
  p_payload         jsonb
) returns text language plpgsql security definer set search_path = public as $$
declare
  v_user uuid;
  v_last timestamptz;
begin
  if p_access not in ('grant', 'schedule_cancel', 'status', 'revoke', 'info') then
    raise exception 'unknown access %', p_access;
  end if;

  -- Who is it for? Our user id travels in checkout metadata; later events can be matched by customer.
  select id into v_user from auth.users where id = p_user_id;
  if v_user is null and p_customer_id is not null then
    select user_id into v_user from public.user_plans
     where provider_customer_id = p_customer_id and billing_provider = p_provider
     order by updated_at desc limit 1;
  end if;

  insert into public.billing_events (id, provider, type, user_id, payload)
  values (p_event_id, p_provider, p_type, v_user, coalesce(p_payload, '{}'::jsonb))
  on conflict (id) do nothing;
  if not found then
    return 'duplicate';
  end if;

  if v_user is null then
    return 'no_user';
  end if;
  if p_access = 'info' then
    return 'recorded';
  end if;

  insert into public.user_plans (user_id) values (v_user) on conflict (user_id) do nothing;
  select billing_event_at into v_last from public.user_plans where user_id = v_user for update;
  if v_last is not null and p_event_at is not null and p_event_at < v_last then
    return 'stale';
  end if;

  update public.user_plans set
    billing_provider         = p_provider,
    provider_customer_id     = coalesce(p_customer_id, provider_customer_id),
    provider_subscription_id = coalesce(p_subscription_id, provider_subscription_id),
    subscription_status      = coalesce(p_status, subscription_status),
    billing_interval         = coalesce(p_interval, billing_interval),
    billing_event_at         = coalesce(p_event_at, now()),
    updated_at               = now(),
    plan = case
      when p_access in ('grant', 'schedule_cancel') then 'premium'
      when p_access = 'revoke' then 'free'
      else plan end,
    premium_since = case
      when p_access = 'grant' and (plan <> 'premium' or premium_since is null or premium_until < now()) then now()
      else premium_since end,
    premium_until = case
      when p_access = 'grant' then coalesce(p_period_end,
        now() + case when coalesce(p_interval, billing_interval) = 'year' then interval '1 year' else interval '1 month' end)
      when p_access = 'schedule_cancel' then coalesce(p_period_end, premium_until)
      when p_access = 'revoke' then least(coalesce(premium_until, now()), now())
      else premium_until end,
    cancel_at_period_end = case
      when p_access = 'schedule_cancel' then true
      when p_access in ('grant', 'revoke') then false
      else cancel_at_period_end end
  where user_id = v_user;
  return 'applied';
end $$;

revoke all on function public.apply_billing_event(text, text, text, text, uuid, text, text, text, text, timestamptz, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.apply_billing_event(text, text, text, text, uuid, text, text, text, text, timestamptz, timestamptz, jsonb) to service_role;

-- ---------------------------------------------------------------------
-- To give someone one month of Premium (until payments are connected), run:
--   insert into public.user_plans (user_id, plan, premium_since, premium_until)
--   select id, 'premium', now(), now() + interval '1 month' from auth.users where email = 'someone@example.com'
--   on conflict (user_id) do update
--     set plan = 'premium', premium_since = coalesce(user_plans.premium_since, now()),
--         premium_until = greatest(coalesce(user_plans.premium_until, now()), now()) + interval '1 month',
--         updated_at = now();
-- For a yearly plan use interval '1 year' and also set billing_interval = 'year'.
-- Paid subscriptions are handled automatically by /api/creem/webhook → apply_billing_event.
-- ---------------------------------------------------------------------
