-- DevTrack PostgreSQL Schema (3NF) + Row-Level Security + Storage
-- Run this script in the Supabase SQL Editor or via Supabase migrations.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helper trigger function for updated_at timestamps
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  tagline text not null default '',
  logo_url text,
  mode text not null default 'solo' check (mode in ('solo', 'full_se')),
  lifecycle_model text not null default 'agile' check (lifecycle_model in ('agile', 'waterfall', 'spiral', 'v_model')),
  software_category text not null default 'saas' check (software_category in ('generic', 'customized', 'product', 'saas')),
  tech_stack jsonb not null default '[]'::jsonb,
  quality_compass jsonb not null default '{}'::jsonb,
  current_phase smallint not null default 0 check (current_phase between 0 and 8),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists projects_user_id_idx on public.projects (user_id);

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own"
  on public.projects for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
  on public.projects for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
  on public.projects for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
  on public.projects for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- 2. Project Steps (9 Phases, Guided Step State)
-- ---------------------------------------------------------------------------
create table if not exists public.project_steps (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  phase_number smallint not null check (phase_number between 0 and 8),
  step_key text not null check (char_length(trim(step_key)) > 0),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed', 'skipped')),
  data_payload jsonb not null default '{}'::jsonb,
  artifact_url text,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, step_key)
);

create index if not exists project_steps_project_id_idx on public.project_steps (project_id);
create index if not exists project_steps_project_phase_idx on public.project_steps (project_id, phase_number);

drop trigger if exists set_project_steps_updated_at on public.project_steps;
create trigger set_project_steps_updated_at
  before update on public.project_steps
  for each row execute function public.set_updated_at();

alter table public.project_steps enable row level security;

drop policy if exists "project_steps_select_own" on public.project_steps;
create policy "project_steps_select_own"
  on public.project_steps for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "project_steps_insert_own" on public.project_steps;
create policy "project_steps_insert_own"
  on public.project_steps for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "project_steps_update_own" on public.project_steps;
create policy "project_steps_update_own"
  on public.project_steps for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "project_steps_delete_own" on public.project_steps;
create policy "project_steps_delete_own"
  on public.project_steps for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 3. Requirements (UR -> FR / NFR Traceability — Sprint 2+)
-- ---------------------------------------------------------------------------
create table if not exists public.requirements (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  req_code text not null,
  req_type text not null check (req_type in ('user', 'functional', 'non_functional')),
  parent_requirement_id uuid references public.requirements(id) on delete set null,
  title text not null,
  description text not null default '',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'draft' check (status in ('draft', 'approved', 'implemented', 'verified')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, req_code)
);

create index if not exists requirements_project_id_idx on public.requirements (project_id);
create index if not exists requirements_parent_req_id_idx on public.requirements (parent_requirement_id);

drop trigger if exists set_requirements_updated_at on public.requirements;
create trigger set_requirements_updated_at
  before update on public.requirements
  for each row execute function public.set_updated_at();

alter table public.requirements enable row level security;

drop policy if exists "requirements_select_own" on public.requirements;
create policy "requirements_select_own"
  on public.requirements for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "requirements_insert_own" on public.requirements;
create policy "requirements_insert_own"
  on public.requirements for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "requirements_update_own" on public.requirements;
create policy "requirements_update_own"
  on public.requirements for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "requirements_delete_own" on public.requirements;
create policy "requirements_delete_own"
  on public.requirements for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 4. WBS Tasks & Agile Board (Sprint 3+)
-- ---------------------------------------------------------------------------
create table if not exists public.wbs_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  parent_task_id uuid references public.wbs_tasks(id) on delete cascade,
  wbs_code text not null,
  task_level text not null default 'task' check (task_level in ('initiative', 'epic', 'story', 'task', 'deliverable')),
  title text not null,
  description text not null default '',
  kanban_status text not null default 'open' check (kanban_status in ('open', 'in_progress', 'code_review', 'done')),
  start_date date,
  end_date date,
  estimated_hours numeric(8, 2) default 0 check (estimated_hours >= 0),
  story_points smallint check (story_points >= 0),
  assignee text not null default '',
  progress_pct smallint not null default 0 check (progress_pct between 0 and 100),
  requirement_id uuid references public.requirements(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, wbs_code)
);

create index if not exists wbs_tasks_project_id_idx on public.wbs_tasks (project_id);
create index if not exists wbs_tasks_parent_task_id_idx on public.wbs_tasks (parent_task_id);
create index if not exists wbs_tasks_requirement_id_idx on public.wbs_tasks (requirement_id);

drop trigger if exists set_wbs_tasks_updated_at on public.wbs_tasks;
create trigger set_wbs_tasks_updated_at
  before update on public.wbs_tasks
  for each row execute function public.set_updated_at();

alter table public.wbs_tasks enable row level security;

drop policy if exists "wbs_tasks_select_own" on public.wbs_tasks;
create policy "wbs_tasks_select_own"
  on public.wbs_tasks for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "wbs_tasks_insert_own" on public.wbs_tasks;
create policy "wbs_tasks_insert_own"
  on public.wbs_tasks for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "wbs_tasks_update_own" on public.wbs_tasks;
create policy "wbs_tasks_update_own"
  on public.wbs_tasks for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "wbs_tasks_delete_own" on public.wbs_tasks;
create policy "wbs_tasks_delete_own"
  on public.wbs_tasks for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 5. Test Cases & Cycles (QA & RTM — Sprint 4+)
-- ---------------------------------------------------------------------------
create table if not exists public.test_cases (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  requirement_id uuid references public.requirements(id) on delete set null,
  test_code text not null,
  suite_name text not null default 'General',
  test_cycle text not null default 'first_pass' check (test_cycle in ('early_look', 'first_pass', 'second_pass', 'regression', 'smoke', 'sanity', 'uat')),
  title text not null,
  preconditions text not null default '',
  steps text not null default '',
  expected_result text not null default '',
  actual_result text not null default '',
  status text not null default 'pending' check (status in ('pending', 'passed', 'failed', 'blocked', 'skipped')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, test_code)
);

create index if not exists test_cases_project_id_idx on public.test_cases (project_id);
create index if not exists test_cases_requirement_id_idx on public.test_cases (requirement_id);

drop trigger if exists set_test_cases_updated_at on public.test_cases;
create trigger set_test_cases_updated_at
  before update on public.test_cases
  for each row execute function public.set_updated_at();

alter table public.test_cases enable row level security;

drop policy if exists "test_cases_select_own" on public.test_cases;
create policy "test_cases_select_own"
  on public.test_cases for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "test_cases_insert_own" on public.test_cases;
create policy "test_cases_insert_own"
  on public.test_cases for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "test_cases_update_own" on public.test_cases;
create policy "test_cases_update_own"
  on public.test_cases for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "test_cases_delete_own" on public.test_cases;
create policy "test_cases_delete_own"
  on public.test_cases for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 6. Defects with Generated RPN (Severity x Likelihood x Repeatability)
-- ---------------------------------------------------------------------------
create table if not exists public.defects (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  test_case_id uuid references public.test_cases(id) on delete set null,
  requirement_id uuid references public.requirements(id) on delete set null,
  defect_code text not null,
  title text not null,
  description text not null default '',
  severity smallint not null default 3 check (severity between 1 and 10),
  likelihood smallint not null default 3 check (likelihood between 1 and 10),
  repeatability smallint not null default 3 check (repeatability between 1 and 10),
  rpn smallint generated always as (severity * likelihood * repeatability) stored,
  status text not null default 'open' check (status in ('open', 'in_progress', 'fixed', 'verified', 'wont_fix')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, defect_code)
);

create index if not exists defects_project_id_idx on public.defects (project_id);
create index if not exists defects_test_case_id_idx on public.defects (test_case_id);
create index if not exists defects_requirement_id_idx on public.defects (requirement_id);

drop trigger if exists set_defects_updated_at on public.defects;
create trigger set_defects_updated_at
  before update on public.defects
  for each row execute function public.set_updated_at();

alter table public.defects enable row level security;

drop policy if exists "defects_select_own" on public.defects;
create policy "defects_select_own"
  on public.defects for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "defects_insert_own" on public.defects;
create policy "defects_insert_own"
  on public.defects for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "defects_update_own" on public.defects;
create policy "defects_update_own"
  on public.defects for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "defects_delete_own" on public.defects;
create policy "defects_delete_own"
  on public.defects for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 7. Change Logs (RDM Sign-offs, Scope Changes, Releases, Postmortems)
-- ---------------------------------------------------------------------------
create table if not exists public.change_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  phase_number smallint not null check (phase_number between 0 and 8),
  version text not null default '0.1.0',
  change_type text not null default 'requirement' check (change_type in ('requirement', 'scope', 'design', 'release', 'postmortem')),
  summary text not null,
  rationale text not null default '',
  approved_by text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists change_logs_project_id_idx on public.change_logs (project_id);

alter table public.change_logs enable row level security;

drop policy if exists "change_logs_select_own" on public.change_logs;
create policy "change_logs_select_own"
  on public.change_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "change_logs_insert_own" on public.change_logs;
create policy "change_logs_insert_own"
  on public.change_logs for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "change_logs_update_own" on public.change_logs;
create policy "change_logs_update_own"
  on public.change_logs for update
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "change_logs_delete_own" on public.change_logs;
create policy "change_logs_delete_own"
  on public.change_logs for delete
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 8. Supabase Storage Bucket & Policies (Logos & Phase Artifacts)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-assets',
  'project-assets',
  false,
  10485760,
  array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'text/markdown',
    'text/plain',
    'application/json'
  ]
)
on conflict (id) do update set public = false;

drop policy if exists "project_assets_public_read" on storage.objects;
drop policy if exists "project_assets_auth_select_own" on storage.objects;
create policy "project_assets_auth_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "project_assets_auth_insert" on storage.objects;
create policy "project_assets_auth_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "project_assets_auth_update" on storage.objects;
create policy "project_assets_auth_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "project_assets_auth_delete" on storage.objects;
create policy "project_assets_auth_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
