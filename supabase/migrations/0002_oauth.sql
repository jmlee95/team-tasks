-- assignee_id: nullable, set null on user delete
alter table public.tasks
  add column if not exists assignee_id uuid
    references auth.users(id) on delete set null;

-- created_by: initially nullable, tightened below
alter table public.tasks
  add column if not exists created_by uuid
    references auth.users(id) on delete cascade;

-- purge rows created without auth context
delete from public.tasks where created_by is null;

-- now enforce not null
alter table public.tasks
  alter column created_by set not null;

-- drop legacy open-access policy if present
drop policy if exists temp_all_access on public.tasks;

-- RLS must be enabled for policies to take effect
alter table public.tasks enable row level security;

-- 1) select: own or assigned
create policy tasks_select on public.tasks
  for select
  using (
    auth.uid() = created_by or
    auth.uid() = assignee_id
  );

-- 2) insert: caller must be the creator
create policy tasks_insert on public.tasks
  for insert
  with check (auth.uid() = created_by);

-- 3) update: creator or assignee
create policy tasks_update on public.tasks
  for update
  using (
    auth.uid() = created_by or
    auth.uid() = assignee_id
  );

-- 4) delete: creator only
create policy tasks_delete on public.tasks
  for delete
  using (auth.uid() = created_by);
