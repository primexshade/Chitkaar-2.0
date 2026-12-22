BEGIN;

DROP POLICY IF EXISTS event_registrations_create
  ON public.event_registrations;

REVOKE INSERT ON TABLE public.event_registrations
  FROM anon, authenticated;

COMMIT;
