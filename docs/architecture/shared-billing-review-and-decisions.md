---
id: architecture.shared-billing-review-and-decisions
type: architecture
status: proposed
owner: architecture/integration
summary: Record bounded technical choices, independent review evidence, remaining qualification risks and falsifying scenarios.
related:
  - ADR-0011
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.shared-billing-phase-1-host-shadow
  - architecture.shared-billing-phase-2-provider-qualification
  - architecture.shared-billing-phase-3-rollout-operations
  - architecture.shared-billing-flexprice-critical-review
---

# Shared Billing Review and Decisions

Companion to the [implementation plan](shared-billing-flexprice-implementation-plan.md).
ADR-0011's commercial ownership is accepted. The owner delegated engineering
choices and authorized self-review plus independent subagent review. Additional
routine approval loops are unnecessary. Actual GitHub protections and release
controls remain in force.

## 1. Selected decisions

| Choice | Selected implementation | Rejected shortcut / reason |
| --- | --- | --- |
| Repositories | GetTok nested Go module and owner-created Flexprice fork | Independent Go versioning does not require another repository |
| Initial behavior | Enrolled legacy observation | Changing debit during shadow violates unchanged customer behavior |
| Mapping | Trusted key/payer with Merchant/Application/account and connection snapshot | Email/browser IDs/bare numeric payer do not prove association |
| Product namespace | Application reference supplies initial provider ProductID | No duplicate speculative product catalog |
| Purchased subscription reuse | One issuer-owned subscription with explicit project/Application coverage and one allowance authority; partner acceptance is an additional scoped relationship | Copying a plan or balance into each product does not share one purchased subscription |
| Completion | Durable normalized intake, then settlement/outbox/receipt atomically | Bare callback plus in-memory retry can lose served work after restart |
| Projection repair | Retained receipt repairs caches/raw usage/rollups, then done/held | Already-applied financial result alone may leave projections missing |
| Connection | Captured reference must match configured client | Credential/environment change must not reroute old evidence |
| Numeric/time fidelity | Preserve JSON numbers; DB time at dispatch | float64 and claim-time-only checks lose guarantees |
| Unknown effects | Durable hold/reconciliation | Timeout, lease expiry or Redis TTL does not prove safe replay |
| Review | Real findings, fixes and exact-head evidence | Checklist, author COMMENT and old green head are not E2E |

These decisions cover the bounded engineering slice, not every production
profile or customer contract.

## 2. Meaningful longer-lived choices

Scores are judgments: C complexity (higher worse), N expected reliability for the
declared scope, U confidence in fit (higher better). P/T are incremental handwritten
production/integration and test LOC. Days assume one experienced engineer with
prerequisites. Exclude generated/upstream code, docs and external waiting; ranges
overlap and cannot be summed as independent promises.

### Q1. Parallel spend and reservation authority

| Option | Boundary / tradeoff | P / T LOC | Days | C / N / U |
| --- | --- | --- | --- | --- |
| A. Commerce PostgreSQL | One available/held authority and strict limits; measure contention | 300–650 / 500–900 | 4–7 | 7 / 9 / 8 |
| B. Bounded postpaid overage | Less blocking; promises an exposure ceiling, not zero overspend | 120–280 / 250–450 | 2–4 | 5 / 7 / 7 |
| C. Specialized ledger | Sole funds authority if measured scale justifies migration; higher operating cost | 700–1,400 / 900–1,600 | 9–16 | 9 / 9 / 5 |

**Selection:** A for strict limits in the Commerce-managed phase. B needs an
explicit numerical risk budget and cannot be a silent fallback. C requires
measured evidence that A cannot meet its declared scope. Do not introduce a
second writable wallet. Falsify A with real-account contention/latency tests;
falsify B when concurrency times maximum request cost exceeds exposure.
Phase 1 shadow does not implement a new reservation policy.

### Q2. Provider-only one-off payment

| Option | Boundary / tradeoff | P / T LOC | Days | C / N / U |
| --- | --- | --- | --- | --- |
| A. Narrow Flexprice correction | Existing adapter/SDK with durable operation/inbox/repair, no second commercial writer | 650–1,300 / 900–1,800 | 6–12 | 8 / 9 / 6 |
| B. Defer unsupported capability | Deliver usage/qualified existing flows; no standalone Paddle claim | 30–100 / 80–180 | 0.5–2 | 2 / 9 / 9 |
| C. Existing independent payment product | Different delegated connection and qualified contract, never dual ownership | 350–750 / 550–950 | 4–8 | 7 / 9 / 6 |

**Selection:** qualify A in the authorized fork, keeping B as supported scope
until evidence passes. C is a later provider choice, not permission to put
Payments SDK between Flexprice and the same Paddle objects. Falsify A with a
sandbox purchase and mutation inventory: one provider observation, zero
Flexprice spendable grants, one Commerce transition. No new Go payment service.

### Q3. Cross-Application payer and packaging

The owner requirement added on 2026-12-05 includes reusing one Agent Teams
subscription across projects and participating partners. The previous selection
of Application-only purchases was a bounded starting assumption, not this
product contract. Shadow enrollment remains Application-scoped observation;
the Commerce-managed design now includes explicit subscription coverage from
its first schema/API. Accepted ADR-0011 already assigns those commercial records
to Commerce and is unchanged.

These options compare only the **coverage/packaging delta** on the common
Commerce core, not an entire subscription product or its UI. Their P is Go/SQL;
additional production TypeScript is zero in this central-owner slice. The
master plan includes the selected own-scope delta in its core/allowance rows;
do not add these numbers again.

| Option | Boundary / tradeoff | Incremental P / T LOC | Days | C / N / U |
| --- | --- | --- | --- | --- |
| A. Separate purchase per Application | Simple isolation; fails the new one-purchase sharing requirement | 100–230 / 180–350 | 1.5–3 | 4 / 9 / 8 |
| B. One purchased subscription, explicit coverage and shared allowance | One payer/lifecycle; concurrent consumers reserve against the same authority; optional scoped caps | 300–650 / 500–1,000 | 3–6 | 7 / 9 / 8 |
| C. One subscription with separate product allowances | One purchase can cover products whose units cannot be pooled; more allocation/reset/partial-change cases | 500–1,000 / 800–1,500 | 5–9 | 8 / 8 / 6 |

**Selection:** B for fungible included credits/units, with C's separate-unit
semantics only where the actual plan needs different meters. A remains valid
for unrelated purchases and current legacy behavior, but is not the target
shared-subscription implementation. Reusing a plan definition across customers
always creates distinct purchased subscriptions and cannot merge their funds.

Foreign-Merchant acceptance adds an estimated 450–900 P / 750–1,400 T LOC,
6–10 engineer-days, C/N/U 8/8/7 and estimate confidence 5/10. This is the central
commercial acceptance/consent/attribution delta, excluding partner adapter and
UI work counted separately in the master plan. It requires both an accepting
partner relationship and authorized account-side commercial coverage. General
membership/delegation remains with the existing authority owner; no new grant
ledger is introduced in Platform.

The strongest counterexample is two consumers concurrently spending the same
remaining allowance. Test 100 available units with two reservations of 60:
outstanding holds plus settled consumption must not exceed 100. Also reject a partner with
only one of the two required relationships, wrong audience, or stale/revoked
coverage; preserve original-period settlement through renewal and detach.
Migration and restore cover every writer against the shared pool, not one
Application in isolation. Concrete flows and R19–R28 are in
[Phase 3](shared-billing-phase-3-rollout-operations.md). R29 additionally orders
revocation against new reservation; a clock boundary without authorized renewal
cannot create the next paid allowance.

Partner entitlement acceptance does not settle partner revenue. Automated
payouts, FX, reseller economics and marketplace accounting remain separate
scope. If a paid partner needs reimbursement, its explicit arrangement must
exist before that paid profile launches; no silent obligation is omitted.

## 3. Required review dimensions and concrete findings

These dimensions are review lenses, not ten invented independent approvals.
Actual reviewers are the coordinating agent and separate GetTok, Platform and
provider-build agents. Each real review records observed source, finding and
disposition. Historical design passes do not replace implementation evidence.

| Dimension | Observed finding | Correction / falsifying evidence |
| --- | --- | --- |
| 1. Ownership | Active wallet completion directives contradicted ADR-0011 | Provider-only collection; one Commerce grant, no duplicate wallet |
| 2. Packaging | Proposed repo creation/module extraction blocked useful work | Actual fork owns provider; retain nested module; no vendoring |
| 3. Shadow semantics | Plan preserved then forbade local debit in same phase | Legacy shadow retains sole writer; managed cutover separate |
| 4. Durable intake | Callback rollback plus memory retry could lose served work | Durable normalized intake; H02–H07; explicit pre-intake limit |
| 5. Projection repair | Already-applied financial result could omit cache/analysis repair | Settled receipt retained until done/held; restart after commit |
| 6. Identity/isolation | Mutable mapping or default client could reroute replay | Captured binding/connection; H09–H11/H21 and P15 |
| 7. Numeric fidelity | float64 JSON round trip can change usage | Exact DB/HTTP number fixtures, H12 |
| 8. Retry/time | Event can expire after claim; Redis TTL may fail open | DB dispatch gate, qualified lag margin; H16/P16; ambiguity held |
| 9. Payment repair | Payment-exists early exit and count/create race | Durable inbox, DB uniqueness, resumed stages; P06–P09 |
| 10. Delivery evidence | Stale green heads and human-review prerequisite overstated completion | Exact run/source scope, actual agent findings, protected merge |
| 11. Fork operations | Inherited effectful workflows could run in fork | Source-only checks and explicitly qualified job ownership |
| 12. Partial ADR supersession | Native validator accepted non-owner approval and an extra unsupported scope | Tighten successor type/approval/exact scope; seven rejecting fixtures pass after reproducing two failures |
| 13. Product completeness | A narrow Commerce consumer estimate could be mistaken for finished catalog, subscriptions and customer/admin UX | Separate current native subscriptions, implemented shadow and the remaining non-overlapping product slices |
| 14. Shared purchased subscription | Initial Q3 Application-only assumption did not cover the owner's project/partner requirement | Explicit issuer subscription, coverage, shared pool and partner acceptance; R19–R30 are planned qualification cases |
| 15. Shared-pool cutover | An Application-only migration cohort could retain a competing writer for the same purchased allowance | R4 migrates/reconciles the whole shared pool and its obligations; no partial writer split |
| 16. Reservation and renewal races | An external coverage precheck and unconditional calendar rollover could admit revoked spend or unpaid allowance | Serialize coverage revision with reservation; require authorized renewal before the next paid grant; R24/R29 remain planned tests |

Architecture review found conflicting instructions in all four billing documents;
this work corrects them. Code findings and passing tests belong to their exact
implementation PR. A table of required tests does not mean those tests passed.

For each correction record original failure, smallest change, focused test,
nearest regression gate, head and residual limit. Have another actual agent
inspect the changed boundary and reconcile its findings. Do not count reading
one checklist ten times as ten independent reviews; preserve unfinished or
rejected dispositions honestly.

## 4. Residual risk and qualification register

| Risk | Current boundary | Required next evidence / stop rule |
| --- | --- | --- |
| DB fails before completion intake | Capture not guaranteed after served output | Count/report exposure; stricter admission/reservation before claiming paid durability |
| Accepted command repair repeatedly fails | Durable receipt survives; local projections can lag | Bounded retry/hold, operational inspection and restart test |
| Provider accepts but acknowledgment is lost | Unknown effect held by default | Source-correlated reconciliation, never blanket replay |
| Replay age is less than nominal TTL but lag consumes margin | Inequality alone does not prove dedup safety | Qualify clock/network/consumer lag budget and strict margin; hold outside supported envelope |
| Provider-only payment path unavailable | Usage can progress; standalone payment unqualified | Exact-image mutation inventory and sandbox, or exclude capability |
| Merchant/account transfer with pending work | Captured identities remain immutable | Explicit transfer/reconciliation; never reinterpret old events |
| Old backup predates external effect | Stored absence cannot authorize resend | Isolated restore and provider reconciliation drill |
| Shared subscription not implemented | Owner requires project/partner reuse; minimum contract and cases are planned | Qualify shared-pool concurrency, audience/consent, rollover, revocation and whole-pool migration before support claims |
| Common administration and shared frontend not implemented | Architecture/owner directions exist; production SDK/UI reuse cannot be assumed | Qualify the owning common capability; no temporary Platform IAM or duplicate frontend framework |
| Partner reimbursement not defined for a paid profile | Entitlement acceptance covers access and attribution only | Establish its explicit financial arrangement before paid partner release; no invented payout/marketplace support |
| Operational administration/audit not implemented | No new admin endpoint is claimed | Existing-authority provisioning procedure, CAS/audit and numerical limits before enablement |
| Required test lane or fixture fails | Narrow successful runs do not make whole head green | Resolve failure or document exact unchanged unrelated failure under real repository policy |

The local gate `MaxDeliveryAge < ProviderDeduplicationTTL` bounds send admission.
Qualification must leave a positive measured margin for clocks, scheduling,
network and consumer delay and prove supported failure semantics. It does not
provide exactly-once delivery. Redis fail-open behavior cannot be repaired by
choosing a smaller number in the caller.

No plan eliminates all risk. The selected design trades automatic liveness after
unknown external effects for visible reconciliation, and narrows the first
profile to avoid premature commercial migration. Accepted work, immutable
identity and financial evidence must survive that tradeoff.

## 5. Review and release record format

Keep one compact record per meaningful review/correction in the owning PR:
repository and exact head; reviewer role; inspected files/contracts; concrete
counterexample; disposition; changed behavior; focused/native checks; environment
and image/config where relevant; remaining limitation. Author self-review and
independent subagent critique are labeled separately. A GitHub COMMENT is not
misreported as APPROVED, and unavailable auto-merge is not an ordinary-merge gate.

Use the actual repository rules for merge. Re-read actor/head and required checks,
resolve material threads, perform an authorized ordinary protected merge, then
verify final commit identity and applicable post-merge checks. Do not weaken
protection, add ceremonial reviews or repeatedly rerun unchanged full CI.
