---
id: decisions.index
type: index
status: active
owner: architecture
summary: Index of immutable Platform architecture decisions.
---

# Architecture Decisions

## Proposed Decisions

- [ADR-0006: Authority-Reducing Break-Glass](0006-authority-reducing-break-glass.md)

## Accepted Decisions

- [ADR-0001: Deployment Profile Lifecycle and V1 Scope](0001-deployment-profile-lifecycle-and-v1-scope.md)
- [ADR-0002: PersonalSpace Tenant Ownership](0002-personal-space-tenant-ownership.md)
- [ADR-0003: Subject-Bound Run Revocation Policy](0003-subject-bound-run-revocation-policy.md)
- [ADR-0004: Project Retirement Authority and Disposition](0004-project-retirement-authority-and-disposition.md)
- [ADR-0005: Managed Customer Installation Control](0005-managed-customer-installation-control.md)
- [ADR-0008: Composite Managed Project Scope Readiness](0008-composite-managed-project-scope-readiness.md)
- [ADR-0009: Shared Backend Reference and Public API Hosting](0009-shared-backend-reference-and-public-api-hosting.md)
- [ADR-0010: Fully Local V1 and Shared Backend Profiles](0010-fully-local-v1-and-shared-backend-profiles.md)
  resolves the historical local release-scope note in ADR-0009 without changing
  its remaining backend choices.
- [ADR-0011: GetTok Commerce as the Canonical Commercial Authority](0011-gettok-commerce-commercial-authority.md)
  supersedes only ADR-0007's commercial-record ownership assignment; all other
  ADR-0007 decisions remain in force.

## Superseded Decisions

- [ADR-0007: Platform Strategic Context Map and First Project Management Slice](0007-platform-strategic-context-map-and-first-project-management-slice.md)
  is superseded only for the commercial-record ownership assignment by ADR-0011;
  its other strategic decisions remain in force.

Proposed decisions are not implementation permission. Accepted decisions are not
rewritten when the architecture changes; a new ADR supersedes them.
