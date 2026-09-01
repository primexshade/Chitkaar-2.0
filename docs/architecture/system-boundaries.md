# Chitkaar 2.0 System Boundaries

## Status

Proposed

## Purpose

This document defines the architectural boundaries between the major
systems that make up Chitkaar 2.0.

The purpose is to establish where data, authentication, authorization,
application logic, file storage, and public presentation belong.

These boundaries are intended to prevent business logic and security
responsibilities from becoming distributed unpredictably across the
frontend, backend, database, and external services.

The system should follow least privilege and deny-by-default principles.

---

## 1. System Boundary Overview

Chitkaar 2.0 consists of the following major boundaries:

1. Public Web Application
2. Administrative Application
3. Application Server
4. Authentication System
5. PostgreSQL Database
6. Private Object/File Storage
7. Public Media Storage
8. External Services
9. Future Marketplace Boundary

Each boundary has a distinct responsibility.

No boundary should implicitly assume the responsibilities of another
boundary.

---

## 2. Public Web Application

The public web application is responsible for presenting approved public
organizational information.

It may display:

- Pages
- Programs
- Events
- Stories
- Team information
- Gallery media
- Announcements
- Public contact information

The public application may also provide permitted public forms.

The public application must not expose:

- Administrative credentials
- Private applications
- Private registrations
- Financial records
- Donation records
- Payment records
- Private documents
- Government identification documents
- Administrative configuration
- Audit records

Public visibility must be based on published content state.

---

## 3. Administrative Application

The administrative application provides authenticated interfaces for
authorized Chitkaar administrators.

It may provide interfaces for:

- Content management
- Application review
- Registration management
- Membership management
- Donation management where authorized
- Document management where authorized
- Administrative configuration
- Audit review where authorized

The administrative application is not itself an authorization boundary.

Hiding an administrative control from the interface does not grant or
remove permission.

Every protected operation must be authorized server-side.

---

## 4. Application Server

The application server is responsible for enforcing application-level
business rules and authorization.

Protected operations must pass through the server before modifying
protected data.

The application server is responsible for:

- Authentication state handling
- Authorization checks
- Permission evaluation
- Input validation
- Business rules
- Workflow transitions
- Database access
- File access authorization
- Audit event creation
- Integration with external services

The server must not trust:

- Client-provided roles
- Client-provided permissions
- Hidden frontend controls
- Client-provided ownership claims
- Unvalidated form data

---

## 5. Authentication Boundary

Authentication establishes the identity of an administrator.

Authentication does not automatically establish authorization.

The authentication system is responsible for:

- Administrator identity
- Authentication credentials
- Session management
- Authentication lifecycle
- Login and logout
- Account recovery where supported

Authentication credentials must not be stored directly in the Chitkaar
application database.

Application authorization remains the responsibility of the Chitkaar
authorization layer.

---

## 6. PostgreSQL Database Boundary

PostgreSQL is the authoritative source of truth for persistent
organizational data.

The database stores structured application data including:

- Administrative records
- Roles
- Permissions
- Public content
- Applications
- Registrations
- Membership records
- Financial records
- Document metadata
- Organizational configuration
- Audit records

The database must enforce appropriate:

- Primary keys
- Foreign keys
- Unique constraints
- Not-null constraints
- Check constraints
- Referential integrity
- Row Level Security policies

The database must not be treated as merely a passive storage layer.

Database constraints provide an additional integrity and security
boundary.

---

## 7. Database Access

Database access must be performed according to the sensitivity of the
operation.

Public reads may access only data explicitly designated as public.

Authenticated administrative operations must pass through the
application authorization layer.

Sensitive operations must additionally be protected by appropriate
database-level controls.

Direct unrestricted database access from the browser is prohibited.

Database credentials must never be exposed to client-side code.

---

## 8. Row Level Security Boundary

PostgreSQL Row Level Security provides a database-level authorization
boundary.

RLS policies must be designed according to the application's actual
authorization model.

RLS should protect:

- Private applications
- Private registrations
- Membership records
- Financial records
- Donation records
- Private documents
- Administrative records
- Audit records
- Organizational configuration

Public content may have policies that permit access only to records in
an explicitly publishable state.

RLS must not be replaced by frontend filtering.

---

## 9. Service Role and Server Access

Any database or storage service role with elevated privileges must remain
server-side.

Service-role credentials must never be:

- Sent to the browser
- Embedded in client-side JavaScript
- Stored in public files
- Exposed through public API responses
- Included in frontend environment variables

Elevated service access must be limited to operations that genuinely
require it.

Where possible, normal application access should use the least
privileged available identity.

---

## 10. Public Media Storage

Public media storage contains assets intentionally published to the
public website.

Examples include:

- Published gallery images
- Public team photographs
- Public event media
- Public organizational graphics

A public media asset must not contain private application information,
government identification documents, payment information, or other
sensitive data.

Publishing a media asset must be an explicit administrative action.

---

## 11. Private Object/File Storage

Private storage is used for documents and files that require restricted
access.

Examples may include:

- Volunteer documents
- Membership documents
- Government identification documents
- Internal organizational documents
- Other protected uploads

Private files must not be exposed through permanent public URLs.

Access should use an authorization-controlled mechanism such as
server-mediated retrieval or appropriately scoped temporary access.

File metadata may be stored in PostgreSQL while the file contents remain
in object storage.

---

## 12. Document Access Boundary

Document access is more sensitive than ordinary content access.

A user who can view an application must not automatically receive access
to every document associated with that application.

Document access must be explicitly authorized.

Government identification documents require the strongest practical
access restrictions.

Document access should be auditable.

The system should record important document access events in the audit
log.

---

## 13. Public Forms

Public forms may submit information without requiring administrative
authentication.

Examples include:

- Contact submissions
- Volunteer applications
- Membership applications
- Event registrations

Public form submissions must be treated as untrusted input.

The server must perform:

- Validation
- Sanitization where appropriate
- Required-field checks
- Business-rule validation
- Rate limiting where appropriate
- Abuse protection where appropriate

The browser must never be trusted to enforce these rules.

---

## 14. Applications and Participation

Application and participation data is private by default.

This includes:

- Volunteer applications
- Membership applications
- Event registrations
- Contact submissions

A public user may submit permitted information but must not gain
general access to the resulting organizational records.

Administrative access is controlled by explicit permissions.

---

## 15. Financial Boundary

Financial information is a restricted organizational domain.

This includes:

- Donations
- Payment records
- Membership payments
- Financial configuration

Financial records must not be exposed through public APIs.

Sub Admins must not receive financial access unless the permission model
explicitly changes in a future architectural decision.

Financial operations must be validated server-side and should be
auditable.

---

## 16. Organizational Configuration

Organizational configuration is private administrative data.

Examples include:

- Organizational contact configuration
- Administrative settings
- Operational configuration
- Sensitive system configuration

Configuration values must not be exposed publicly unless they are
explicitly designated as public content.

Secrets and credentials do not belong in ordinary organizational
configuration records.

Secrets must remain in the appropriate secret-management or environment
configuration mechanism.

---

## 17. Audit Boundary

Audit logs provide a record of important administrative and
security-sensitive actions.

Audit records should capture events such as:

- Content publication
- Content archival
- Application review
- Document access
- Permission changes
- Administrator changes
- Financial configuration changes
- Sensitive administrative operations

Audit records are not ordinary application content.

They should be append-oriented and protected against casual modification
or deletion.

Access to audit records must itself be authorized.

---

## 18. External Services

External services may be used for capabilities that should not be
implemented directly inside the core application.

Potential examples include:

- Authentication
- Email delivery
- Object storage
- Payment processing
- Monitoring
- Analytics

External services must not become the authoritative source of Chitkaar
business data unless explicitly decided by a future architecture
decision.

External integrations must have clearly defined data boundaries.

Only the minimum necessary information should be transmitted to an
external service.

---

## 19. Payment Provider Boundary

Payment processing should be isolated from the core financial data
model.

A payment provider may handle payment execution and provider-specific
transaction processing.

Chitkaar should retain the application-level financial record required
for organizational operations.

Provider credentials and secret keys must remain server-side.

Payment status received from an external provider must be validated
before changing internal financial records.

Payment-related operations should be auditable.

---

## 20. Email Boundary

Email delivery is an external capability.

The application server may request email delivery for appropriate
workflows.

Examples include:

- Application acknowledgements
- Registration confirmations
- Administrative notifications
- Membership communication

Email provider credentials must remain server-side.

Email delivery status must not be treated as the authoritative source
of application or membership state.

---

## 21. Browser Security Boundary

The browser is an untrusted execution environment.

Client-side code may:

- Render public content
- Render authorized administrative interfaces
- Collect user input
- Request permitted server operations

Client-side code must not be trusted for:

- Authorization
- Permission enforcement
- Data ownership
- Financial validation
- Administrative role assignment
- Sensitive workflow transitions

All security-sensitive decisions must ultimately be enforced on the
server and, where appropriate, in the database.

---

## 22. Data Flow Principles

The preferred data flow is:

```text
Browser
   ↓
Next.js Application Server
   ↓
Authorization
   ↓
Business Validation
   ↓
PostgreSQL / Storage / External Service
---

## 23. Public vs Private Data

Data should be classified before implementation.

### Public

Examples:

- Published pages
- Published programs
- Published events
- Published stories
- Approved team information
- Published gallery media
- Public announcements

### Operationally Private

Examples:

- Applications
- Registrations
- Membership records
- Contact submissions
- Administrative records

### Highly Restricted

Examples:

- Government identification documents
- Financial records
- Payment records
- Authentication-related information
- Administrative credentials
- Sensitive organizational configuration

The access model must become stricter as data sensitivity increases.

---

## 24. Separation of Content and Sensitive Data

Public content and sensitive organizational data must remain conceptually
separate.

A public content record must not embed sensitive application data.

Private application documents must not be stored in public media
storage.

Financial information must not be mixed into ordinary public content
records.

This separation reduces the risk of accidental exposure.

---

## 25. Authorization Flow

Protected operations should follow this sequence:

```text
Request
   ↓
Authenticate
   ↓
Identify Administrator
   ↓
Evaluate Role
   ↓
Evaluate Permission
   ↓
Validate Input
   ↓
Validate Business Rules
   ↓
Perform Database / Storage Operation
   ↓
Write Audit Record
   ↓
Return Response
---

## 26. Future Marketplace Boundary

Marketplace functionality is intentionally outside the initial Chitkaar
2.0 implementation boundary.

The current system must not introduce marketplace tables, payment
workflows, seller accounts, inventory systems, order management, or
commerce logic merely because the architecture may support them in the
future.

When marketplace requirements become real, they should be introduced as
a separate business domain with their own:

- Data model
- Authorization rules
- Payment rules
- Operational workflows
- Audit requirements
- Storage requirements

The existing organizational domains should not be unnecessarily coupled
to the future marketplace domain.

---

## 27. Architectural Boundary Rules

The following rules are mandatory unless superseded by a documented
architecture decision:

1. The browser is never an authorization boundary.
2. Authentication is not authorization.
3. PostgreSQL is the authoritative source of truth for persistent
   organizational data.
4. Sensitive files must use private storage.
5. Public media must remain separate from private documents.
6. Elevated service credentials must remain server-side.
7. Financial records must remain restricted.
8. Government identification documents require explicit authorization.
9. Protected operations must be authorized before execution.
10. Database constraints and RLS provide defense in depth.
11. Important administrative and security-sensitive actions should be
    auditable.
12. External services must have explicit data boundaries.
13. Future functionality must not be implemented before its requirements
    become real.
14. New security-sensitive capabilities require an explicit architectural
    decision.

---

## 28. Out of Scope

The following are outside the current system boundary unless explicitly
approved through a future architecture decision:

- Marketplace implementation
- Seller management
- Product inventory
- Order management
- Complex payment orchestration
- Public user accounts
- Social login for public users
- Unrestricted public file uploads
- Public access to administrative records
- Client-side authorization
- Direct browser access to protected database credentials

---

## 29. Implementation Consequence

The implementation should follow these boundaries rather than allowing
individual features to establish their own independent security model.

When a feature requires access to another boundary, the integration must
be explicit.

Security-sensitive functionality should be implemented from the server
and database boundaries outward, rather than relying on frontend
restrictions.

This document should be treated together with:

- ADR-0001: Application Architecture
- ADR-0002: Content Data and Admin Architecture
- ADR-0003: Data Model
- ADR-0004: Production Infrastructure and Free-Tier Stack
- ADR-0005: Database RLS Authorization
- Database Schema
- Permission Matrix