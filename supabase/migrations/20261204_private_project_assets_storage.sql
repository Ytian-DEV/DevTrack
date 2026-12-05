-- Harden `project-assets` storage bucket so uploaded logos and phase artifacts
-- are strictly private to their owning user (`auth.uid()`) via signed URLs.

update storage.buckets
set public = false
where id = 'project-assets';

drop policy if exists "project_assets_public_read" on storage.objects;
drop policy if exists "project_assets_auth_select_own" on storage.objects;

create policy "project_assets_auth_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
