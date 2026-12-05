-- Sprint 3 migration: add assignee and progress_pct columns to public.wbs_tasks
alter table public.wbs_tasks
  add column if not exists assignee text not null default '';

alter table public.wbs_tasks
  add column if not exists progress_pct smallint not null default 0 check (progress_pct between 0 and 100);
