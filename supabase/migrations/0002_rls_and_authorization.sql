-- Chitkaar 2.0
-- Migration: 0002_rls_and_authorization
-- Purpose: Database-level RLS and administrative authorization

begin;

-- ============================================================
-- HELPERS
-- ============================================================

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.id = auth.uid()
      and au.status = 'active'
  );
$$;

create or replace function public.has_permission(required_permission text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    join public.role_permissions rp
      on rp.role_id = au.role_id
    join public.permissions p
      on p.id = rp.permission_id
    where au.id = auth.uid()
      and au.status = 'active'
      and p.code = required_permission
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    join public.roles r
      on r.id = au.role_id
    where au.id = auth.uid()
      and au.status = 'active'
      and r.code = 'super_admin'
  );
$$;

revoke all on function public.is_active_admin() from public;
revoke all on function public.has_permission(text) from public;
revoke all on function public.is_super_admin() from public;

grant execute on function public.is_active_admin() to authenticated;
grant execute on function public.has_permission(text) to authenticated;
grant execute on function public.is_super_admin() to authenticated;

-- ============================================================
-- ENABLE RLS
-- ============================================================

alter table public.permissions enable row level security;
alter table public.roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.admin_users enable row level security;
alter table public.audit_logs enable row level security;

alter table public.pages enable row level security;
alter table public.programs enable row level security;
alter table public.events enable row level security;
alter table public.stories enable row level security;
alter table public.gallery_media enable row level security;
alter table public.team_members enable row level security;
alter table public.announcements enable row level security;

alter table public.volunteer_applications enable row level security;
alter table public.membership_applications enable row level security;
alter table public.contact_submissions enable row level security;

alter table public.event_registrations enable row level security;

alter table public.memberships enable row level security;
alter table public.membership_payments enable row level security;

alter table public.donations enable row level security;
alter table public.payment_records enable row level security;

alter table public.documents enable row level security;

alter table public.organizational_settings enable row level security;

-- ============================================================
-- PUBLIC CONTENT
-- ============================================================

create policy pages_public_read
on public.pages
for select
to anon, authenticated
using (status = 'published');

create policy pages_manage
on public.pages
for all
to authenticated
using (
  public.has_permission('manage_pages')
)
with check (
  public.has_permission('manage_pages')
);

create policy programs_public_read
on public.programs
for select
to anon, authenticated
using (status = 'published');

create policy programs_manage
on public.programs
for all
to authenticated
using (
  public.has_permission('manage_programs')
)
with check (
  public.has_permission('manage_programs')
);

create policy events_public_read
on public.events
for select
to anon, authenticated
using (
  publication_status = 'published'
);

create policy events_manage
on public.events
for all
to authenticated
using (
  public.has_permission('manage_events')
)
with check (
  public.has_permission('manage_events')
);

create policy stories_public_read
on public.stories
for select
to anon, authenticated
using (
  status = 'published'
);

create policy stories_manage
on public.stories
for all
to authenticated
using (
  public.has_permission('manage_stories')
)
with check (
  public.has_permission('manage_stories')
);

create policy gallery_media_public_read
on public.gallery_media
for select
to anon, authenticated
using (
  status = 'published'
);

create policy gallery_media_manage
on public.gallery_media
for all
to authenticated
using (
  public.has_permission('manage_gallery')
)
with check (
  public.has_permission('manage_gallery')
);

create policy team_members_public_read
on public.team_members
for select
to anon, authenticated
using (
  status = 'published'
);

create policy team_members_manage
on public.team_members
for all
to authenticated
using (
  public.has_permission('manage_team')
)
with check (
  public.has_permission('manage_team')
);

create policy announcements_public_read
on public.announcements
for select
to anon, authenticated
using (
  status = 'published'
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at >= now())
);

create policy announcements_manage
on public.announcements
for all
to authenticated
using (
  public.has_permission('manage_announcements')
)
with check (
  public.has_permission('manage_announcements')
);

-- ============================================================
-- APPLICATIONS
-- ============================================================

create policy volunteer_applications_create
on public.volunteer_applications
for insert
to anon, authenticated
with check (
  status = 'submitted'
);

create policy volunteer_applications_manage
on public.volunteer_applications
for all
to authenticated
using (
  public.has_permission('review_volunteers')
)
with check (
  public.has_permission('review_volunteers')
);

create policy membership_applications_create
on public.membership_applications
for insert
to anon, authenticated
with check (
  status = 'submitted'
);

create policy membership_applications_manage
on public.membership_applications
for all
to authenticated
using (
  public.has_permission('review_memberships')
)
with check (
  public.has_permission('review_memberships')
);

create policy contact_submissions_create
on public.contact_submissions
for insert
to anon, authenticated
with check (
  status = 'new'
);

create policy contact_submissions_manage
on public.contact_submissions
for all
to authenticated
using (
  public.has_permission('manage_contact_submissions')
)
with check (
  public.has_permission('manage_contact_submissions')
);

-- ============================================================
-- EVENT REGISTRATIONS
-- ============================================================

create policy event_registrations_create
on public.event_registrations
for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.events e
    where e.id = event_id
      and e.publication_status = 'published'
      and e.registration_status = 'open'
  )
);

create policy event_registrations_manage
on public.event_registrations
for all
to authenticated
using (
  public.has_permission('manage_registrations')
)
with check (
  public.has_permission('manage_registrations')
);

-- ============================================================
-- MEMBERSHIP
-- ============================================================

create policy memberships_manage
on public.memberships
for all
to authenticated
using (
  public.has_permission('manage_memberships')
)
with check (
  public.has_permission('manage_memberships')
);

create policy membership_payments_manage
on public.membership_payments
for all
to authenticated
using (
  public.has_permission('manage_financial')
)
with check (
  public.has_permission('manage_financial')
);

-- ============================================================
-- FINANCIAL
-- ============================================================

create policy donations_manage
on public.donations
for all
to authenticated
using (
  public.has_permission('manage_donations')
)
with check (
  public.has_permission('manage_donations')
);

create policy payment_records_manage
on public.payment_records
for all
to authenticated
using (
  public.has_permission('manage_financial')
)
with check (
  public.has_permission('manage_financial')
);

-- ============================================================
-- DOCUMENTS
-- ============================================================

create policy documents_manage
on public.documents
for all
to authenticated
using (
  public.has_permission('access_sensitive_documents')
)
with check (
  public.has_permission('access_sensitive_documents')
);

-- ============================================================
-- ADMINISTRATION
-- ============================================================

create policy permissions_read
on public.permissions
for select
to authenticated
using (
  public.is_active_admin()
);

create policy permissions_manage
on public.permissions
for all
to authenticated
using (
  public.is_super_admin()
)
with check (
  public.is_super_admin()
);

create policy roles_read
on public.roles
for select
to authenticated
using (
  public.is_active_admin()
);

create policy roles_manage
on public.roles
for all
to authenticated
using (
  public.is_super_admin()
)
with check (
  public.is_super_admin()
);

create policy role_permissions_read
on public.role_permissions
for select
to authenticated
using (
  public.is_active_admin()
);

create policy role_permissions_manage
on public.role_permissions
for all
to authenticated
using (
  public.is_super_admin()
)
with check (
  public.is_super_admin()
);

create policy admin_users_self_read
on public.admin_users
for select
to authenticated
using (
  id = auth.uid()
  or public.is_super_admin()
);

create policy admin_users_manage
on public.admin_users
for all
to authenticated
using (
  public.is_super_admin()
)
with check (
  public.is_super_admin()
);

create policy audit_logs_read
on public.audit_logs
for select
to authenticated
using (
  public.has_permission('view_audit_logs')
);

create policy audit_logs_insert
on public.audit_logs
for insert
to authenticated
with check (
  admin_user_id = auth.uid()
  and public.is_active_admin()
);

-- No UPDATE or DELETE policy for audit logs.

-- ============================================================
-- ORGANIZATIONAL SETTINGS
-- ============================================================

create policy organizational_settings_read
on public.organizational_settings
for select
to authenticated
using (
  public.is_super_admin()
);

create policy organizational_settings_manage
on public.organizational_settings
for all
to authenticated
using (
  public.is_super_admin()
)
with check (
  public.is_super_admin()
);

commit;