-- Chitkaar 2.0
-- Migration: 0003_event_flyer
-- Purpose: Store the Supabase Storage path for an event flyer.

begin;

alter table public.events
add column flyer_path text;

commit;
