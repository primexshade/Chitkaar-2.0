begin;

insert into public.roles (code, name, description)
values
  ('super_admin', 'Super Administrator', 'Full administrative access'),
  ('sub_admin', 'Sub Administrator', 'Restricted administrative access')
on conflict (code) do nothing;

insert into public.permissions (code, description)
values
  ('manage_pages', 'Create, update, publish and archive pages'),
  ('manage_programs', 'Manage programs'),
  ('manage_events', 'Manage events'),
  ('manage_stories', 'Manage stories'),
  ('manage_gallery', 'Manage gallery media'),
  ('manage_team', 'Manage team members'),
  ('manage_announcements', 'Manage announcements'),
  ('review_volunteers', 'Review volunteer applications'),
  ('review_memberships', 'Review membership applications'),
  ('manage_contact_submissions', 'Manage contact submissions'),
  ('manage_registrations', 'Manage event registrations'),
  ('manage_memberships', 'Manage memberships'),
  ('manage_financial', 'Manage financial records'),
  ('manage_donations', 'Manage donations'),
  ('access_sensitive_documents', 'Access sensitive documents'),
  ('view_audit_logs', 'View audit logs')
on conflict (code) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.code = 'super_admin'
on conflict (role_id, permission_id) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p
  on p.code in (
    'manage_pages',
    'manage_programs',
    'manage_events',
    'manage_stories',
    'manage_gallery',
    'manage_team',
    'manage_announcements',
    'review_volunteers',
    'review_memberships',
    'manage_contact_submissions',
    'manage_registrations'
  )
where r.code = 'sub_admin'
on conflict (role_id, permission_id) do nothing;

commit;
