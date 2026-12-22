begin;

-- Normalize registration emails consistently at the database boundary.
-- This index also prevents duplicate active registrations for the same
-- event/email combination while allowing a previously cancelled registration
-- to register again.
create unique index if not exists event_registrations_active_event_email_uidx
on public.event_registrations (event_id, lower(trim(email)))
where status <> 'cancelled';


-- Atomically create a registration.
--
-- The function:
--   1. Verifies the event exists.
--   2. Verifies that the event is published.
--   3. Verifies that registration is open.
--   4. Enforces capacity inside the same transaction as the insert.
--   5. Prevents duplicate active registrations.
--   6. Normalizes the submitted email.
--
-- The function is SECURITY DEFINER so anonymous users do not need direct
-- access to the registration table beyond the existing INSERT policy.
create or replace function public.register_for_event(
  p_event_id uuid,
  p_full_name text,
  p_email text,
  p_phone text default null,
  p_registration_data jsonb default '{}'::jsonb
)
returns public.event_registrations
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_event public.events%rowtype;
  v_email text;
  v_registration public.event_registrations%rowtype;
  v_registered_count integer;
begin
  -- Basic input normalization.
  v_email := lower(trim(p_email));

  if trim(coalesce(p_full_name, '')) = '' then
    raise exception using
      errcode = 'P0001',
      message = 'FULL_NAME_REQUIRED';
  end if;

  if v_email = '' then
    raise exception using
      errcode = 'P0001',
      message = 'EMAIL_REQUIRED';
  end if;

  if p_registration_data is null then
    p_registration_data := '{}'::jsonb;
  end if;

  -- Lock the event row for the duration of this transaction.
  -- This serializes registrations for the same event and prevents two
  -- concurrent requests from both passing the capacity check.
  select *
  into v_event
  from public.events
  where id = p_event_id
  for update;

  if not found then
    raise exception using
      errcode = 'P0001',
      message = 'EVENT_NOT_FOUND';
  end if;

  if v_event.publication_status <> 'published' then
    raise exception using
      errcode = 'P0001',
      message = 'EVENT_NOT_AVAILABLE';
  end if;

  if v_event.registration_status <> 'open' then
    raise exception using
      errcode = 'P0001',
      message = 'REGISTRATION_CLOSED';
  end if;

  -- Cancelled registrations do not consume capacity.
  select count(*)::integer
  into v_registered_count
  from public.event_registrations
  where event_id = p_event_id
    and status <> 'cancelled';

  if v_event.capacity is not null
     and v_registered_count >= v_event.capacity then
    raise exception using
      errcode = 'P0001',
      message = 'EVENT_FULL';
  end if;

  -- Explicit duplicate check gives the API a deterministic error instead
  -- of relying solely on the unique-index violation.
  if exists (
    select 1
    from public.event_registrations
    where event_id = p_event_id
      and lower(trim(email)) = v_email
      and status <> 'cancelled'
  ) then
    raise exception using
      errcode = 'P0001',
      message = 'ALREADY_REGISTERED';
  end if;

  insert into public.event_registrations (
    event_id,
    full_name,
    email,
    phone,
    registration_data,
    status
  )
  values (
    p_event_id,
    trim(p_full_name),
    v_email,
    nullif(trim(coalesce(p_phone, '')), ''),
    p_registration_data,
    'registered'
  )
  returning *
  into v_registration;

  return v_registration;

exception
  when unique_violation then
    -- Handles a duplicate that races with another registration.
    raise exception using
      errcode = 'P0001',
      message = 'ALREADY_REGISTERED';
end;
$function$;


-- Public registration is intentionally exposed only through the RPC.
revoke all on function public.register_for_event(
  uuid,
  text,
  text,
  text,
  jsonb
)
from public;

grant execute on function public.register_for_event(
  uuid,
  text,
  text,
  text,
  jsonb
)
to anon, authenticated;


-- The RPC is the controlled public registration boundary.
-- Keep direct table insertion available only to the existing RLS path;
-- application code should use register_for_event().
comment on function public.register_for_event(
  uuid,
  text,
  text,
  text,
  jsonb
) is
'Atomic public event registration boundary. Enforces published/open status, capacity, duplicate prevention, and email normalization.';

commit;