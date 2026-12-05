-- Sprint 4 migration: widen defects severity, likelihood, and repeatability scale to 1-10 (RPN 1-1000)
alter table public.defects drop constraint if exists defects_severity_check;
alter table public.defects drop constraint if exists defects_likelihood_check;
alter table public.defects drop constraint if exists defects_repeatability_check;

alter table public.defects
  add constraint defects_severity_check check (severity between 1 and 10),
  add constraint defects_likelihood_check check (likelihood between 1 and 10),
  add constraint defects_repeatability_check check (repeatability between 1 and 10);
