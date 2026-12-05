---
id: architecture.shared-billing-flexprice-implementation-plan
type: architecture
status: proposed
owner: architecture/integration
summary: Phased implementation and qualification of GetTok shadow usage, the controlled Flexprice provider and Commerce-owned commercial rollout.
related:
  - ADR-0011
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

## 1. Plan ownership and reading order

This document is the single entry point for sequence, scope and completion gates.
Detailed procedures live in the phase documents and the owning repository.

| Document | Responsibility |
| --- | --- |
| [Phase 1: host shadow](shared-billing-phase-1-host-shadow.md) | Enrollment, durable completion intake, atomic settlement/outbox, recovery and legacy compatibility |
| [Phase 2: provider qualification](shared-billing-phase-2-provider-qualification.md) | Controlled build, provider-only payments, cross-repository contract and sandbox acceptance |
| [Phase 3: rollout and operations](shared-billing-phase-3-rollout-operations.md) | Purchased subscriptions across projects/partners, Commerce evidence, reservations, migration, restore and operating limits |
| [Review and decisions](shared-billing-review-and-decisions.md) | Selected defaults, meaningful alternatives, concrete review findings, residual risks and evidence |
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

### Observed delivery boundary on 2026-12-05

| Surface | Source / state | Evidence boundary |
| --- | --- | --- |
| GetTok module and host shadow | [Merged PR #12](https://github.com/get-tok/get-tok/pull/12), [source `3cf5b613`](https://github.com/get-tok/get-tok/commit/3cf5b613627c5e5ee793dd2871d2bd559d656252) | Durable intake/settlement/outbox/recovery implemented; native CI, PostgreSQL integration and composed identity TEST checks passed; recording/dispatch remain default-off |
| Platform ownership and plans | [Merged PR #76](https://github.com/agent-teams-ai/agent-teams-platform/pull/76), source `7fcc756aa123cfce86a1396cf69c8027aa8531f8` | ADR-0011 and bounded delivery plans merged; their checks do not implement a Commerce consumer |
| Controlled provider source | [Merged fork PR #1](https://github.com/agent-teams-ai/flexprice-compat/pull/1), source `01f6124a24987c08b0fbff154a07a229f6258be4` | Real upstream-linked fork and controlled source bootstrap; zero provider behavior patches, no qualified payment image or sandbox |
| Native GetTok subscriptions | Existing current-user plans, grants, purchases and billing UI | Useful reuse source; not yet an issuer/account-scoped purchased subscription shared across products |
| Commerce product / partners / cutover | Planned below; provider and product gates still required | No shared-plan customer UX, Agent Teams consumer, partner acceptance or production migration is asserted |

Live check results belong on the PR. Do not create commits only to replace a
self-referential “current green head.” Historical evidence remains tied to its
exact source and behavior; changed inputs require appropriate fresh checks.

**Shadow is not a finished subscription product.** It observes existing GetTok
settlement reliably after durable intake; it does not create commercial plans,
checkout, a cross-product subscription or a shared spending authority. Existing
native GetTok subscriptions continue to work in their original scope. The new
product requirement is one purchased Agent Teams subscription explicitly usable
across projects and participating partners, with one canonical allowance and
attributed consumption. Reusing a plan definition for different customers is a
separate operation. See Phase 3 R0 and Q3 for the minimum contract.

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

Phase 3A is a product workstream, not only a small provider adapter. Its delivery
order is: account/catalog/subscription core and shared allowance contract;
customer/admin billing portal; first Agent Teams capability and GetTok managed
request/task integration; then one explicitly accepting partner. Design the
multi-consumer identity and allowance relationship in the first core slice and
exercise two independent consumer fixtures before freezing it. Add the actual
partner only after its own scope/consent and runtime acceptance pass. Provider
qualification and portal work can proceed in parallel against that owned
contract; production paid rollout waits for the capabilities it actually uses.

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

Explicit reuse of one purchased Agent Teams subscription across projects and
participating partners is now a product requirement. The minimum issuer,
subscription, coverage, pooled allowance and partner-acceptance relationship is
defined in [Phase 3](shared-billing-phase-3-rollout-operations.md); Q3 records the
choice and alternatives. Unrelated customer accounts are never merged by login
or plan name. General marketplace payouts, arbitrary bundles, tax economics and
live migration keep their own bounded scope. None is implied by shadow or
controlled source qualification.

## 8. Incremental estimates and complexity control

### 8.1. Estimate basis and exclusions

P is additional handwritten production/integration code, including hand-maintained
SQL; T is additional tests/fixtures. Count new or substantially changed logic
once, not all lines in an existing file. These are engineering ranges, not measured
diffs, line quotas, probabilities or delivery promises. Days assume one experienced
engineer with the named prerequisites and focused implementation/review; they
exclude provider access, external review/queue time and unrelated foundation work.
Generated Ent/Wire/SDK code, vendored upstream source, documentation, unchanged
code, snapshots and assets are excluded. Physical line count is not a quality
target.

The estimate reuses the inspected GetTok
[subscription model](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription.go),
[current-user API](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/httpapi/subscription_handler.go),
[subscription UI](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/views/user/SubscriptionsView.vue)
and existing purchase/order/admin presentation. Their `UserID`/`PlanID`, routing
groups and fixed-duration native grants are not already Commerce billing accounts,
Applications or automatic recurring subscriptions. The
[shared module](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/shared-billing/README.md)
provides provider projections and ingestion; it is not the missing authoritative
Commerce account/subscription/reservation SDK.

Bound the first product to one issuer, one currency/declared tax profile, a small
plan family, fixed-term purchase/explicit repeat purchase, immutable offer terms,
two own consumers and the named first partner. Use existing qualified identity
and product authorization for those scopes. New generic IAM/membership, shared
Management/Frontend foundations, full partner portal, marketplace settlement,
cross-currency pooling and arbitrary proration/discount logic are separate owner
work, not silently supplied by these LOC. An unavailable authority contract is
a real readiness dependency; no temporary duplicate is assumed. Production
operations need real environment evidence in addition to the code estimates.

The earlier 350–750 P / 600–1,100 T estimate described a narrow consumer seam
with owner contracts already available. It was not an estimate for the entire
catalog/subscription product, administration or partner experience. The table
below replaces those overlapping rough slices with explicit remaining work.
Phases 0 and 1, numeric fidelity and host shadow are already implemented and are
not charged again. Historical phase estimates remain design history, not measured
implementation size.

### 8.2. Remaining non-overlapping work

C is complexity (higher costs more), N is achievable reliability for the declared
scope **after its gates**, U is confidence in architectural fit, and E is
confidence in this LOC/time estimate, all out of 10. None describes current
production reliability. The central backend/provider rows are Go/SQL and native
integration tooling; the portal is existing Vue/TypeScript; the first Platform
consumer is TypeScript. No stack migration is included.

| Slice and owned result | P LOC | T LOC | Engineer-days | C / N / U / E |
| --- | ---: | ---: | ---: | --- |
| 2A. Controlled build + usage ingestion/replay qualification | 350–750 | 700–1,300 | 4–7 | 7 / 8 / 8 / 6 |
| 2B. Provider-only charge, durable inbox, repair and first collection route | 1,100–2,300 | 1,500–2,800 | 10–18 | 8 / 9 / 8 / 5 |
| 3A.1. Commerce accounts, versioned catalog and purchased subscription lifecycle | 1,800–3,200 | 2,200–4,000 | 12–20 | 7 / 8 / 8 / 6 |
| 3A.2. Shared allowance, atomic reservation/capture/release and evidence | 1,200–2,200 | 1,800–3,200 | 9–16 | 8 / 9 / 9 / 6 |
| 3A.3. Customer/admin billing portal by adapting existing GetTok UI | 2,000–3,500 | 1,500–3,000 | 10–18 | 6 / 8 / 8 / 6 |
| 3A.4. First Agent Teams consumer, missing Commerce client, capability gate and thin status/portal link | 1,000–2,000 | 1,400–2,800 | 8–14 | 7 / 8 / 8 / 5 |
| 3A.5. GetTok managed request/task authority cutover and recovery | 1,000–2,000 | 1,500–3,000 | 8–14 | 8 / 9 / 8 / 6 |
| 3A.6. Partner acceptance, account consent and attribution in Commerce | 450–900 | 750–1,400 | 6–10 | 8 / 8 / 7 / 5 |
| 3A.7. First partner runtime adapter using the shared contract | 600–1,200 | 900–1,800 | 5–9 | 7 / 8 / 7 / 4 |
| 3A.8. Partner scope, delegated visibility and revocation UI delta | 800–1,500 | 600–1,300 | 4–8 | 6 / 8 / 8 / 5 |
| 3B. Cohort migration, restore and reconciliation operator tools | 250–550 | 450–900 | 4–7 | 7 / 9 / 8 / 6 |
| Later additional own-product adapter after the shared client exists, per product | 400–900 | 700–1,300 | 3–6 | 5 / 8 / 8 / 6 |

Scope accounting prevents double counting:

- 3A.1 owns canonical account/offer/subscription state, provider-observation
  reduction and commercial coverage. 3A.2 owns period allowances, concurrency,
  evidence and reserve/capture/release. Own-project/Application sharing is
  included in those rows; Q3's smaller coverage estimate is a sub-slice.
- 2B owns provider operations and observations, not canonical Commerce grants.
  Its first collection route is included; do not add the old standalone
  collection estimate or every overlapping provider-local subphase again.
- 3A.3 includes account selection, included Applications, shared quota and
  per-scope usage, plan version administration, checkout/orders and native
  loading/error/recovery reuse. 3A.8 contains only partner-specific additions.
- 3A.4 includes the missing handwritten Commerce client/ACL and first product
  capability path, not a replacement frontend or new Management module. 3A.5
  reuses the contract but separately changes GetTok admission, task funds and
  durable completion to one Commerce writer; shadow itself is not rewritten.
- 3A.6 is the central cross-Merchant policy delta; 3A.7 is its actual external
  consumer adapter. The later own-product row is an alternative future increment,
  not another fee for either already counted consumer or the first partner.
- 3B owns migration/restore/reconciliation tools and adverse drills. Ordinary
  core lifecycle/concurrency tests stay in their owning rows. Summed engineer-days
  represent effort, not elapsed time or an automatic parallel-speedup claim.

For TypeScript-specific planning, the first Platform client/consumer contributes
approximately 1,000–2,000 handwritten production TS LOC; the base portal about
1,200–2,200 TS LOC within its 2,000–3,500 mixed Vue/TS P range. The partner portal
delta adds about 450–900 TS LOC; a reference partner adapter in TypeScript adds
600–1,200. Backend/provider/migration estimates add no production TypeScript.
These are subsets, never additional rows. An actual partner in another language
needs its own estimate; a TypeScript SDK is not a mandatory partner runtime.

Arithmetic envelopes for the named scope, with no extra own-product adapter:

| Delivery scope | P LOC | T LOC | Combined LOC | Engineer-days |
| --- | ---: | ---: | ---: | ---: |
| Two own consumers, base portal, qualified provider and scoped migration | 8,700–16,500 | 11,050–21,000 | 19,750–37,500 | 65–114 |
| First partner increment: 3A.6–3A.8 | 1,850–3,600 | 2,250–4,500 | 4,100–8,100 | 15–27 |
| Above scope including first partner | 10,550–20,100 | 13,300–25,500 | 23,850–45,600 | 80–141 |

These totals are the sum of bounded ranges, not statistical confidence intervals.
Overall estimate confidence is 5/10 until the first scoped Commerce vertical
slice and real provider capability tests constrain the assumptions. Re-estimate
there, before promising a release date. The first paid scope can omit a new
provider path only if an already-qualified sole payment owner supplies the exact
contract; an unverified fallback cannot make the estimate smaller.

### 8.3. Automatic renewal is a separate capability

The base product estimate covers a fixed-term purchase and explicit renewal by
repeat purchase. Existing native GetTok issuance does not establish off-session
recurring collection. True automatic renewal additionally needs verified provider
support, payer consent/payment mandate, cycle identity, cancellation timing,
failed-payment/dunning policy, reconciliation and exactly one authorized
next-period grant. Successful one-off checkout does not qualify that profile.

After the provider's recurring contract is qualified, the incremental estimate
above the base portal and purchased-subscription core is:

| Automatic-renewal addition | P LOC | T LOC | Engineer-days | C / N / U / E |
| --- | ---: | ---: | ---: | --- |
| Commerce cycle/mandate, collection orchestration and lifecycle runtime | 1,000–2,200 | 1,500–3,000 | 8–15 | 8 / 8 / 7 / 4 |
| Consent, next charge, cancel-at-period-end and past-due/retry UI | 600–1,000 | 800–1,400 | 4–6 | 5 / 8 / 8 / 6 |
| Conditional combined addition | 1,600–3,200 | 2,300–4,400 | 12–21 | Estimate confidence 4/10 |

The UI delta includes authoritative amount/currency/date, effective cancellation,
mandate state and unknown/processing handling; it does not rebuild the base
account/catalog/checkout portal. Approximately 350–650 of its P LOC are
handwritten TypeScript; the runtime row adds no production TypeScript.

This conditional range excludes provider changes needed to make recurring
collection possible. It is not an unconditional complete automatic-subscription
quote. Re-estimate that missing provider delta against the actual recurring
contract. Unknown provider support is a stop condition for that claim, not
permission for a second payment writer. If automatic renewal is a launch
requirement, qualify and include this scope before calling that launch complete.

Reduce unsupported feature scope before weakening atomicity, one-writer or
uncertainty guarantees. A complete payment-enabled product claim requires its
actual lifecycle, UI, authority, provider and migration evidence; a merged shadow
or small adapter estimate cannot stand in for those parts.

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
