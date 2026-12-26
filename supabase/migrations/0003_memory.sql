-- DailySarvam — migration 0003_memory
-- Deep user memory (docs/architecture Phase 5): profile, preferences, household,
-- business, commitment, conversation and learning memory, one row per fact.
--
-- Additive + reversible. Run after 0002_service_engine.sql (uses touch_updated_at()).
--
-- ROLLBACK NOTE:
--   drop table if exists public.memory_items;

create table if not exists public.memory_items (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id      uuid references auth.users(id) on delete cascade,   -- null = shared workspace memory
  kind         text not null check (kind in (
                 'profile', 'preference', 'household', 'business',
                 'commitment', 'conversation', 'learning')),
  key          text not null,
  text_value   text,
  value        jsonb not null default '{}'::jsonb,
  confidence   numeric(3, 2) not null default 0.8 check (confidence >= 0 and confidence <= 1),
  source       text not null default 'text' check (source in ('voice', 'text', 'manual', 'system')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists memory_items_ws_kind_idx on public.memory_items (workspace_id, kind);
create index if not exists memory_items_ws_user_idx on public.memory_items (workspace_id, user_id);

-- one fact per (workspace, kind, key, user); shared rows use the nil uuid in the index
create unique index if not exists memory_items_unique
  on public.memory_items (workspace_id, kind, key, coalesce(user_id, '00000000-0000-0000-0000-000000000000'::uuid));

drop trigger if exists memory_items_touch on public.memory_items;
create trigger memory_items_touch before update on public.memory_items
  for each row execute function public.touch_updated_at();

alter table public.memory_items enable row level security;

-- a member sees shared memory (user_id null) and their own personal memory
drop policy if exists memory_items_select on public.memory_items;
create policy memory_items_select on public.memory_items for select
  using (public.is_member(workspace_id) and (user_id is null or user_id = auth.uid()));

drop policy if exists memory_items_insert on public.memory_items;
create policy memory_items_insert on public.memory_items for insert
  with check (public.is_member(workspace_id) and (user_id is null or user_id = auth.uid()));

drop policy if exists memory_items_update on public.memory_items;
create policy memory_items_update on public.memory_items for update
  using (public.is_member(workspace_id) and (user_id is null or user_id = auth.uid()))
  with check (public.is_member(workspace_id) and (user_id is null or user_id = auth.uid()));

drop policy if exists memory_items_delete on public.memory_items;
create policy memory_items_delete on public.memory_items for delete
  using (public.is_member(workspace_id) and (user_id is null or user_id = auth.uid()));
