# Chitkaar 2.0 Database Schema

## Status

Proposed

## Purpose

This document defines the concrete relational data model for Chitkaar 2.0.

It translates the domain decisions established in ADR-0003 into a
database-oriented structure that can be implemented using PostgreSQL.

The schema is intentionally limited to currently required organizational
functionality. Future marketplace functionality is not modeled until the
requirement becomes real.

## Database Principles

The database must:

- Use PostgreSQL as the authoritative source of truth.
- Maintain clear separation between business domains.
- Use strong relational constraints where appropriate.
- Avoid unnecessary denormalization.
- Keep sensitive information separated from public content.
- Support administrative review workflows.
- Support content publishing workflows.
- Preserve auditability.
- Support Row Level Security.
- Remain portable through standard PostgreSQL-compatible tooling.
- Avoid provider-specific abstractions where practical.

## 1. Identity and Administration

### admin_users

Represents an authenticated administrator who can access the administrative
system.

Suggested fields:

- `id`
- `name`
- `email`
- `role_id`
- `status`
- `created_at`
- `updated_at`
- `last_login_at`

Admin users are separate from public users and applicants.

A person submitting a volunteer or membership application does not
automatically receive an administrative account.

### roles

Represents an administrative access level.

Initial roles:

- `super_admin`
- `sub_admin`

The system should allow additional roles or permission groups in the future
without requiring a fundamental data-model redesign.

### permissions

Represents an individual administrative capability.

Examples include:

- `manage_events`
- `manage_programs`
- `manage_stories`
- `manage_gallery`
- `manage_team`
- `review_volunteers`
- `review_memberships`
- `manage_registrations`
- `manage_donations`
- `manage_financial_configuration`
- `manage_admins`
- `access_sensitive_documents`
- `publish_content`

Permissions must be evaluated server-side.

Frontend controls may hide unavailable actions, but frontend visibility must
never be treated as authorization.

### role_permissions

Represents the relationship between administrative roles and permissions.

Permissions should be represented separately from roles so that permissions
can remain granular and additional roles or permission groups can be added
later.

### audit_logs

Records important administrative and security-sensitive actions.

Suggested fields:

- `id`
- `admin_user_id`
- `action`
- `resource_type`
- `resource_id`
- `metadata`
- `created_at`

Examples include:

- Event created
- Event closed
- Story edited
- Content published
- Application reviewed
- Document accessed
- Admin permission changed
- Financial configuration changed

Audit records should be append-oriented and should not be casually editable
through the normal administration interface.

## 2. Public Content

Public content represents information that can eventually be managed through
the administrative interface.

### pages

Represents a managed website page.

Suggested fields:

- `id`
- `title`
- `slug`
- `content`
- `status`
- `created_by`
- `updated_by`
- `published_at`
- `created_at`
- `updated_at`

### programs

Represents a Chitkaar program or area of work.

Suggested fields:

- `id`
- `title`
- `slug`
- `description`
- `content`
- `status`
- `created_by`
- `updated_by`
- `published_at`
- `created_at`
- `updated_at`

Programs may eventually be associated with stories, gallery media, events,
or other content.

### events

Represents an organizational event.

Suggested fields:

- `id`
- `title`
- `slug`
- `description`
- `content`
- `location`
- `start_at`
- `end_at`
- `registration_status`
- `publication_status`
- `capacity`
- `created_by`
- `updated_by`
- `published_at`
- `closed_at`
- `created_at`
- `updated_at`

The model must support:

- Draft events
- Published events
- Registration
- Event closure
- Archived events

Event closure must be distinct from deletion.

Historical registration records should not disappear simply because an event
is closed.

### stories

Represents an approved Chitkaar story or impact narrative.

Suggested fields:

- `id`
- `title`
- `slug`
- `summary`
- `content`
- `status`
- `created_by`
- `updated_by`
- `published_at`
- `created_at`
- `updated_at`

Stories must only contain verified information.

### team_members

Represents a person publicly presented as part of Chitkaar.

Suggested fields:

- `id`
- `name`
- `role`
- `biography`
- `photo_media_id`
- `display_order`
- `status`
- `created_at`
- `updated_at`

No person should be published as a team member without verified
organizational approval.

### gallery_media

Represents public-facing media.

Suggested fields:

- `id`
- `file_reference`
- `title`
- `alt_text`
- `caption`
- `media_type`
- `status`
- `uploaded_by`
- `created_at`
- `updated_at`

Gallery media is public content and must remain conceptually separate from
private application documents.

### announcements

Represents temporary or important organizational communication.

Suggested fields:

- `id`
- `title`
- `content`
- `status`
- `starts_at`
- `ends_at`
- `created_by`
- `updated_by`
- `created_at`
- `updated_at`

## 3. Content Lifecycle

Managed content should support a controlled lifecycle.

The initial lifecycle is:

```text
Draft
  ↓
Review
  ↓
Approved
  ↓
Published
  ↓
Archived
## 4. Applications

Applications represent submissions made by people who want to participate
in Chitkaar activities or become members.

Applications are separate from administrative identities.

### volunteer_applications

Represents a volunteer application submitted through the public website.

Suggested fields:

- `id`
- `full_name`
- `email`
- `phone`
- `message`
- `status`
- `reviewed_by`
- `reviewed_at`
- `created_at`
- `updated_at`

The application status should support an explicit review workflow.

Initial statuses may include:

- `submitted`
- `under_review`
- `approved`
- `rejected`
- `withdrawn`

Volunteer applications must not automatically create administrative
accounts.

### membership_applications

Represents an application to become a Chitkaar member.

Suggested fields:

- `id`
- `full_name`
- `email`
- `phone`
- `address`
- `application_data`
- `status`
- `reviewed_by`
- `reviewed_at`
- `created_at`
- `updated_at`

Membership application data may contain personal information and must
therefore be protected from public access.

Membership applications should support an explicit administrative review
workflow.

### contact_submissions

Represents a message submitted through the public contact form.

Suggested fields:

- `id`
- `name`
- `email`
- `phone`
- `subject`
- `message`
- `status`
- `handled_by`
- `handled_at`
- `created_at`
- `updated_at`

Contact submissions are private operational records.

They must not be exposed through public content queries.

Administrative access should be restricted according to the permission
assigned to the administrator.
## 5. Event Registrations

Event registrations represent people registering for published Chitkaar
events.

Registrations must remain separate from event content so that closing or
archiving an event does not remove historical registration records.

### event_registrations

Represents a registration submitted for a specific event.

Suggested fields:

- `id`
- `event_id`
- `full_name`
- `email`
- `phone`
- `registration_data`
- `status`
- `created_at`
- `updated_at`

The `event_id` must reference an existing event.

Initial registration statuses may include:

- `registered`
- `cancelled`
- `attended`
- `no_show`

Registration must only be accepted when the corresponding event permits
registration.

Event capacity, when configured, must be enforced by the application and,
where appropriate, supported by database constraints or transactional
logic.

Closing an event must prevent new registrations without deleting existing
registration records.

Historical registrations must remain available to authorized
administrators for operational and audit purposes.

Public users must not be able to access registration records submitted by
other users.

Administrative access must follow the permission assigned to the
administrator.
## 6. Membership

Membership represents an approved relationship between a person and
Chitkaar.

A membership should only be created through the appropriate membership
workflow and should remain separate from the original application record.

### memberships

Represents an active or historical Chitkaar membership.

Suggested fields:

- `id`
- `membership_application_id`
- `member_reference`
- `status`
- `started_at`
- `expires_at`
- `created_at`
- `updated_at`

Initial membership statuses may include:

- `active`
- `expired`
- `suspended`
- `cancelled`

A membership should reference the membership application that resulted in
its creation where such an application exists.

Membership records must not be publicly writable.

Administrative operations involving memberships must require the appropriate
membership permissions.

Historical membership records should be retained when a membership expires
or is cancelled.

### membership_payments

Represents a payment associated with a membership.

Suggested fields:

- `id`
- `membership_id`
- `amount`
- `currency`
- `status`
- `provider`
- `provider_reference`
- `paid_at`
- `created_at`
- `updated_at`

Initial payment statuses may include:

- `pending`
- `successful`
- `failed`
- `refunded`
- `cancelled`

Payment records must remain separate from ordinary membership information.

Payment provider references may be stored for reconciliation, but payment
credentials or sensitive payment authentication data must not be stored in
the application database.

Financial information must not be exposed through public membership
queries.

Access to membership payment records is restricted to authorized
administrators according to the permission model.
## 7. Donations and Payments

Donations and payment records represent financial activity associated with
Chitkaar.

Financial records must remain separate from public content, applications,
and ordinary administrative data.

### donations

Represents a donation made to Chitkaar.

Suggested fields:

- `id`
- `donor_name`
- `donor_email`
- `amount`
- `currency`
- `status`
- `provider`
- `provider_reference`
- `donated_at`
- `created_at`
- `updated_at`

Initial donation statuses may include:

- `pending`
- `successful`
- `failed`
- `refunded`
- `cancelled`

Donations may be associated with a payment record when the donation is
processed through a payment provider.

Donation records must not be publicly readable.

Donor information must be handled as private information and exposed only
to authorized administrative operations.

### payment_records

Represents a financial transaction processed through an external payment
provider.

Suggested fields:

- `id`
- `payment_type`
- `reference_id`
- `amount`
- `currency`
- `status`
- `provider`
- `provider_reference`
- `metadata`
- `paid_at`
- `created_at`
- `updated_at`

`payment_type` identifies the business purpose of the transaction, such as
membership payment or donation.

`reference_id` identifies the associated business record where applicable.

Payment records must be treated as financial records and must not be
exposed through public APIs or public database queries.

The application database must not store raw card numbers, CVV values,
payment passwords, authentication secrets, or other sensitive payment
credentials.

Payment providers should be responsible for handling payment credentials.

Financial operations must be auditable.

Access to financial records is restricted to authorized administrators and
is not included in the default Sub Admin permission set.
## 8. Documents

Documents represent files uploaded to or stored by Chitkaar.

Documents must remain separate from public gallery media.

Private documents must never be exposed through public content queries.

### documents

Represents a private document associated with an application,
membership, administrative record, or other authorized business entity.

Suggested fields:

- `id`
- `owner_type`
- `owner_id`
- `document_type`
- `file_reference`
- `status`
- `uploaded_by`
- `created_at`
- `updated_at`

Document types may include:

- `application_document`
- `membership_document`
- `government_id`
- `administrative_document`
- `other_private_document`

Government identification documents require the strongest access
restrictions.

Document access must be authorized server-side before the file reference
or document contents are made available.

The database must not expose private document storage locations through
public queries.

Private documents should use protected storage with access controlled
independently from public gallery media.

Document access should be auditable, particularly for government
identification documents and other highly sensitive records.

Deleting a business record must not automatically result in uncontrolled
orphaned private files. Document lifecycle and retention behavior must be
defined explicitly.

Sub Admin access to documents must be granted only when explicitly required
by the assigned operational permission.

Government identification documents must not be included in the default
Sub Admin permission set.
## 9. Organizational Configuration

Organizational configuration represents controlled information that affects
how Chitkaar operates or how organizational information is presented.

Configuration must remain separate from ordinary public content and must not
be editable by unauthorized administrators.

### organizational_settings

Represents controlled organization-level configuration.

Suggested fields:

- `id`
- `setting_key`
- `setting_value`
- `description`
- `updated_by`
- `created_at`
- `updated_at`

Potential configuration may include:

- Official organization name
- Official contact information
- Official website information
- Social media references
- Donation configuration
- Membership configuration
- Event registration configuration
- Public communication settings

Configuration values must only contain information appropriate for their
intended purpose.

Sensitive credentials, authentication secrets, payment secrets, API keys,
or other security-sensitive values must not be stored as ordinary
organizational configuration.

Organizational configuration must be protected by server-side
authorization.

Only the Super Admin should have unrestricted access to organizational
configuration under the initial permission model.

Changes to organizational configuration must be auditable.
## 10. Relationships

The database should use explicit foreign-key relationships where a
relationship represents a stable business dependency.

The following relationships define the initial relational structure.

### Identity and Administration

- `admin_users.role_id` references `roles.id`.
- `role_permissions.role_id` references `roles.id`.
- `role_permissions.permission_id` references `permissions.id`.
- `audit_logs.admin_user_id` references `admin_users.id`.
- Content records created or updated by administrators should reference
  `admin_users.id` where applicable.

### Public Content

- `team_members.photo_media_id` references `gallery_media.id` where a team
  member has an associated public photograph.
- Other content relationships should be introduced only when the business
  requirement is established.

### Applications and Participation

- `event_registrations.event_id` references `events.id`.
- `memberships.membership_application_id` references
  `membership_applications.id`.
- `membership_payments.membership_id` references `memberships.id`.

### Financial Records

- `payment_records` may reference the business record associated with the
  transaction through an explicit reference strategy.
- Donation records may be associated with their corresponding payment
  record where applicable.
- Membership payments must remain associated with the corresponding
  membership.

### Documents

Documents may belong to different business domains.

The initial document model uses:

- `owner_type`
- `owner_id`

to associate a document with its owning business record.

The application layer must validate that the referenced owner exists and
that the requesting administrator is authorized to access the document.

### Organizational Configuration

- `organizational_settings.updated_by` references `admin_users.id`.

Relationships must preserve historical records where business history
requires retention.

For example, closing an event must not remove its registrations, and
expiration of a membership must not remove its historical payment records.

Cascading deletes should therefore be used cautiously, particularly across
applications, registrations, memberships, payments, donations, audit logs,
and private documents.
## 11. Constraints and Integrity

The database must enforce data integrity wherever a rule can be represented
reliably at the database level.

Application validation remains necessary, but critical integrity rules must
not depend exclusively on frontend or application behavior.

### Identifiers

- Primary keys must uniquely identify records.
- Foreign keys must reference valid related records.
- Identifier values should use a consistent strategy across the schema.
- Public-facing slugs must be unique within their applicable content
  domain.

### Required Fields

Fields required for a valid business record must be non-null.

Examples include:

- Content titles
- Content slugs
- Application contact information
- Event start times
- Membership status
- Financial transaction amounts
- Document references

Optional fields should remain nullable only when the absence of a value has
a valid business meaning.

### Status Values

Status fields must use controlled values rather than arbitrary strings.

The database or application layer must prevent unsupported status values
from being persisted.

Status transitions must follow the workflow defined for the corresponding
business domain.

### Content Integrity

Published public content must satisfy the required validation rules before
publication.

A record must not be considered publicly published merely because a
frontend marks it as published.

Publication must pass through the authorized server-side workflow.

### Event Integrity

- `end_at` must not occur before `start_at`.
- Event capacity, when present, must not be negative.
- Registrations must reference an existing event.
- Closed events must not accept new registrations.
- Existing registrations must remain intact when an event is closed.

### Membership Integrity

- Membership records must reference valid membership applications where
  applicable.
- Membership payment amounts must not be negative.
- Membership status must use an approved value.
- Historical memberships must remain distinguishable from currently active
  memberships.

### Financial Integrity

Financial amounts must use an appropriate exact numeric representation.

Floating-point values must not be used for monetary amounts.

Currency must be explicitly represented for financial records.

Financial transaction status must use controlled values.

Payment provider references should be uniquely constrained where the provider
and transaction model require uniqueness.

### Document Integrity

Every document must have a valid storage reference.

Document ownership must be validated before access is granted.

Government identification documents must use an explicitly restricted
document type.

### Administrative Integrity

Administrator accounts must reference valid roles.

Role-permission relationships must not contain duplicate assignments.

Inactive administrator accounts must not be permitted to perform
administrative operations.

### Audit Integrity

Audit records must retain the identity of the administrator responsible
for an auditable action where an authenticated administrator initiated the
action.

Audit records should not be modified through ordinary administrative
workflows.

Integrity constraints must complement, rather than replace, server-side
authorization and validation.
## 12. Timestamps and Identifiers

The schema should use consistent conventions for identifiers and timestamps
across all business domains.

### Identifiers

Each persistent business entity should have a stable primary identifier.

Identifiers should not depend on human-readable names, emails, slugs, or
other mutable business attributes.

Public-facing identifiers should not expose sensitive internal information.

Where records are referenced across domains, foreign keys should use the
corresponding stable identifier.

### Timestamps

Persistent records should use consistent timestamp fields where applicable.

The default convention is:

- `created_at` — when the record was created.
- `updated_at` — when the record was last materially updated.

Domain-specific timestamps may be added when they represent meaningful
business events.

Examples include:

- `published_at`
- `reviewed_at`
- `closed_at`
- `started_at`
- `expires_at`
- `paid_at`
- `donated_at`
- `last_login_at`

Timestamps should represent actual events rather than being used as
general-purpose status indicators.

Timestamp handling should be consistent across the application and database.

The application should avoid relying on client-provided timestamps for
security-sensitive or auditable operations.

Server-generated timestamps should be used for creation, modification, and
security-sensitive events wherever appropriate.
## 13. Row Level Security

Row Level Security (RLS) must provide a database-level authorization boundary
in addition to application-level server-side authorization.

RLS policies must follow the principle of least privilege.

### Public Content

Published public content may be readable without authentication.

Draft, review, approved, and archived content must not be publicly readable
unless explicitly required by the application workflow.

Administrative users may access content according to their assigned
permissions.

### Applications

Volunteer applications, membership applications, and contact submissions are
private by default.

Public users may create permitted submissions but must not read submissions
after creation unless an explicit user-facing workflow requires it.

Administrative users may access submissions only according to their assigned
permissions.

### Event Registrations

Event registration records are private.

Public users may create a registration through an approved application
workflow.

Users must not be able to enumerate or modify registrations belonging to
other users.

Administrative access must be permission-controlled.

### Membership

Membership records are private organizational records.

Administrative access must be explicitly authorized.

Membership information must not become publicly readable through content
queries or public APIs.

### Donations and Payments

Donation records and payment records are restricted resources.

They must not be publicly readable.

Sub Admins must not receive financial access unless the permission model is
explicitly changed in a future architectural decision.

Financial records must be accessible only to explicitly authorized
administrative operations.

### Documents

Private documents must be stored separately from public media.

Document metadata and document contents must both be protected.

Government identification documents require the strongest access boundary
defined by the application.

Documents must never become publicly accessible through predictable storage
paths or client-side visibility controls.

### Administrative Accounts

Administrative account records must not be publicly readable or writable.

Only explicitly authorized administrative operations may create, modify,
deactivate, or manage administrator accounts.

Role and permission changes require Super Admin authorization.

### Audit Logs

Audit logs are private administrative records.

Normal administrative users must not be able to modify audit records through
the application.

Access to audit records must be permission-controlled.

Audit policies should favor append-only behavior.

### Organizational Configuration

Organizational configuration is private administrative data.

Only explicitly authorized administrative operations may modify configuration.

Configuration data must not be exposed through public content endpoints.

### Service Role and Server Access

Privileged database credentials must never be exposed to the browser.

Server-side privileged operations must remain behind explicit application
authorization checks.

Use of elevated database privileges must be limited to operations that
actually require them.

RLS must not be treated as a replacement for server-side authorization.

The application authorization layer and database authorization layer should
provide defense in depth.

### Policy Design Rules

RLS policies should:

1. Deny access by default.
2. Explicitly define allowed operations.
3. Separate public read access from administrative access.
4. Prevent cross-user access to private submissions.
5. Prevent unauthorized financial access.
6. Prevent unauthorized document access.
7. Prevent unauthorized role or permission changes.
8. Avoid policies that depend on frontend behavior.
9. Be tested against both authorized and unauthorized access paths.
10. Be reviewed whenever a new protected resource is introduced.