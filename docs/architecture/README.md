---
id: architecture.index
type: index
status: active
owner: architecture
summary: Navigation for current and proposed Platform architecture.
---

# Architecture

- [Shared Research Integration Plan](shared-research-integration-plan.md)
- [Accepted review source maintenance plan](accepted-review-source-maintenance-plan.md)
- [GetTok Native Subscription Launch Plan](gettok-native-subscription-launch-plan.md)
  is the current proposed first-launch route: existing Agent Teams Desktop,
  native GetTok subscriptions and portal, and direct Paddle monthly recurring.
- [GetTok Native Subscription Payments](gettok-native-subscription-payments.md)
  specifies payment operations, durable events, exact paid periods and native grants.
- [GetTok Native Subscription Desktop Integration](gettok-native-subscription-desktop-integration.md)
  specifies browser sign-in, app-owned keys, lead coverage, status and portal UX.
- [GetTok Native Subscription Validation and Operations](gettok-native-subscription-validation-and-operations.md)
  specifies focused acceptance, ten implementation review rounds, rollout,
  upstream maintenance and later migration.
- [GetTok Native Subscription Decisions and Estimates](gettok-native-subscription-decisions-and-estimates.md)
  separates selected scope from open policy, compares alternatives and owns the
  incremental production/test estimates and actual plan-review record.
- [Shared Billing / Flexprice provider qualification](shared-billing-platform-flexprice-adoption-proposal.md) and its [implementation plan](shared-billing-flexprice-implementation-plan.md) retain the broader provider/Commerce workstream and historical shadow evidence; they are not prerequisites for the native-first launch and do not authorize production cutover.
- [Shared Billing Platform — Flexprice adoption proposal](shared-billing-platform-flexprice-adoption-proposal.md)
  records the proposed multi-product commercial billing boundary, Flexprice
  qualification, Paddle ownership alternatives, strict GetTok financial
  separation, parallel-spend owner decision and staged adoption plan.

- [Flexprice critical technical review](shared-billing-flexprice-critical-review.md)
  examines the actual Paddle bootstrap/charge/webhook path, subscription grant
  constraints, GetTok settlement overlap, durable usage delivery and owner
  decisions.
- [Agent Teams internal billing delivery plan](shared-billing-flexprice-internal-delivery.md)
  supersedes the earlier upstream-PR delivery route and defines our controlled
  Flexprice build patches, source pinning, integration module and GetTok work.
- [Shared Billing Platform implementation plan](shared-billing-flexprice-implementation-plan.md)
  is the broader provider/Commerce workstream entry point for source ownership,
  bounded phases, dependencies, estimates and exact evidence requirements.
- [Shared Billing Phase 1 Host Shadow](shared-billing-phase-1-host-shadow.md)
  specifies explicit enrollment, durable completion recovery and atomic observation.
- [Shared Billing Phase 2 Provider Qualification](shared-billing-phase-2-provider-qualification.md)
  specifies the controlled fork boundary and usage/payment qualification.
- [Shared Billing Phase 3 Rollout Operations](shared-billing-phase-3-rollout-operations.md)
  specifies Commerce evidence, settlement, scoped migration and restore.
- [Shared Billing Review and Decisions](shared-billing-review-and-decisions.md)
  records selected choices, alternatives, concrete review findings and residual risks.

- [Shared backend reference and Platform applicability](../decisions/0009-shared-backend-reference-and-public-api-hosting.md)
  records the reviewed central stack, public/private API boundary and capability
  scope without changing product ownership or release qualification.

- [Fully Local V1 and shared backend profiles](../decisions/0010-fully-local-v1-and-shared-backend-profiles.md)
  resolves the local V1 scope and preserves common owner code with separate
  composition, lifecycle and qualification responsibilities.
- [GetTok Commerce commercial authority decision](../decisions/0011-gettok-commerce-commercial-authority.md)
  records the accepted commercial ownership boundary; provider qualification and
  implementation remain proposed.

- [Feature module standard adoption](feature-module-standard.md) maps Platform
  ownership and enforcement to the [immutable v1 standard](feature-module-standard-v1.md).

- [Deployment profiles](deployment-profiles.md) defines accepted profile status
  semantics, v1 scope, composition boundaries, and qualification evidence.

- [Managed installation control](managed-installation-control.md) defines the
  accepted split-control, plan acceptance, fencing, offline, upgrade, and custody
  model for future customer-hosted installations.

- [Engineering Foundation adoption](engineering-foundation-adoption.md) records
  exact-version automation, active capabilities, and parity gates before local
  tooling can be replaced.

- [Managed scope-admission executable model](managed-scope-admission-executable-model.md)
  defines its internal test authority, modeled axes, and explicit evidence
  limits.

- [Platform-Orchestrator product relationship and boundary](platform-orchestrator-boundary.md)
  records the independent products, hosted relationship, growth direction,
  integration and reuse constraints, research navigation, and proposed exact
  cross-system contracts. ADR-0007 accepts the Platform-side strategic
  ownership, but not those external compatibility surfaces.

- [Platform-Orchestrator design review](platform-orchestrator-review/README.md)
  contains the eight proposed matrices, models, and state machines required by
  that review gate.

- [Platform strategic context map](../domain/context-map.md) defines the seven
  strategic boundaries, relationships, and explicit exclusions accepted by
  ADR-0007.

- [Bounded-context dossiers](../domain/contexts/README.md) hold tactical design
  and materialization gates. Only Project Management and its first
  `managed-project-scope-admission` slice are currently authorized; the other
  six dossiers and package targets remain proposed.

Strategic acceptance does not automatically accept a tactical aggregate model
or authorize a package. Substantial proposed dossiers may precede code when they
make language, ownership, invariants, lifecycle, and open decisions reviewable.
Empty dossiers and empty production packages remain forbidden. Materialization
requires an accepted owner document and the first accepted domain slice in the
same change.
