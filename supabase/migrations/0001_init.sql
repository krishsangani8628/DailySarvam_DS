-- DailySarvam — migration 0001_init
-- Additive + reversible. Run once in Supabase → SQL Editor (MANUAL ACTION, see README).
--
-- ROLLBACK NOTE (run in reverse order to undo this migration):
--   drop trigger if exists on_auth_user_created on auth.users;
--   drop function if exists public.handle_new_user();
--   drop function if exists public.join_workspace(text);
--   drop function if exists public.workspace_members_with_names(uuid);
--   drop function if exists public.is_member(uuid);
--   drop table if exists public.api_usage;
--   drop table if exists public.learning_sessions;
--   drop table if exists public.commitments;
--   drop table if exists public.workspace_members;
--   drop table if exists public.workspaces;
--   drop table if exists public.profiles;
-- (No real data is dropped by the rollback script above only when run manually and deliberately.)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  lang         text not null default 'gu' check (lang in ('gu', 'hi', 'en')),
  created_at   timestamptz not null default now()
);

create table if not exists public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('personal', 'family', 'business', 'organisation')),
  name        text not null,
  owner_id    uuid not null references auth.users(id) on delete cascade,
  invite_code text unique not null default substr(md5(gen_random_uuid()::text), 1, 8),
  created_at  timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  role         text not null default 'member' check (role in ('owner', 'member')),
  created_at   timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- One core engine: DO = kind task, SAVE = kind expense / payment, LEARN = kind practice.
create table if not exists public.commitments (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  kind         text not null check (kind in ('task', 'expense', 'payment', 'practice')),
  title        text not null,
  amount       numeric(12, 2),
  category     text,
  counterparty text,
  due_at       timestamptz,
  assigned_to  uuid references auth.users(id) on delete set null,
  status       text not null default 'pending' check (status in ('pending', 'confirmed', 'done', 'verified')),
  source       text not null default 'manual' check (source in ('voice', 'text', 'manual')),
  meta         jsonb not null default '{}'::jsonb,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists commitments_ws_due_idx  on public.commitments (workspace_id, due_at);
create index if not exists commitments_ws_kind_idx on public.commitments (workspace_id, kind);

create table if not exists public.learning_sessions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson_id  text not null,
  transcript text,
  feedback   text,
  score      int check (score between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.api_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null default current_date,
  calls   int not null default 0 check (calls >= 0),
  primary key (user_id, day)
);

-- ---------------------------------------------------------------- helpers
-- SECURITY DEFINER so RLS policies can check membership without recursing.
create or replace function public.is_member(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = auth.uid()
  );
$$;

revoke all on function public.is_member(uuid) from public;
grant execute on function public.is_member(uuid) to authenticated;

-- ---------------------------------------------------------------- RLS ON everywhere
alter table public.profiles           enable row level security;
alter table public.workspaces         enable row level security;
alter table public.workspace_members  enable row level security;
alter table public.commitments        enable row level security;
alter table public.learning_sessions  enable row level security;
alter table public.api_usage          enable row level security;

-- profiles: own row only
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select using (id = auth.uid());
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert with check (id = auth.uid());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- workspaces: members read, owner writes
drop policy if exists workspaces_select_member on public.workspaces;
create policy workspaces_select_member on public.workspaces for select
  using (owner_id = auth.uid() or public.is_member(id));
drop policy if exists workspaces_insert_own on public.workspaces;
create policy workspaces_insert_own on public.workspaces for insert with check (owner_id = auth.uid());
drop policy if exists workspaces_update_owner on public.workspaces;
create policy workspaces_update_owner on public.workspaces for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists workspaces_delete_owner on public.workspaces;
create policy workspaces_delete_owner on public.workspaces for delete using (owner_id = auth.uid());

-- workspace_members: visible to members; only the owner adds or removes others
drop policy if exists wm_select_member on public.workspace_members;
create policy wm_select_member on public.workspace_members for select
  using (user_id = auth.uid() or public.is_member(workspace_id));
drop policy if exists wm_insert_owner on public.workspace_members;
create policy wm_insert_owner on public.workspace_members for insert
  with check (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));
drop policy if exists wm_delete_owner_or_self on public.workspace_members;
create policy wm_delete_owner_or_self on public.workspace_members for delete
  using (user_id = auth.uid() or exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

-- commitments: workspace members only (this is the RLS gate for the family/business test)
drop policy if exists commitments_select_member on public.commitments;
create policy commitments_select_member on public.commitments for select using (public.is_member(workspace_id));
drop policy if exists commitments_insert_member on public.commitments;
create policy commitments_insert_member on public.commitments for insert with check (public.is_member(workspace_id));
drop policy if exists commitments_update_member on public.commitments;
create policy commitments_update_member on public.commitments for update
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
drop policy if exists commitments_delete_member on public.commitments;
create policy commitments_delete_member on public.commitments for delete using (public.is_member(workspace_id));

-- learning_sessions: own rows only
drop policy if exists ls_select_own on public.learning_sessions;
create policy ls_select_own on public.learning_sessions for select using (user_id = auth.uid());
drop policy if exists ls_insert_own on public.learning_sessions;
create policy ls_insert_own on public.learning_sessions for insert with check (user_id = auth.uid());

-- api_usage: own row only (the proxy calls PostgREST with the user's JWT)
drop policy if exists au_select_own on public.api_usage;
create policy au_select_own on public.api_usage for select using (user_id = auth.uid());
drop policy if exists au_insert_own on public.api_usage;
create policy au_insert_own on public.api_usage for insert with check (user_id = auth.uid());
drop policy if exists au_update_own on public.api_usage;
create policy au_update_own on public.api_usage for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------- signup trigger
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ws uuid;
  nm text;
begin
  nm := coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(coalesce(new.email, 'user'), '@', 1));

  insert into public.profiles (id, display_name, lang)
  values (new.id, nm, coalesce(nullif(new.raw_user_meta_data ->> 'lang', ''), 'gu'))
  on conflict (id) do nothing;

  insert into public.workspaces (kind, name, owner_id)
  values ('personal', nm || ' — વ્યક્તિગત', new.id)
  returning id into ws;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (ws, new.id, 'owner')
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- RPCs
-- Join a shared workspace with its invite code (no email lookup needed).
create or replace function public.join_workspace(code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare ws uuid;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  select id into ws from public.workspaces where invite_code = code;
  if ws is null then raise exception 'INVALID_CODE'; end if;
  insert into public.workspace_members (workspace_id, user_id, role)
  values (ws, auth.uid(), 'member')
  on conflict (workspace_id, user_id) do nothing;
  return ws;
end;
$$;

revoke all on function public.join_workspace(text) from public;
grant execute on function public.join_workspace(text) to authenticated;

-- Member names for the assign-to dropdown (profiles is own-row-only under RLS).
create or replace function public.workspace_members_with_names(ws uuid)
returns table (user_id uuid, display_name text, role text)
language sql
stable
security definer
set search_path = public
as $$
  select m.user_id, coalesce(p.display_name, 'સભ્ય'), m.role
  from public.workspace_members m
  left join public.profiles p on p.id = m.user_id
  where m.workspace_id = ws and public.is_member(ws);
$$;

revoke all on function public.workspace_members_with_names(uuid) from public;
grant execute on function public.workspace_members_with_names(uuid) to authenticated;
