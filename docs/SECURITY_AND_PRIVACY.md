# Security and Privacy Review Baseline

This document is a development baseline, not a certification or completed
penetration test.

## Data classes

### Private household data

- Supply inventories and storage locations
- Emergency-plan contacts and instructions
- Self-reliance assessments and goals
- Course interests before explicit sharing
- Household composition and pet information
- Expiration dates, notes, and maintenance tasks

These fields must never appear in leader dashboards.

### Consent-limited pilot data

- Whether a household opted into anonymous aggregation
- Whether a household permits course-group contact
- Course identifier, status, and format preference

This data may be used only for the stated pilot purpose after an authorized
administrative system exists.

### Operational administration data

- Group schedules
- Facilitator assignments
- Event attendance totals
- Resource-verification dates
- Administrative audit events
- Survey campaign definitions and public distribution-source tags
- Voluntary survey responses explicitly requested by campaign organizers

### Survey privacy boundary

- Creating campaigns and viewing raw answers requires an authenticated account.
- Public respondents do not need an account.
- Attribution is limited to explicit link tags such as source and channel.
- The survey service does not persist respondent IP addresses, user-agent strings,
  browser fingerprints, or inferred identity.
- Campaign prompts should not request welfare assistance details, health histories,
  financial account information, worthiness information, or confidential leader notes.
- Printed forms and exported CSV/PDF files become the organizer's sensitive records
  and should follow a documented retention and destruction schedule.

## Controls required before real ward or stake administration

- Server-enforced household, ward, stake, facilitator, and administrator roles
- Tenant isolation tests preventing cross-unit access
- Invitation tokens that are hashed, single-use, expiring, and revocable
- Administrative audit logs with access-review procedures
- Encryption in transit and at rest
- Content Security Policy and secure HTTP headers
- Session rotation, revocation, and suspicious-session controls
- Rate limits and abuse detection on authentication and invitation endpoints
- Backup, recovery, breach response, and incident-notification plans
- Documented deletion and retention jobs
- Privacy impact assessment and threat model
- Dependency, static-code, dynamic, and penetration testing
- WCAG 2.2 AA audit using automated and manual assistive-technology testing

## Aggregation rules

- Consent is opt-in and revocable.
- Never aggregate household goals, confidence values, inventories, financial
  details, health details, disabilities, or free-form notes.
- Suppress categories representing fewer than five households.
- Do not allow filters that can be combined to identify a household.
- Apply time-bounded retention to raw participation records.
- Treat printed and downloaded reports as sensitive administrative artifacts.

## Current implementation status

The application now provides separate household and organization workspaces.
The organization API checks membership on every protected read and write. Owners
and administrators manage email-bound, hashed, seven-day invitations. Coordinators
can read survey responses and manage campaigns, follow-up and shared documents.
Household access is never implied by organization membership. A separate helper
invitation shares only supply names, quantities, targets, units and maintenance
task titles, dates and completion status, with revocation.

Shared documents use optimistic revision checks. An audit trail records document,
membership, survey-view, survey-edit, follow-up and retention events without answer
contents. Household local caches are account-scoped; failed API reads cannot be
converted into empty saves. Empty inventories no longer prevent goal autosave.

Retention is manual: administrators select a period, preview the expired response
count, and confirm deletion of responses and follow-up notes. Downloads cannot be
recalled. Organization owners with other members cannot delete their account until
membership is resolved. Contributions to other owners’ organizations are retained.

Council brief generation excludes names and free-text answers and suppresses
counts below five. This reduces disclosure risk, but is not formal anonymization;
context can still identify a person. Campaign presentations remain controlled
team views and should be reviewed before wider sharing. Cross-campaign response
totals must not be described as unique household counts.

`npm test` covers tenant isolation, role boundaries, invitation acceptance and
revocation, household helper field minimization, document conflicts, retention,
account deletion, migration preservation and shopping calculation boundaries.
Tests use synthetic in-memory SQLite, never production records.

Formal penetration testing, a complete threat model, independently audited
accessibility, translations, automated retention jobs, granular campaign-level
roles, and deployment-level abuse controls remain outstanding. This is a pilot
implementation, not an institutional compliance certification.
