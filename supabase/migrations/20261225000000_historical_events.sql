-- Preserve unknown event dates and times instead of presenting invented times.
begin;
alter table public.events alter column start_at drop not null;
alter table public.events add column time_known boolean not null default true;
alter table public.events add column program_id uuid references public.programs(id) on delete set null;
alter table public.events add constraint events_known_time_requires_start check (not time_known or start_at is not null);
alter table public.events add constraint events_end_requires_start check (end_at is null or start_at is not null);
create index events_program_id_idx on public.events(program_id);
commit;
