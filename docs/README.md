---
id: docs.index
type: index
status: active
owner: architecture
summary: Canonical navigation and authority index for Platform documentation.
---

# Technical Documentation

Read documentation by responsibility instead of scanning the whole repository.

## Architecture

- [Shared Research Integration Plan](architecture/shared-research-integration-plan.md)
- [GetTok Native Subscription Launch Plan](architecture/gettok-native-subscription-launch-plan.md) — current proposed first launch using existing Agent Teams Desktop, native GetTok plans/portal and Paddle recurring; links to payment, Desktop, validation and decision details.
- [Shared Billing Platform — Flexprice adoption proposal](architecture/shared-billing-platform-flexprice-adoption-proposal.md)
- [Flexprice critical technical review](architecture/shared-billing-flexprice-critical-review.md)
- [Agent Teams internal billing delivery plan](architecture/shared-billing-flexprice-internal-delivery.md)
- [Shared Billing Platform implementation plan](architecture/shared-billing-flexprice-implementation-plan.md) — broader provider/Commerce workstream and historical host-shadow evidence; not a prerequisite for the native-first launch.

- [Architecture index](architecture/README.md)
- [Platform strategic context map](domain/context-map.md)
- [Bounded-context dossiers](domain/contexts/README.md)
- [Deployment profiles](architecture/deployment-profiles.md)
- [Managed installation control](architecture/managed-installation-control.md)
- [Engineering Foundation adoption](architecture/engineering-foundation-adoption.md)
- [Managed scope-admission executable model](architecture/managed-scope-admission-executable-model.md)
- [Platform-Orchestrator product relationship and boundary](architecture/platform-orchestrator-boundary.md)
- [Platform-Orchestrator design review](architecture/platform-orchestrator-review/README.md)

## Decisions

- [Decision index](decisions/README.md)
- [ADR-0001: Deployment profile lifecycle and v1 scope](decisions/0001-deployment-profile-lifecycle-and-v1-scope.md)
- [ADR-0002: PersonalSpace tenant ownership](decisions/0002-personal-space-tenant-ownership.md)
- [ADR-0003: Subject-bound Run revocation policy](decisions/0003-subject-bound-run-revocation-policy.md)
- [ADR-0004: Project retirement authority and disposition](decisions/0004-project-retirement-authority-and-disposition.md)
- [ADR-0005: Managed customer installation control](decisions/0005-managed-customer-installation-control.md)
- [ADR-0006: Authority-reducing break-glass (Proposed)](decisions/0006-authority-reducing-break-glass.md)
- [ADR-0007: Platform strategic context map and first Project Management slice](decisions/0007-platform-strategic-context-map-and-first-project-management-slice.md)
- [ADR-0008: Composite managed Project scope readiness](decisions/0008-composite-managed-project-scope-readiness.md)
- [ADR-0009: Shared backend reference and public API hosting](decisions/0009-shared-backend-reference-and-public-api-hosting.md)
- [ADR-0010: Fully Local V1 and shared backend profiles](decisions/0010-fully-local-v1-and-shared-backend-profiles.md)
- [ADR-0011: GetTok Commerce as the canonical commercial authority](decisions/0011-gettok-commerce-commercial-authority.md)

## Sources of truth

| Concern | Canonical source |
| --- | --- |
| Decision rationale | Accepted ADR |
| Shared backend selection and Platform applicability | The exact central reference and local scope in [ADR-0009](decisions/0009-shared-backend-reference-and-public-api-hosting.md); frontend choices remain separate |
| Fully Local V1 and shared implementation boundary | [ADR-0010](decisions/0010-fully-local-v1-and-shared-backend-profiles.md) resolves the historical local release-scope note in ADR-0009; profile readiness still comes from the deployment manifest |
| Current profile status and evidence | `architecture/deployment-profiles/deployment-profiles.yaml` |
| Exact manifest shape | `architecture/deployment-profiles/deployment-profiles.schema.json` |
| Managed BYOC installation invariants | `architecture/managed-installation/managed-installation-policy.yaml` |
| Shared engineering-tool adoption | `architecture/engineering-foundation-adoption.md` |
| Internal managed scope-admission executable specification | `architecture/project-management/managed-scope-admission-process.json` |
| Accepted Platform strategic topology | `docs/domain/context-map.md` and ADR-0007 |
| Tactical context design and materialization status | Bounded-context dossiers and their owning ADRs |
| Reserved package identities | `architecture/package-catalog.yaml` |
| Current architecture rules | Architecture documents |
| Exact cross-system contracts under review | Proposed boundary document and its eight review artifacts |
| Product relationship, growth direction, and research navigation | `architecture/platform-orchestrator-boundary.md` |
| Current proposed native subscription launch | [Launch plan](architecture/gettok-native-subscription-launch-plan.md) and its payment, Desktop, validation and decision documents; accepted ownership remains ADR-0011 |
| Broader provider/Commerce workstream and historical shadow evidence | `architecture/shared-billing-platform-flexprice-adoption-proposal.md`, `architecture/shared-billing-flexprice-critical-review.md`, and `architecture/shared-billing-flexprice-implementation-plan.md` |

The manifest is operational truth. A roadmap target in an ADR never upgrades a
profile's current status.

## Research direction for reusable Ansible deployment templates

[Qaspa's Ansible setup](https://github.com/qaspa-org/infra/tree/59865967340b22e2a68f4000e8e4f2e7489a9bbb/ansible) is a reference for organizing repeatable Ubuntu deployments. It separates inventory and host variables from reusable roles, and uses separate playbooks for nodes and monitoring. The transferable idea is that an operator can review the configuration and reproduce an installation from source.

If a supported server profile needs repeated setup, try a small open-source template on one disposable Linux TEST host. Give community users a sample inventory, documented inputs, a pinned release reference, and commands to install, verify, update and recover the service. The same template could give our team a clean environment for integration tests and recovery drills. Keep credentials, host addresses and organization-specific policies in operator-owned configuration. Use the supported release and existing service configuration as inputs.

Platform owns deployment profile status and the links to qualification evidence. Ansible would execute the selected procedure and could collect evidence for that record. Keep application lifecycle and migration semantics with their service owners. Keep monitoring and host hardening optional until a supported deployment needs them.

Start with one supported stack and one playbook, roughly 100–200 lines of YAML and documentation. Confirm installation on a clean host, a second run with no unexpected changes, a user-facing smoke test, and a rehearsed update and recovery with state preserved. Before making a separate public template, confirm demand from a second independently configured installation and assign maintenance ownership. This is a research option. No tool adoption or supported profile is declared here.
