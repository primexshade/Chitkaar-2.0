# Chitkaar 2.0 Permission Matrix

## Status

Proposed

## Purpose

This document defines the initial administrative permission model for
Chitkaar 2.0.

It translates the role and authorization principles defined in the
architecture ADRs into an explicit permission boundary that can later
be implemented through server-side authorization and PostgreSQL Row
Level Security.

The permission model follows least privilege.

Frontend visibility is not considered a security boundary.

---

## 1. Administrative Roles

Chitkaar 2.0 initially defines two administrative roles:

- Super Admin
- Sub Admin

There will initially be one Super Admin.

The permission model is intentionally extensible so additional
administrative roles can be introduced later without redesigning the
entire authorization architecture.

---

## 2. Public Access

Public visitors do not require authentication to access published
public website content.

Public visitors may:

- View published pages
- View published programs
- View published events
- View published stories
- View published team information
- View published gallery media
- View published announcements
- Submit permitted public forms

Public visitors must not have direct access to:

- Administrative interfaces
- Administrative accounts
- Applications submitted by other users
- Registrations submitted by other users
- Payment records
- Donation records
- Audit records
- Organizational configuration
- Private documents
- Government identification documents

---

## 3. Permission Principles

Authorization must follow these principles:

1. Deny by default.
2. Grant only the permissions required for a role's responsibilities.
3. Authentication does not imply authorization.
4. Frontend hiding must never be relied upon as a security control.
5. Server-side authorization must be performed before protected operations.
6. Database-level protection must provide an additional authorization boundary.
7. Sensitive operations require Super Admin authorization.
8. Private documents require explicit authorization.
9. Financial records must remain restricted.
10. Administrative actions should be auditable.
11. New permissions should be explicitly defined rather than inherited implicitly.

---

## 4. Permission Categories

Permissions are grouped into the following domains:

- Content
- Applications
- Registrations
- Membership
- Donations and Payments
- Documents
- Administration
- Audit
- Organizational Configuration

---

## 5. Permission Matrix

| Capability | Public | Sub Admin | Super Admin |
|---|---:|---:|---:|
| View published public content | Yes | Yes | Yes |
| Submit public forms | Yes | Yes | Yes |
| Access admin interface | No | Yes | Yes |
| Manage permitted public content | No | Yes | Yes |
| Publish content | No | Yes* | Yes |
| Archive content | No | Yes* | Yes |
| View volunteer applications | No | Yes* | Yes |
| Manage volunteer applications | No | Yes* | Yes |
| View membership applications | No | Yes* | Yes |
| Manage membership applications | No | Yes* | Yes |
| View event registrations | No | Yes* | Yes |
| Manage event registrations | No | Yes* | Yes |
| View contact submissions | No | Yes* | Yes |
| Manage contact submissions | No | Yes* | Yes |
| View financial records | No | No | Yes |
| Manage donations | No | No | Yes |
| Manage payment records | No | No | Yes |
| Access private documents | No | No* | Yes |
| Access government identification documents | No | No | Yes |
| Manage administrator accounts | No | No | Yes |
| Manage roles and permissions | No | No | Yes |
| View audit logs | No | No* | Yes |
| Manage organizational configuration | No | No | Yes |

`*` Permissions marked with an asterisk are subject to the specific
operational permission assigned to the Sub Admin.

---

## 6. Super Admin

The Super Admin is the highest administrative authority.

The Super Admin may:

- Manage all permitted public content.
- Review and manage applications.
- Review and manage registrations.
- Manage membership workflows.
- Manage financial and donation records.
- Access protected organizational records.
- Access private documents where required.
- Access government identification documents where required.
- Create and manage Sub Admin accounts.
- Assign administrative permissions.
- Modify organizational configuration.
- Review audit records.
- Perform sensitive administrative operations.

Super Admin access must still pass through the application's
authorization layer.

The Super Admin role must not be treated as a reason to bypass
application-level validation, database constraints, auditability, or
security controls.

---

## 7. Sub Admin

Sub Admins exist to perform operational tasks without receiving
unrestricted access to organizational data.

A Sub Admin may receive permissions necessary for assigned
responsibilities.

Potential operational responsibilities include:

- Managing appropriate public content.
- Managing events.
- Reviewing appropriate applications.
- Managing appropriate registrations.
- Handling operational contact submissions.
- Performing other explicitly assigned administrative tasks.

A Sub Admin must not automatically receive access to:

- Financial records
- Donation records
- Payment records
- Administrator credentials
- Authentication configuration
- Government identification documents
- Sensitive organizational configuration
- Unrestricted audit records
- Other protected information outside their assigned responsibility

Sub Admin permissions should be explicit rather than inferred from
frontend navigation.

---

## 8. Content Permissions

Public content includes:

- Pages
- Programs
- Events
- Stories
- Team members
- Gallery media
- Announcements

Content should support an appropriate lifecycle.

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
---

## 9. Application Permissions

Applications include volunteer and membership applications submitted
through first-party Chitkaar forms.

Application access must be restricted according to the administrator's
assigned operational permissions.

A Sub Admin may:

- View applications within their assigned responsibility.
- Review application information required for that responsibility.
- Update permitted application workflow states.
- Add permitted operational notes.
- Perform other explicitly assigned application actions.

A Sub Admin must not receive access to application data outside their
assigned responsibility.

A Super Admin may:

- View all applications.
- Manage application workflows.
- Assign operational access to Sub Admins.
- Perform sensitive application operations.

Government identification documents and other highly sensitive
information remain subject to their own explicit authorization rules.

---

## 10. Registration Permissions

Event registrations are operational records associated with public
events.

A Sub Admin may access registration records only when the relevant
registration-management permission has been explicitly assigned.

Permitted operations may include:

- Viewing assigned event registrations.
- Managing registration workflow states.
- Handling operational registration information.
- Performing other explicitly assigned registration tasks.

A Sub Admin must not gain access to financial information merely by
having registration-management permission.

A Super Admin may access and manage all registration records.

---

## 11. Membership Permissions

Membership records are organizational records and may contain
information that requires restricted access.

A Sub Admin may manage membership information only when explicitly
assigned the relevant membership permission.

Membership permissions must not automatically grant access to:

- Financial records
- Payment records
- Government identification documents
- Administrative credentials
- Organizational configuration

A Super Admin may manage the complete membership workflow.

---

## 12. Donation and Payment Permissions

Donation and payment information is restricted to the Super Admin by
default.

Sub Admins must not receive access to:

- Donation records
- Payment records
- Financial records
- Financial reconciliation information
- Sensitive payment-related organizational information

unless a future architecture decision explicitly changes this boundary.

Payment-related permissions must never be inferred from access to
events, registrations, memberships, or public content.

The Super Admin may:

- View donation records.
- Manage donation records.
- View payment records.
- Manage payment records.
- Perform financial administrative operations.
- Review financial activity through permitted administrative workflows.

Financial operations should be auditable.

---

## 13. Document Permissions

Documents are divided into public media and private documents.

Public media may be displayed to public visitors when the associated
content is published.

Private documents require explicit authorization.

Sub Admins must not automatically receive access to private documents.

Access to private documents must be granted only when required for an
explicit operational responsibility.

Government identification documents are a separate high-sensitivity
category.

They are restricted to the Super Admin by default.

Document access should be auditable where technically supported.

Private document URLs or storage references must not be exposed through
public application responses.

---

## 14. Administrative Account Permissions

Administrative account management is restricted to the Super Admin.

The Super Admin may:

- Create Sub Admin accounts.
- Disable Sub Admin accounts.
- Modify assigned Sub Admin permissions.
- Review administrative account status.
- Perform other administrative account operations.

Sub Admins must not:

- Create administrative accounts.
- Modify their own role.
- Modify another administrator's role.
- Grant permissions.
- Access authentication configuration.
- Access administrator credentials.

Authentication credentials must never be exposed through application
interfaces.

---

## 15. Audit Permissions

Administrative actions should generate auditable records for
security-sensitive and organizationally significant operations.

The audit system should capture, where appropriate:

- Actor
- Action
- Target record
- Timestamp
- Relevant operation metadata

Audit records must not be treated as ordinary application content.

The Super Admin may review audit records.

Sub Admin access to audit information must be explicitly assigned and
must be limited to the minimum information required for their
responsibility.

Audit records must not expose sensitive credentials or secrets.

---

## 16. Organizational Configuration Permissions

Organizational configuration controls system-wide behavior and
organizational settings.

Access is restricted to the Super Admin.

Sub Admins must not automatically receive permission to modify:

- Organizational configuration
- Authentication configuration
- Administrative role configuration
- Financial configuration
- Security-sensitive system settings

Configuration changes should be validated server-side and should be
auditable.

---

## 17. Permission Assignment

Sub Admin permissions must be explicitly assigned.

A Sub Admin's effective permissions should be determined by:

```text
Administrator Identity
        ↓
Assigned Role
        ↓
Explicit Permissions
        ↓
Server-Side Authorization
        ↓
Database Authorization