-- Project photos remain private until their project is published.
begin;

create table public.project_photos (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null,
  created_at timestamptz not null default now(),
  constraint project_photos_path_matches_program check (split_part(storage_path, '/', 1) = program_id::text),
  constraint project_photos_alt_not_blank check (length(trim(alt_text)) > 0)
);
create index project_photos_program_idx on public.project_photos(program_id, created_at, id);
alter table public.project_photos enable row level security;
create policy "published project photos are visible" on public.project_photos for select to anon, authenticated
  using (exists (select 1 from public.programs p where p.id = program_id and p.status = 'published'));
create policy "project managers manage photos" on public.project_photos for all to authenticated
  using (public.has_permission('manage_programs')) with check (public.has_permission('manage_programs'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-photos', 'project-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "published project photo objects are visible" on storage.objects for select to anon, authenticated
  using (bucket_id = 'project-photos' and exists (
    select 1 from public.project_photos pp join public.programs p on p.id = pp.program_id
    where pp.storage_path = name and p.status = 'published'
  ));
create policy "project managers read photo objects" on storage.objects for select to authenticated
  using (bucket_id = 'project-photos' and public.has_permission('manage_programs'));
create policy "project managers upload photo objects" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-photos' and public.has_permission('manage_programs'));
create policy "project managers delete photo objects" on storage.objects for delete to authenticated
  using (bucket_id = 'project-photos' and public.has_permission('manage_programs'));
commit;
