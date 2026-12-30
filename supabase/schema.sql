-- LevelGit rebuild schema
-- Run with: supabase db reset (local) or paste into Supabase SQL Editor / `supabase db push`
-- All tables have RLS enabled. Public reads require profiles.is_public = true.

create extension if not exists pgcrypto;

-- Legacy prototype cleanup: this project previously had skeleton `profiles`
-- and `skills` tables from an older experiment. If those exist without the
-- current `freeze_credits` column, drop them so the rebuild schema applies
-- cleanly (both were empty at migration time; nothing user-owned is lost).
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'profiles'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'freeze_credits'
  ) then
    drop table if exists public.profiles cascade;
    drop table if exists public.skills cascade;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text,
  avatar_url text,
  bio text check (char_length(bio) <= 280),
  goal text,
  github_username text,
  referred_by text check (referred_by is null or referred_by ~ '^[a-z0-9_]{3,24}$'),
  is_public boolean not null default false,
  onboarded boolean not null default false,
  timezone text not null default 'UTC',
  github_synced_at timestamptz,
  freeze_credits smallint not null default 2 check (freeze_credits between 0 and 3),
  momentum_started_on date,
  last_active_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,24}$')
);

-- Migration for databases created before referral tracking existed.
alter table public.profiles add column if not exists referred_by text;
alter table public.profiles drop constraint if exists profiles_referred_by_format;
alter table public.profiles add constraint profiles_referred_by_format
  check (referred_by is null or referred_by ~ '^[a-z0-9_]{3,24}$');

create unique index if not exists profiles_username_lower_key
  on public.profiles (lower(username));

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Security definer to avoid recursive RLS when policies on profiles/other
-- tables check whether a profile is public. Defined after profiles exists.
create or replace function public.is_public_profile(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_public from public.profiles where id = uid), false);
$$;

grant execute on function public.is_public_profile(uuid) to anon, authenticated;

drop policy if exists "profiles_select_own_or_public" on public.profiles;
create policy "profiles_select_own_or_public"
  on public.profiles for select
  using (auth.uid() = id or public.is_public_profile(id));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Create a profile row for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base text;
  generated_username text;
begin
  base := lower(regexp_replace(coalesce(split_part(new.email, '@', 1), 'dev'), '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base) < 3 then
    base := 'dev';
  end if;
  base := left(base, 16);
  generated_username := base || '_' || substr(md5(new.id::text), 1, 6);

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    generated_username,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), nullif(new.raw_user_meta_data ->> 'name', ''), base)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for auth users created before the trigger existed.
insert into public.profiles (id, username, display_name)
select
  u.id,
  b.base || '_' || substr(md5(u.id::text), 1, 6),
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    b.base
  )
from auth.users u
cross join lateral (
  select case
    when char_length(regexp_replace(lower(split_part(coalesce(u.email, 'dev'), '@', 1)), '[^a-zA-Z0-9_]', '', 'g')) < 3
      then 'dev'
    else left(regexp_replace(lower(split_part(coalesce(u.email, 'dev'), '@', 1)), '[^a-zA-Z0-9_]', '', 'g'), 16)
  end as base
) b
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- skills
-- ---------------------------------------------------------------------------

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  slug text not null,
  color_key text not null default 'indigo' check (color_key in ('accent', 'indigo', 'moss', 'amber', 'ink')),
  created_at timestamptz not null default now()
);

create unique index if not exists skills_user_name_lower_key
  on public.skills (user_id, lower(name));
alter table public.skills
  add column if not exists baseline_xp integer not null default 0,
  drop constraint if exists skills_baseline_xp_check,
  add constraint skills_baseline_xp_check
    check (baseline_xp >= 0 and baseline_xp <= 10000);

create index if not exists skills_user_id_idx on public.skills (user_id);

alter table public.skills enable row level security;

drop policy if exists "skills_select_visible" on public.skills;
create policy "skills_select_visible"
  on public.skills for select
  using (auth.uid() = user_id or public.is_public_profile(user_id));

drop policy if exists "skills_insert_own" on public.skills;
create policy "skills_insert_own"
  on public.skills for insert
  with check (auth.uid() = user_id);

drop policy if exists "skills_update_own" on public.skills;
create policy "skills_update_own"
  on public.skills for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "skills_delete_own" on public.skills;
create policy "skills_delete_own"
  on public.skills for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- commits
-- ---------------------------------------------------------------------------

create table if not exists public.commits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  short_hash text not null default '',
  title text not null check (char_length(title) between 1 and 140),
  insight text check (char_length(insight) <= 2000),
  built text check (char_length(built) <= 2000),
  evidence_url text check (evidence_url is null or evidence_url ~ '^https://'),
  evidence_label text check (char_length(evidence_label) <= 80),
  duration_minutes integer check (duration_minutes is null or duration_minutes between 0 and 600),
  energy text check (energy is null or energy in ('low', 'medium', 'high')),
  committed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists commits_user_committed_at_idx
  on public.commits (user_id, committed_at desc);
create index if not exists commits_title_search_idx
  on public.commits using gin (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(insight, '') || ' ' || coalesce(built, '')));

create or replace function public.set_commit_hash()
returns trigger
language plpgsql
as $$
begin
  if new.short_hash is null or new.short_hash = '' then
    new.short_hash := substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  return new;
end;
$$;

drop trigger if exists commits_set_hash on public.commits;
create trigger commits_set_hash
  before insert on public.commits
  for each row execute function public.set_commit_hash();

drop trigger if exists commits_set_updated_at on public.commits;
create trigger commits_set_updated_at
  before update on public.commits
  for each row execute function public.set_updated_at();

alter table public.commits enable row level security;

drop policy if exists "commits_select_visible" on public.commits;
create policy "commits_select_visible"
  on public.commits for select
  using (auth.uid() = user_id or public.is_public_profile(user_id));

drop policy if exists "commits_insert_own" on public.commits;
create policy "commits_insert_own"
  on public.commits for insert
  with check (auth.uid() = user_id);

drop policy if exists "commits_update_own" on public.commits;
create policy "commits_update_own"
  on public.commits for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "commits_delete_own" on public.commits;
create policy "commits_delete_own"
  on public.commits for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- commit_skills
-- ---------------------------------------------------------------------------

create table if not exists public.commit_skills (
  commit_id uuid not null references public.commits (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  primary key (commit_id, skill_id)
);

create index if not exists commit_skills_skill_id_idx on public.commit_skills (skill_id);

alter table public.commit_skills enable row level security;

drop policy if exists "commit_skills_select_visible" on public.commit_skills;
create policy "commit_skills_select_visible"
  on public.commit_skills for select
  using (
    exists (
      select 1 from public.commits c
      where c.id = commit_id
        and (c.user_id = auth.uid() or public.is_public_profile(c.user_id))
    )
  );

drop policy if exists "commit_skills_insert_own" on public.commit_skills;
create policy "commit_skills_insert_own"
  on public.commit_skills for insert
  with check (
    exists (
      select 1 from public.commits c
      where c.id = commit_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "commit_skills_delete_own" on public.commit_skills;
create policy "commit_skills_delete_own"
  on public.commit_skills for delete
  using (
    exists (
      select 1 from public.commits c
      where c.id = commit_id and c.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- focus_sessions
-- ---------------------------------------------------------------------------

-- Legacy prototype cleanup: older builds had a different focus_sessions shape
-- (quest_id/notes instead of commit_id/created_at). Drop that empty legacy table
-- so the current definition applies on hosted projects too.
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'focus_sessions'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'focus_sessions' and column_name = 'commit_id'
  ) then
    drop table public.focus_sessions cascade;
  end if;
end $$;

create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes between 1 and 600),
  commit_id uuid references public.commits (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists focus_sessions_user_started_idx
  on public.focus_sessions (user_id, started_at desc);

alter table public.focus_sessions enable row level security;

drop policy if exists "focus_sessions_all_own" on public.focus_sessions;
create policy "focus_sessions_all_own"
  on public.focus_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- paths / path_steps
-- ---------------------------------------------------------------------------

create table if not exists public.paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text check (char_length(description) <= 1000),
  target_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  template_id text,
  template_level text check (template_level in ('beginner', 'intermediate', 'advanced')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Applied to existing databases too (curated official path copies).
alter table public.paths add column if not exists template_id text;
alter table public.paths add column if not exists template_level text;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'paths_template_level_check' and conrelid = 'public.paths'::regclass
  ) then
    alter table public.paths
      add constraint paths_template_level_check
      check (template_level in ('beginner', 'intermediate', 'advanced'));
  end if;
end $$;

create index if not exists paths_user_id_idx on public.paths (user_id);

drop trigger if exists paths_set_updated_at on public.paths;
create trigger paths_set_updated_at
  before update on public.paths
  for each row execute function public.set_updated_at();

alter table public.paths enable row level security;

drop policy if exists "paths_all_own" on public.paths;
create policy "paths_all_own"
  on public.paths for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.path_steps (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.paths (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  notes text check (char_length(notes) <= 1000),
  position integer not null default 0,
  done boolean not null default false,
  completed_at timestamptz,
  commit_id uuid references public.commits (id) on delete set null,
  resource_url text,
  resource_label text,
  created_at timestamptz not null default now()
);

alter table public.path_steps add column if not exists resource_url text;
alter table public.path_steps add column if not exists resource_label text;

create index if not exists path_steps_path_position_idx
  on public.path_steps (path_id, position);

alter table public.path_steps enable row level security;

drop policy if exists "path_steps_all_own" on public.path_steps;
create policy "path_steps_all_own"
  on public.path_steps for all
  using (
    exists (select 1 from public.paths p where p.id = path_id and p.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.paths p where p.id = path_id and p.user_id = auth.uid())
  );

-- Atomic, owner-only step reordering (mirrored in
-- supabase/migrations/20261225_reorder_path_steps.sql).
-- SECURITY INVOKER keeps RLS active; FOR UPDATE on the parent path serializes
-- rapid concurrent moves. Positions become dense 0..n-1.
create or replace function public.reorder_path_steps(
  p_path_id uuid,
  p_ordered_ids uuid[]
) returns setof public.path_steps
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_current uuid[];
begin
  perform 1 from public.paths
    where id = p_path_id and user_id = auth.uid()
    for update;
  if not found then
    raise exception 'Path not found';
  end if;

  if p_ordered_ids is null or coalesce(array_length(p_ordered_ids, 1), 0) = 0 then
    raise exception 'Step order is empty';
  end if;

  select coalesce(array_agg(id order by position, created_at, id), '{}'::uuid[])
    into v_current
    from public.path_steps
    where path_id = p_path_id;

  if coalesce(array_length(p_ordered_ids, 1), 0) <> coalesce(array_length(v_current, 1), 0)
     or (select count(distinct x) from unnest(p_ordered_ids) x)
         <> coalesce(array_length(p_ordered_ids, 1), 0)
     or (select array_agg(x order by x) from unnest(p_ordered_ids) x)
         is distinct from (select array_agg(x order by x) from unnest(v_current) x)
  then
    raise exception 'Step order must list each step in this path exactly once';
  end if;

  with next_positions as (
    select id, (ord - 1)::integer as position
    from unnest(p_ordered_ids) with ordinality as t(id, ord)
  )
  update public.path_steps s
    set position = n.position
    from next_positions n
    where s.id = n.id and s.path_id = p_path_id;

  update public.paths set updated_at = now() where id = p_path_id;

  return query
    select * from public.path_steps
    where path_id = p_path_id
    order by position, created_at, id;
end;
$$;

revoke all on function public.reorder_path_steps(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_path_steps(uuid, uuid[]) to authenticated;

-- ---------------------------------------------------------------------------
-- github_daily_activity (written by sync-github edge function only)
-- ---------------------------------------------------------------------------

create table if not exists public.github_daily_activity (
  user_id uuid not null references public.profiles (id) on delete cascade,
  date date not null,
  contribution_count integer not null default 0 check (contribution_count >= 0),
  synced_at timestamptz not null default now(),
  primary key (user_id, date)
);

alter table public.github_daily_activity enable row level security;

drop policy if exists "github_activity_select_visible" on public.github_daily_activity;
create policy "github_activity_select_visible"
  on public.github_daily_activity for select
  using (auth.uid() = user_id or public.is_public_profile(user_id));

-- No insert/update/delete policies for clients: only service role (edge function) writes.

-- ---------------------------------------------------------------------------
-- Views (RLS applies through security_invoker)
-- ---------------------------------------------------------------------------

create or replace view public.skill_levels
with (security_invoker = true)
as
select
  s.id as skill_id,
  s.user_id,
  s.name,
  s.slug,
  s.color_key,
  count(distinct c.id)::integer as commit_count,
  coalesce(sum(c.duration_minutes), 0)::integer as total_minutes,
  (coalesce(s.baseline_xp, 0) + coalesce(sum(
    25
    + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4
    + case when c.evidence_url is not null then 10 else 0 end
  ), 0))::integer as xp,
  max(c.committed_at) as last_committed_at,
  case
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 6500 then 10
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 4000 then 9
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 2500 then 8
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 1600 then 7
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 1000 then 6
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 600 then 5
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 300 then 4
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 150 then 3
    when (coalesce(s.baseline_xp, 0) + coalesce(sum(25 + least(coalesce(c.duration_minutes, 0), 120)::numeric / 4 + case when c.evidence_url is not null then 10 else 0 end), 0)) >= 60 then 2
    else 1
  end as level
from public.skills s
left join public.commit_skills cs on cs.skill_id = s.id
left join public.commits c on c.id = cs.commit_id
group by s.id, s.user_id, s.name, s.slug, s.color_key, s.baseline_xp;

grant select on public.skill_levels to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: public avatar bucket, users manage only their own folder
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own" on storage.objects;
drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_update_own" on storage.objects;
drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_delete_own" on storage.objects;
drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Secure username availability check
-- ---------------------------------------------------------------------------
-- Returns only a boolean, including for private profiles. SECURITY DEFINER
-- lets the function inspect usernames without exposing profile rows through RLS.

create or replace function public.is_username_available(
  p_username text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select case
    when (select auth.uid()) is null then false
    when p_username is null
      or p_username !~ '^[a-z0-9_]{3,24}$'
      then false
    else not exists (
      select 1
      from public.profiles as p
      where lower(p.username) = p_username
        and p.id <> (select auth.uid())
    )
  end;
$function$;

revoke all on function public.is_username_available(text) from public;
revoke all on function public.is_username_available(text) from anon;
grant execute on function public.is_username_available(text) to authenticated;
