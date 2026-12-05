---
id: architecture.shared-billing-flexprice-implementation-plan
type: architecture
status: proposed
owner: architecture/integration
summary: Phased implementation and qualification of GetTok shadow usage, the controlled Flexprice provider and Commerce-owned commercial rollout.
related:
  - ADR-0011
  - architecture.gettok-native-subscription-launch-plan
  - architecture.shared-billing-platform-flexprice-adoption
  - architecture.shared-billing-flexprice-critical-review
  - architecture.shared-billing-flexprice-internal-delivery
  - architecture.shared-billing-phase-1-host-shadow
  - architecture.shared-billing-phase-2-provider-qualification
  - architecture.shared-billing-phase-3-rollout-operations
  - architecture.shared-billing-review-and-decisions
  - architecture.platform-orchestrator-boundary
---

# Shared Billing Platform — Flexprice Implementation Plan

**Status: owner-directed implementation and qualification plan.**
[ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md) is the
accepted commercial ownership decision. The owner has authorized engineering
choices, implementation, self-review and independent subagent review. This plan
organizes that work; it does not claim all stages are implemented, qualified in
a payment sandbox, or deployed to production.

**Native-first launch sequencing (2026-12-05):** the current customer launch
proposal is the [GetTok Native Subscription Launch Plan](gettok-native-subscription-launch-plan.md).
It reuses existing GetTok subscriptions and portal, integrates the existing
Agent Teams Desktop, and proposes reusing Payments SDK in a small private host
for Paddle recurring, with native GetTok consuming its evidence. This document
retains the broader provider/Commerce workstream and
its historical shadow evidence. Flexprice qualification and the Phase 3
commercial cutover are not prerequisites for that first launch. Exactly one
adapter owns the selected Paddle connection/objects; the two profiles are not
enabled as competing payment writers. ADR-0011's ownership remains unchanged.

## 1. Plan ownership and reading order

This document is the entry point for the broader provider/Commerce workstream's
sequence, scope and completion gates.
Detailed procedures live in the phase documents and the owning repository.

| Document | Responsibility |
| --- | --- |
| [Phase 1: host shadow](shared-billing-phase-1-host-shadow.md) | Enrollment, durable completion intake, atomic settlement/outbox, recovery and legacy compatibility |
| [Phase 2: provider qualification](shared-billing-phase-2-provider-qualification.md) | Controlled build, provider-only payments, cross-repository contract and sandbox acceptance |
| [Phase 3: rollout and operations](shared-billing-phase-3-rollout-operations.md) | Commerce evidence, reservations, migration, restore and operating limits |
| [Review and decisions](shared-billing-review-and-decisions.md) | Selected defaults, meaningful alternatives, twelve review dimensions, residual risks and evidence |
| [Internal delivery](shared-billing-flexprice-internal-delivery.md) | Repository ownership, observed source inventory and delivery boundaries |
| [Critical review](shared-billing-flexprice-critical-review.md) | Pinned source findings and counterexamples; research, not a second active algorithm |
| [Provider-local plan](https://github.com/agent-teams-ai/flexprice-compat/blob/main/compat/plan.md) | Flexprice files, migrations, operation reducers and reproducible image; follow its working PR until merged |

The [adoption proposal](shared-billing-platform-flexprice-adoption-proposal.md)
retains rationale and alternatives. Older source snapshots describe the revision
that was inspected, not the current GitHub check state. Accepted ADR history stays
immutable; these proposed execution documents can evolve with code evidence.

## 2. First useful outcome and explicit limits

The first working slice preserves existing GetTok commercial settlement. For
explicitly enrolled keys it durably captures a normalized completion command and
mapping snapshot, then atomically commits the existing settlement, one immutable
provider-usage outbox event and retained settlement receipt. Required cache and
analysis projections recover from that receipt before completion is marked done. A bounded
host worker resumes pending accepted commands after failure or restart without
reexecuting an upstream AI request.

**The durability guarantee starts after successful intake commit.** The existing
request pipeline can have served output before its database becomes available.
An outage before durable intake is accepted is not proof that the completion was
captured. Report that failure visibly and quantify it; do not claim complete
financial delivery from an in-memory queue or a callback alone.

The usage event is observational. It creates no second debit, admission decision,
subscription or wallet. Provider delivery preserves uncertainty after ambiguous
outcomes. A later Commerce-managed cutover changes the sole financial writer
only after its own contract, concurrency and migration gates pass.

### Observed baseline

| Surface | Source / state | Evidence boundary |
| --- | --- | --- |
| GetTok library | [PR #12](https://github.com/get-tok/get-tok/pull/12), baseline `40f81e685a1bac5c61b4cff3c7a5612f2a20ea08` | Isolated library PR workflows passed; a separate same-head push Go run failed an Airwallex fixture, so this is not a blanket green claim; new host code needs fresh evidence |
| Platform decisions | [PR #76](https://github.com/agent-teams-ai/agent-teams-platform/pull/76), reviewed baseline `10c76c10ac2db62a05b23525627ebbb15a17b806` | ADR-0011 and scoped supersession represented; prior native documentation checks do not certify this new plan head |
| Controlled provider | [agent-teams-ai/flexprice-compat](https://github.com/agent-teams-ai/flexprice-compat), owner-created fork initially at `409ade1266dffecf172dcf47654554fb3b8dadad` | Source exists in the controlled repository; creation is no longer a prerequisite |
| Host completion | Implementation in the existing GetTok PR | Subject to Phase 1 intake, transaction and actual composition tests |
| Payments / cutover | Source audit and detailed design | No successful Paddle sandbox, live commercial migration or production readiness is asserted here |

Live check results belong on the PR. Do not create commits only to replace a
self-referential “current green head.” Historical evidence remains tied to its
exact source and behavior; changed inputs require appropriate fresh checks.

## 3. Ownership and one-writer model

| Owner | Canonical responsibility | Boundary |
| --- | --- | --- |
| GetTok Commerce | Merchant/Application, terms, subscriptions, entitlements, grants, balances, commercial reservations and settlement | Owns each commercial transition and its idempotency |
| Existing GetTok settlement in legacy mode | Existing payer/subscription debit, task funding and technical accounting | Sole customer debit in the initial shadow profile |
| GetTok host | Authentication, execution facts, provider cost, technical limits, durable intake and usage outbox | Never grants rights from a Flexprice wallet read |
| Shared billing module | Public provider ACL, immutable events and delivery mechanics | No enrollment policy, scheduler, DB lifecycle or Paddle mutation |
| Controlled Flexprice | Qualified payment operations and derived rating/invoice/payment evidence | No second canonical subscription, entitlement, spendable wallet or ledger |
| Platform | Product capability decisions and CommercialRestriction from Commerce evidence | No provider DTOs, commercial ledger or cross-service transaction |
| Orchestrator / Agent Runtime | Operational usage/budgets/limits / runtime effects and leases | Commercial expiry does not falsely terminate an already-dispatched lease |

In legacy shadow, legacy settlement remains authoritative. In a later
Commerce-managed scope, Commerce owns reservation/settlement and the former
commercial writers for that scope are disabled. Never layer those debit paths
or silently fall back to an old wallet after an outage.

The accepted Management boundary continues to own common administration. This
work adds no Platform IAM/membership subsystem or independent administration UI.
Future enrollment administration composes existing authority mechanisms while
billing policy stays with its commercial owner.

## 4. Repository decisions

1. Retain `get-tok/get-tok/backend/shared-billing` as an independently versionable
   nested Go module, with its own tests and submodule tags. A new integration
   repository is unnecessary for this slice. Reconsider extraction only for an
   actual second consumer or release-cadence need.
2. Keep enrollment, completion intake, migrations and lifecycle in GetTok. The
   host owns its DB, transactions, scheduler and shutdown. The reusable library
   cannot import TokenRouter internal packages.
3. Use `agent-teams-ai/flexprice-compat` for provider source, corrections, tests,
   image builds and provenance. Its `compat/` records pin the upstream base and
   bounded maintained diff. Do not vendor provider source into GetTok/Platform,
   create a second payment service, or submit upstream Flexprice PRs.
4. Platform owns this cross-product plan and its existing validators. ADR-0011
   does not materialize a Commercial Access tactical package. Its first real
   consumer requires a concrete accepted package slice and the native scaffolding
   process, not an empty package now.
5. Use one working PR per repository and coherent implementation batches. Fork
   creation, local source, central admission, built image and production release
   are separate observations; source availability alone certifies none of them.

## 5. Phases and dependencies

```mermaid
flowchart TD
  A[Owned source and contracts] --> B[Durable GetTok shadow]
  A --> C[Controlled provider build]
  B --> D[Usage ingestion qualification]
  C --> D
  C --> E[Provider payment qualification]
  D --> F[Commerce evidence and settlement]
  F --> G[Usage-only scoped rollout]
  F --> H[Payment-enabled rollout]
  E --> H
```

| Phase | Entry | Deliverable | Required exit evidence |
| --- | --- | --- | --- |
| 0. Scope reconciliation | ADR and accessible source | Consistent plans, exact inventory and reviewed defaults | No contradictory active writer/repository instructions |
| 1. Host shadow | Existing completion transaction and module | Enrollment, durable intake, one atomic outbox write and bounded recovery | Real DB intake/rollback/replay, composed host API/task regression |
| 2A. Provider usage | Exact build and Phase 1 events | Qualified ingestion and publisher-to-meter reconciliation | Same-ID replay, Redis failure, delayed aggregation and ambiguity tests |
| 2B. Provider payments | Fork and operation contracts | Recoverable charge/checkout observations without dual writers | Exact-image DB/race tests and Paddle sandbox correlation/recovery |
| 3A. Commerce consumer | Qualified owner contract and scoped product | Versioned evidence and atomic Commerce reservation/capture/release | Concurrent spend, expiry, revocation, outage and one-debit E2E |
| 3B. Migration and operations | Reconciled balances and preceding gates | Explicit cohort, bounded rollout and restore/rollback runbooks | Reconciliation, adverse payment, restore and post-deploy evidence |

Phases 1 and 2, Commerce contract design and local consumer tests can proceed in
parallel. Optional payment qualification does not block a usage-only profile.
Local atomicity tests with a controlled
HTTP double do not need Paddle credentials. Provider mutation and payment sandbox
qualification need an actual authorized disposable environment.

## 6. Invariants across all phases

1. Authenticate first. Derive key/payer/product identity from trusted state;
   matching email, usernames or browser-supplied customer IDs confer no billing
   association.
2. Enrollment is explicit and versioned. Unenrolled traffic stays legacy. A
   present inconsistent binding fails visibly rather than silently dropping
   an enrolled event or selecting another payer.
3. Durable intake captures the normalized command, identity and mapping snapshot.
   Intake and settled/outbox acknowledgment have distinct durable meanings.
4. Existing settlement, immutable outbox insert and intake acknowledgment share
   one SQL transaction. Recovery replays that command, never upstream execution.
5. Completion identity survives retries and mapping changes. No retrospective
   backfill is implied by enrolling a key later.
6. Preserve integer usage and decimal amounts without float64 round-trip loss.
   Raw usage, provider cost and customer commercial price remain separate facts.
7. Immutable payload and mutable delivery attempts stay separate; unsupported
   schemas and conflicting same-ID payloads are classified and retained.
8. Commit `dispatch_started` before network IO. An expired post-dispatch lease
   or timeout does not prove absence of an external effect.
9. Hold ambiguity by default. Enabling ambiguous retry requires qualified
   deployment semantics and `0 < MaxDeliveryAge < ProviderDeduplicationTTL`,
   checked using DB time at the dispatch boundary, not only at an earlier claim.
10. Flexprice 202 plus event ID proves publisher acceptance only, not aggregation,
    rating, invoice finality, payment or canonical settlement.
11. Only Commerce reduces confirmed payment evidence into commercial grants.
    Older entitlement revisions cannot restore revoked rights; evidence expires
    at its stated deadline and cannot override security restrictions.
12. Disablement, rollback and restore preserve durable events and unknown
    operations. Never delete debt to make a gate green or resend unknown charges
    merely because a backup predates their acknowledgment.

## 7. Selected technical defaults

The owner delegated routine choices to engineering. The following are selected
for the current slice rather than waiting for another approval:

- Opt-in per-key legacy shadow, without historical backfill or task-funding
  changes. The initial mapping explicitly binds key, payer, Merchant,
  Application, billing account, Application-derived ProductID and provider connection/customer.
- Durable pending-completion intake before the first enrolled financial attempt;
  immutable mapping snapshot and normalized command; bounded existing-host
  recovery. It is a recovery queue, not a new wallet or ledger.
- The smallest projection seam inside the existing settlement transaction, with
  provider HTTP in a separate bounded worker. Current commercial effects remain.
- Hold unknown provider effects; no assumed idempotency from a TTL or HTTP status.
- Reuse existing migrations, host lifecycle, provider adapter and native checks.
  Add no generic workflow framework, event bus, repository or administration app
  solely for this slice.
- Use self-review and actual independent subagent findings. Preserve real GitHub
  protections/required checks; do not invent a separate human-review prerequisite
  or label an agent critique a GitHub `APPROVED` submission.

Broader payer sharing, product bundles, tax economics and live migration affect
customer contracts. Their bounded options and stage-specific defaults are in
[Review and decisions](shared-billing-review-and-decisions.md). They do not block
an observation-only shadow or controlled source qualification.

## 8. Incremental estimates and complexity control

P is handwritten production/integration code and T is tests/fixtures. These are
judgment ranges after the existing module baseline, not measured diffs, SLAs or
probabilities. Assume one experienced engineer with listed prerequisites and
focused review. Exclude upstream source, generated code, documentation and external
waiting. Overlapping estimates must not be summed as independent promises.

| Slice | P LOC | T LOC | Engineer-days | Complexity /10 | Expected reliability /10 for declared scope | Confidence /10 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Numeric and dispatch-time fixes | 30–120 | 80–220 | 0.5–1.5 | 4 | 9 | 8 |
| Enrollment, durable intake and atomic shadow | 350–750 | 450–900 | 3–6 | 7 | 9 | 7 |
| Dispatcher lifecycle and bounded operator commands | 80–180 | 120–250 | 1–2 | 5 | 8 | 7 |
| Provider operations and webhook repair | 650–1,300 | 900–1,800 | 6–12 | 8 | 9 | 6 |
| Provider-only standalone collection | 250–600 | 400–850 | 3–6 | 7 | 9 | 5 |
| Commerce contract and first scoped consumer | 350–750 | 600–1,100 | 4–8 | 7 | 9 | 6 |
| Migration, restore and reconciliation tools | 180–400 | 300–650 | 3–6 | 7 | 9 | 6 |

Reduce unsupported feature scope before weakening atomicity, one-writer or
uncertainty guarantees. The first slice promises recoverable observation after
durable intake and unchanged existing commercial behavior, not universal Commerce
or automatic resolution of every financial ambiguity.

## 9. Delivery and evidence

For each coherent change record repository/head, changed paths, observed failure,
correction, native test and residual limit. Run focused checks while implementing
and each repository's required final gate before merge. Continue useful work while
hosted jobs run; queue time is not a defect and unchanged inputs need no repeated
full CI.

Mark a slice `IMPLEMENTED` only when its source and tests exist. Mark it
`QUALIFIED` only for the environment and behavior actually exercised. A mock,
plan, merged PR or passing isolated library test is not provider sandbox or
product E2E. Keep source, image, deployment config and observed financial effects
traceable separately.

At protected delivery verify live PR actor/head, real review findings, required
checks, unresolved material threads, ordinary merge result, final attribution
and post-merge checks. Never disable a required gate, fabricate review approval
or silently rewrite final history.
