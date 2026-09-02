-- Chitkaar 2.0
-- Migration: 0004_event_flyer_storage
-- Purpose:
--   Create dedicated storage for event flyers.
--   Public read access is allowed because published flyers
--   are public event assets.
--   Upload/update/delete remains restricted to admins
--   with the manage_events permission.

begin;

-- ------------------------------------------------------------
-- Event flyer storage bucket
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('event-flyers', 'event-flyers', true)
on conflict (id)
do update set public = excluded.public;


-- ------------------------------------------------------------
-- Public read access
-- ------------------------------------------------------------

create policy "event flyers public read"
on storage.objects
for select
to public
using (
  bucket_id = 'event-flyers'
);


-- ------------------------------------------------------------
-- Admin upload
-- ------------------------------------------------------------

create policy "event flyers admin insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'event-flyers'
  and public.has_permission('manage_events')
);


-- ------------------------------------------------------------
-- Admin replace/update
-- ------------------------------------------------------------

create policy "event flyers admin update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'event-flyers'
  and public.has_permission('manage_events')
)
with check (
  bucket_id = 'event-flyers'
  and public.has_permission('manage_events')
);


-- ------------------------------------------------------------
-- Admin delete
-- ------------------------------------------------------------

create policy "event flyers admin delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'event-flyers'
  and public.has_permission('manage_events')
);

commit;