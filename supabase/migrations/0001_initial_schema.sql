-- Chitkaar 2.0
-- Migration: 0001_initial_schema
-- Purpose: Initial relational database foundation
--
-- Source architecture:
-- ADR-0003: Data Model
-- ADR-0005: Database, RLS & Authorization
-- database-schema.md
-- permission-matrix.md
--
-- RLS policies are intentionally handled in a subsequent migration.
-- Marketplace functionality is intentionally excluded.

begin;

-- ============================================================
-- EXTENSIONS
-- ============================================================

create extension if not exists pgcrypto;

-- ============================================================
-- ENUMS
-- ============================================================

create type public.admin_status as enum (
  'active',
  'inactive'
);

create type public.role_code as enum (
  'super_admin',
  'sub_admin'
);

create type public.content_status as enum (
  'draft',
  'review',
  'approved',
  'published',
  'archived'
);

create type public.event_registration_status as enum (
  'open',
  'closed'
);

create type public.application_status as enum (
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'withdrawn'
);

create type public.registration_status as enum (
  'registered',
  'cancelled',
  'attended',
  'no_show'
);

create type public.membership_status as enum (
  'active',
  'expired',
  'suspended',
  'cancelled'
);

create type public.payment_status as enum (
  'pending',
  'successful',
  'failed',
  'refunded',
  'cancelled'
);

create type public.document_status as enum (
  'active',
  'archived',
  'deleted'
);

create type public.document_type as enum (
  'application_document',
  'membership_document',
  'government_id',
  'administrative_document',
  'other_private_document'
);

create type public.media_type as enum (
  'image',
  'video',
  'audio',
  'other'
);

create type public.payment_type as enum (
  'membership',
  'donation',
  'other'
);

-- ============================================================
-- PERMISSIONS
-- ============================================================

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROLES
-- ============================================================

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  code public.role_code not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROLE / PERMISSION RELATIONSHIP
-- ============================================================

create table public.role_permissions (
  role_id uuid not null
    references public.roles(id) on delete cascade,
  permission_id uuid not null
    references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

-- ============================================================
-- ADMIN USERS
-- ============================================================

create table public.admin_users (
  id uuid primary key
    references auth.users(id) on delete restrict,
  name text not null,
  email text not null,
  role_id uuid not null
    references public.roles(id) on delete restrict,
  status public.admin_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

create unique index admin_users_email_lower_idx
  on public.admin_users (lower(email));

create index admin_users_role_id_idx
  on public.admin_users (role_id);

create index admin_users_status_idx
  on public.admin_users (status);

-- ============================================================
-- AUDIT LOGS
-- ============================================================

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid
    references public.admin_users(id) on delete restrict,
  action text not null,
  resource_type text not null,
  resource_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_admin_user_id_idx
  on public.audit_logs (admin_user_id);

create index audit_logs_resource_idx
  on public.audit_logs (resource_type, resource_id);

create index audit_logs_created_at_idx
  on public.audit_logs (created_at desc);

-- ============================================================
-- PUBLIC CONTENT
-- ============================================================

create table public.pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  content text not null default '',
  status public.content_status not null default 'draft',
  created_by uuid
    references public.admin_users(id) on delete restrict,
  updated_by uuid
    references public.admin_users(id) on delete restrict,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pages_status_idx
  on public.pages (status);

create index pages_published_at_idx
  on public.pages (published_at);

-- ------------------------------------------------------------

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  content text not null default '',
  status public.content_status not null default 'draft',
  created_by uuid
    references public.admin_users(id) on delete restrict,
  updated_by uuid
    references public.admin_users(id) on delete restrict,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index programs_status_idx
  on public.programs (status);

create index programs_published_at_idx
  on public.programs (published_at);

-- ------------------------------------------------------------

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  content text not null default '',
  location text,
  start_at timestamptz not null,
  end_at timestamptz,
  registration_status public.event_registration_status
    not null default 'closed',
  publication_status public.content_status
    not null default 'draft',
  capacity integer,
  created_by uuid
    references public.admin_users(id) on delete restrict,
  updated_by uuid
    references public.admin_users(id) on delete restrict,
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint events_end_after_start_chk
    check (end_at is null or end_at >= start_at),

  constraint events_capacity_nonnegative_chk
    check (capacity is null or capacity >= 0)
);

create index events_publication_status_idx
  on public.events (publication_status);

create index events_registration_status_idx
  on public.events (registration_status);

create index events_start_at_idx
  on public.events (start_at);

create index events_published_at_idx
  on public.events (published_at);

-- ------------------------------------------------------------

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  content text not null default '',
  status public.content_status not null default 'draft',
  created_by uuid
    references public.admin_users(id) on delete restrict,
  updated_by uuid
    references public.admin_users(id) on delete restrict,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index stories_status_idx
  on public.stories (status);

create index stories_published_at_idx
  on public.stories (published_at);

-- ------------------------------------------------------------

create table public.gallery_media (
  id uuid primary key default gen_random_uuid(),
  file_reference text not null,
  title text,
  alt_text text,
  caption text,
  media_type public.media_type not null,
  status public.content_status not null default 'draft',
  uploaded_by uuid
    references public.admin_users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gallery_media_status_idx
  on public.gallery_media (status);

create index gallery_media_media_type_idx
  on public.gallery_media (media_type);

-- ------------------------------------------------------------

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  biography text,
  photo_media_id uuid
    references public.gallery_media(id) on delete set null,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint team_members_display_order_nonnegative_chk
    check (display_order >= 0)
);

create index team_members_status_idx
  on public.team_members (status);

create index team_members_display_order_idx
  on public.team_members (display_order);

-- ------------------------------------------------------------

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null default '',
  status public.content_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid
    references public.admin_users(id) on delete restrict,
  updated_by uuid
    references public.admin_users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint announcements_end_after_start_chk
    check (
      ends_at is null
      or starts_at is null
      or ends_at >= starts_at
    )
);

create index announcements_status_idx
  on public.announcements (status);

create index announcements_schedule_idx
  on public.announcements (starts_at, ends_at);

-- ============================================================
-- APPLICATIONS
-- ============================================================

create table public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  message text,
  status public.application_status not null default 'submitted',
  reviewed_by uuid
    references public.admin_users(id) on delete restrict,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index volunteer_applications_status_idx
  on public.volunteer_applications (status);

create index volunteer_applications_email_idx
  on public.volunteer_applications (lower(email));

create index volunteer_applications_reviewed_by_idx
  on public.volunteer_applications (reviewed_by);

-- ------------------------------------------------------------

create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  address text,
  application_data jsonb not null default '{}'::jsonb,
  status public.application_status not null default 'submitted',
  reviewed_by uuid
    references public.admin_users(id) on delete restrict,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index membership_applications_status_idx
  on public.membership_applications (status);

create index membership_applications_email_idx
  on public.membership_applications (lower(email));

create index membership_applications_reviewed_by_idx
  on public.membership_applications (reviewed_by);

-- ------------------------------------------------------------

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text not null default 'new',
  handled_by uuid
    references public.admin_users(id) on delete restrict,
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contact_submissions_status_idx
  on public.contact_submissions (status);

create index contact_submissions_created_at_idx
  on public.contact_submissions (created_at desc);

create index contact_submissions_handled_by_idx
  on public.contact_submissions (handled_by);

-- ============================================================
-- EVENT REGISTRATIONS
-- ============================================================

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null
    references public.events(id) on delete restrict,
  full_name text not null,
  email text not null,
  phone text,
  registration_data jsonb not null default '{}'::jsonb,
  status public.registration_status not null default 'registered',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index event_registrations_event_id_idx
  on public.event_registrations (event_id);

create index event_registrations_status_idx
  on public.event_registrations (status);

create index event_registrations_email_idx
  on public.event_registrations (lower(email));

-- ============================================================
-- MEMBERSHIP
-- ============================================================

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  membership_application_id uuid
    references public.membership_applications(id) on delete restrict,
  member_reference text not null unique,
  status public.membership_status not null default 'active',
  started_at timestamptz not null,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint memberships_expiry_after_start_chk
    check (
      expires_at is null
      or expires_at >= started_at
    )
);

create index memberships_application_id_idx
  on public.memberships (membership_application_id);

create index memberships_status_idx
  on public.memberships (status);

create index memberships_expires_at_idx
  on public.memberships (expires_at);

-- ------------------------------------------------------------

create table public.membership_payments (
  id uuid primary key default gen_random_uuid(),
  membership_id uuid not null
    references public.memberships(id) on delete restrict,
  amount numeric(12, 2) not null,
  currency text not null,
  status public.payment_status not null default 'pending',
  provider text,
  provider_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint membership_payments_amount_nonnegative_chk
    check (amount >= 0),

  constraint membership_payments_currency_not_blank_chk
    check (length(trim(currency)) > 0)
);

create index membership_payments_membership_id_idx
  on public.membership_payments (membership_id);

create index membership_payments_status_idx
  on public.membership_payments (status);

create unique index membership_payments_provider_reference_idx
  on public.membership_payments (provider, provider_reference)
  where provider is not null
    and provider_reference is not null;

-- ============================================================
-- DONATIONS
-- ============================================================

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text,
  donor_email text,
  amount numeric(12, 2) not null,
  currency text not null,
  status public.payment_status not null default 'pending',
  provider text,
  provider_reference text,
  donated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint donations_amount_nonnegative_chk
    check (amount >= 0),

  constraint donations_currency_not_blank_chk
    check (length(trim(currency)) > 0)
);

create index donations_status_idx
  on public.donations (status);

create index donations_donated_at_idx
  on public.donations (donated_at desc);

create unique index donations_provider_reference_idx
  on public.donations (provider, provider_reference)
  where provider is not null
    and provider_reference is not null;

-- ============================================================
-- PAYMENT RECORDS
-- ============================================================

create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  payment_type public.payment_type not null,
  reference_id uuid,
  amount numeric(12, 2) not null,
  currency text not null,
  status public.payment_status not null default 'pending',
  provider text,
  provider_reference text,
  metadata jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint payment_records_amount_nonnegative_chk
    check (amount >= 0),

  constraint payment_records_currency_not_blank_chk
    check (length(trim(currency)) > 0)
);

create index payment_records_type_reference_idx
  on public.payment_records (payment_type, reference_id);

create index payment_records_status_idx
  on public.payment_records (status);

create index payment_records_paid_at_idx
  on public.payment_records (paid_at desc);

create unique index payment_records_provider_reference_idx
  on public.payment_records (provider, provider_reference)
  where provider is not null
    and provider_reference is not null;

-- ============================================================
-- PRIVATE DOCUMENTS
-- ============================================================

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_type text not null,
  owner_id uuid not null,
  document_type public.document_type not null,
  file_reference text not null,
  status public.document_status not null default 'active',
  uploaded_by uuid
    references public.admin_users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint documents_owner_type_not_blank_chk
    check (length(trim(owner_type)) > 0),

  constraint documents_file_reference_not_blank_chk
    check (length(trim(file_reference)) > 0)
);

create index documents_owner_idx
  on public.documents (owner_type, owner_id);

create index documents_type_idx
  on public.documents (document_type);

create index documents_status_idx
  on public.documents (status);

create index documents_uploaded_by_idx
  on public.documents (uploaded_by);

-- ============================================================
-- ORGANIZATIONAL CONFIGURATION
-- ============================================================

create table public.organizational_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null,
  description text,
  updated_by uuid
    references public.admin_users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint organizational_settings_key_not_blank_chk
    check (length(trim(setting_key)) > 0)
);

create index organizational_settings_updated_by_idx
  on public.organizational_settings (updated_by);

-- ============================================================
-- COMMIT
-- ============================================================

commit;