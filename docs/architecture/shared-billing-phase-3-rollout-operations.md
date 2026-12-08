---
id: architecture.shared-billing-phase-3-rollout-operations
type: architecture
status: proposed
owner: architecture/integration
summary: Define evidence consumers, migration, operations and E2E acceptance before managed commercial cutover.
related:
  - ADR-0011
  - architecture.gettok-native-subscription-launch-plan
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.shared-billing-phase-1-host-shadow
  - architecture.shared-billing-phase-2-provider-qualification
  - architecture.shared-billing-review-and-decisions
  - domain.contexts.commercial-access
---

# Shared Billing Phase 3 Rollout Operations

**Sequencing update (2026-12-05):** this is the later Commerce-managed rollout,
not a prerequisite for the [native GetTok subscription launch](gettok-native-subscription-launch-plan.md).
The first launch keeps native GetTok as the sole financial authority and defers
partner federation, generalized cross-Application allowances and this cutover.
Its [validation and operations plan](gettok-native-subscription-validation-and-operations.md#12-later-migration-to-broader-commerce)
preserves a later migration route, including moving an entire shared payer pool
and its outstanding obligations under exactly one writer.

Part of the [implementation plan](shared-billing-flexprice-implementation-plan.md).
This is the dependency-gated path from observation to Commerce-managed billing.
Contract design and local producer/consumer tests may proceed alongside provider
qualification. Usage-only capabilities do not wait for optional Paddle payments.
A commercial cutover requires only the provider capabilities it actually uses,
plus its own one-writer, concurrency and migration evidence.

## 1. Step R0 — freeze the first supported profile

Choose the smallest product/account/currency capability needed. Record supported
Merchant/Application pairs, commercial account type, payer authority, meter units,
price/offer revision, currency/tax policy, task classes, payment lifecycle and
operating exposure. Other combinations stay explicitly unsupported until tested.

| Relationship | Initial rule | Extension criterion |
| --- | --- | --- |
| Merchant → Application | Merchant may own several distinct Applications | Explicit namespace and authorization per Application |
| API key + payer → enrollment | One active explicit key/payer binding | Versioned administrative change, never email inference |
| Application → provider ProductID | Application reference supplies the initial product namespace | Separate product dimension only when a real contract needs it |
| Account → members/payers | Explicit authorized product mapping | A commercial agreement grants delegated payer authority |
| Account across Applications | No implicit shared allowance/wallet | Explicit sharing policy and isolation/concurrency tests |
| Connection → provider customer | Tenant/environment/connection scoped | Audited transfer preserves unresolved evidence |

GetTok enrollment is an integration mapping, not the universal Commerce identity
model. Qualify the producer's authoritative account API before provisioning or
transferring real associations. Reuse Management/identity mechanisms where they
own authority; do not duplicate those mechanisms inside Platform billing.

## 2. Step R1 — versioned Commerce evidence

Platform owns `CommercialAccessPort` and its ACL. Commerce owns commercial facts.
A request names stable principal/customer reference, Merchant, Application,
relevant Tenant/Project, capability and action. No provider SDK/ORM objects or
Flexprice wallet data cross the boundary.

The result is allowed, denied or indeterminate. Allowed evidence includes an
opaque entitlement reference, source revision, hard `validUntil` and stable
reason/outcome code. Cache identity includes every relevant scope/capability.
Unknown schema/version is indeterminate, never permission. Price/offer version,
units and currency belong to the operation contract; cached display price or
positive balance is not atomic spending authority.

1. Validate source identity/revision, scope and expiry before storing evidence.
2. Duplicate delivery is idempotent. Older events cannot restore revoked rights
   or overwrite a newer restriction.
3. Detect gaps and reconcile by source identity/revision. Arrival order is not
   commercial truth.
4. Use allowed evidence only within its hard validity. On expiry fail closed
   for affected new operations with a stable reason/retry outcome.
5. Security, tenant, manual and retirement restrictions retain precedence.
6. Revocation closes new affected admissions but does not falsely assert that
   dispatched work stopped. Agent Runtime leases retain their existing lifecycle.
7. Standalone/local Agent Teams remains independent of unused Commerce services.
   Composition selects capabilities; domain code does not branch on providers.

Expected surfaces: Commerce's owned account/evidence API and contract tests; the
consumer's narrow contract/ACL, bounded evidence storage only if needed,
composition and actual capability tests. Platform materialization follows its
accepted target/owner and native Foundation Plan/Apply flow when that real slice
is ready. No empty commercial package or mirrored financial store is needed now.

## 3. Step R2 — reservation, capture and release

For strict customer-fund limits, prefer atomic reservations in Commerce's existing
PostgreSQL authority, qualified for the first use case and measured contention.
A separate ledger is not the default. Bounded overage is acceptable only when
an explicit numerical product risk ceiling exists; see the decision comparison.

Bind reservation identity to Merchant/Application/account, operation, currency,
maximum amount/quantity, immutable price/offer version and expiration. Reusing
an ID with a different fingerprint is a conflict. The canonical transaction
atomically accounts for held funds; concurrent requests cannot each spend the
same allowance.

1. Authenticate account/capability and determine immutable commercial terms plus
   a measurable upper bound.
2. In one Commerce transaction, validate availability and store the idempotent
   reservation result. Derived provider wallets are not spending authority.
3. Pass only reservation identity/bounds to execution. Do not share SQL across
   execution and Commerce.
4. Capture actual measured usage using the recorded terms, even if the catalog
   changed during execution.
5. Capturing less releases the remainder once. Capturing more needs additional
   authorization or a qualified bounded policy, never silent overdraft.
6. Order cancel/release with capture idempotently. Late success after cancellation
   or expiry is reconciled from execution evidence, not discarded as zero cost.
7. Preserve zero-usage, failed and partial results with explicit dispositions.
   Provider cost may exist without an authorized customer debit; keep it visible.

| State | Next observations | Invariant |
| --- | --- | --- |
| Reserved | Capture, release, expiry, hold | Available funds already reflect the hold |
| Partially captured | Authorized capture/release/finalization | Total capture stays within recorded authorization |
| Captured/final | Replay or separate refund/correction | Original capture is not rewritten |
| Released/expired | Replay or classified late evidence | No silent reopening of released funds |
| Held/uncertain | Source reconciliation | Timeout is not absence of execution/payment |

Use exact numbers with scale, overflow and rounding rules. State whether rounding
occurs per item, aggregate, currency minor unit or tax. Retain quantity, rate,
source revision and final amount for reproducibility. Provider cost is not the
customer's contractual price; FX conversion, if supported, needs its own fixed
rate/source/time contract rather than a live exchange-rate lookup at replay.

## 4. Step R3 — request and task cutover

Current GetTok admission combines local commercial wallet/subscription checks
with technical key checks. Commerce-managed mode must separate them rather than
append another funding check and leave both debit paths active.

1. Authenticate key and resolve authoritative account/Application.
2. Apply key status, expiry, RPM, concurrency and explicitly technical ceilings.
3. Obtain valid Commerce evidence and reservation for spending under the selected
   policy. A cached balance is insufficient.
4. Recheck after capacity wait without consuming RPM or reserving twice.
5. Execute through current routing/protocol behavior.
6. Persist completion and capture/settle through Commerce exactly once; provider
   usage remains a derived observation.
7. Disable legacy wallet/subscription debit and plugin financial writers for the
   same migrated scope. Retain provider cost and genuine technical limits with
   distinct naming and UI meaning.

Inventory every task `Funds.Reserve`, `Capture` and `Release`, including batch
image and creative execution. Inspect actual SQL effects. Tasks holding customer
funds use the same Commerce authority. A task with unbounded duration/cost stays
unsupported in a strict-bounds profile until its maximum authorization and final
cancellation/settlement behavior is qualified. Do not migrate requests while paid
tasks keep debiting the old wallet for the same account.

## 5. Step R4 — migration manifest and reconciliation

Migration is per explicit account/Application cohort. It is not a global Boolean
that changes all wallets and subscriptions at once.

1. Inventory the legacy balance, currency, active subscription allowances,
   purchased/promotional grants, expiration rules, outstanding task holds,
   pending payments/refunds, unresolved provider mutations and accepted completion
   intake/outbox debt. Preserve their source IDs and versions.
2. Produce a read-only dry-run manifest containing cohort, source snapshot time,
   mappings, expected opening balances/allowances, outstanding obligations,
   differences and exact source/code/schema versions. Hash the immutable manifest
   for repeatability; no new signing platform is required.
3. Reconcile every monetary difference or explicitly hold the affected account.
   Do not infer missing history from today's balance or synthesize usage from
   prices to make totals match.
4. Pause new commercial mutations for the selected cohort at a bounded cutover
   window. Drain or transfer outstanding reservations under a defined contract.
   Confirm pending payment and completion evidence cannot arrive at two writers.
5. Import canonical opening records idempotently into Commerce using original
   lineage and manifest identity. Verify both per-account and aggregate totals;
   aggregates alone can hide offsetting account errors.
6. Switch the cohort's one-writer mode only after reconciliation and gate checks.
   Disable former commercial checkout, credit grant, subscription and debit paths
   for this scope, including plugin capabilities and background workers.
7. Resume a bounded cohort with stop conditions. Expand only after matching
   usage, holds, captures, credits, invoices and adverse payment observations.
8. Retain historical records and migration receipts. Do not delete the old ledger
   or repurpose historic rows as the new authority.

Suggested mode states are legacy/shadow, migration-paused and Commerce-managed.
Before the authority switch, disable observation safely while retaining queues.
After moving funds/obligations, rollback is an explicit reverse migration or hold;
never fall back automatically to a stale legacy wallet during an outage.

## 6. Step R5 — outage, stop rules and operating ownership

| Failure | Existing accepted work | New affected work | Recovery source |
| --- | --- | --- | --- |
| Flexprice unavailable | Retain usage/payment uncertainty and backlog | Usage execution depends on Commerce policy, not Flexprice wallet reads; provider-dependent checkout unavailable | Original event/operation and provider observations |
| Commerce unavailable | Preserve existing reservation/execution evidence | Only unexpired accepted evidence where it suffices; new monetary reservation cannot be invented from cache | Commerce revision/reservation API |
| Evidence expired | Existing runtime lease keeps its own lifecycle | Fail closed for new affected commercial admissions | Fresh owner evidence |
| Host DB unavailable before intake | Capture is not guaranteed | Expose and bound risk; stricter admission may be needed before paid rollout | Actual durable source facts, not memory |
| Pending completion repair failing | Keep settled receipt and repair state | Stop enrollment/rollout expansion if debt crosses threshold | Original receipt and idempotent projections |
| Provider outcome unknown | Hold operation; avoid another mutation | Block conflicting operations in its scoped fence | Provider correlation and durable inbox |
| Incorrect connection / mapping drift | Hold original evidence | Reject affected scope, never reroute automatically | Versioned mapping and connection audit |
| Quota/price/currency mismatch | Retain discrepancy | Stop affected commercial capability/cohort | Original commercial terms and measured facts |

Before paid rollout, configure numerical thresholds for backlog age/count,
pre-intake loss exposure, unresolved mutations, reservation contention, evidence
TTL, repair exhaustion and reconciliation discrepancy. Tie each threshold to a
named action and operator. A document saying “bounded” without an actual deployed
limit does not qualify the operating profile.

Default stop behavior reduces new affected admissions or enrollment rather than
discarding accepted work. Keep technical safety, commercial permission and
provider availability separate. No silent stale-evidence extension or legacy
wallet fallback. Do not create a universal circuit-breaker subsystem where
existing host health/lifecycle controls suffice.

Start with existing metrics, structured bounded logs and authenticated queries:
oldest pending intake; pre-intake persistence failures; settled-but-unrepaired
receipts; outbox oldest/held/dispatch-started counts; duplicate/conflict counts;
provider payment stage lag; evidence age/revision gaps; balance/hold/capture drift.
Never log credentials, raw user prompts or unrestricted webhook payloads.

## 7. Step R6 — restore, retention and rollback drills

1. Back up the owning DB and configuration with completion intake, receipts,
   outbox attempts, mapping revisions, payment operations/inbox and migration
   manifests. Retention covers the maximum replay, reconciliation, dispute and
   audit horizon selected for that profile.
2. Restore into an isolated environment with outbound financial mutations disabled.
   Inspect source/image/config and restored high-water marks before enabling any
   worker. A backup can predate an external effect.
3. Reconcile unknown charges and dispatched usage using original provider IDs.
   Restored absence of an acknowledgment does not authorize a resend.
4. Resume local pending completion commands idempotently and repair settled
   projections without repeating AI requests. Verify restored task reservations
   and expired leases against the correct owner.
5. Compare account/merchant/Application totals and individual lineage. Confirm old
   mapping revisions still resolve to the captured connection rather than today's
   default credentials.
6. Re-enable one bounded worker/cohort after the hold list is understood; monitor
   duplicates, drift and lag before scaling.
7. Exercise feature disablement and software rollback with accepted in-flight
   work. Down migrations must not erase financial evidence; irreversible data
   retention is handled explicitly in the migration/runbook.

A deletion/retention job cannot remove pending, held, disputed or needed historical
identity rows just because they exceed a generic log age. Store sensitive raw
provider evidence with appropriate access/retention boundaries; expose only
necessary redacted diagnostics to product consumers.

## 8. Product E2E and acceptance matrix

| ID | Scenario | Required observation |
| --- | --- | --- |
| R01 | Commerce purchase/entitlement when payments enabled | One canonical transition; permitted capability only |
| R02 | Expiry/downgrade/revocation | New affected admission denied at correct revision |
| R03 | Older/duplicate event after revocation | Cannot restore permission or duplicate grants |
| R04 | Commerce outage with fresh then expired evidence | Exact freshness rule and fail-closed boundary |
| R05 | Parallel reservations on one account | Total authorized spend cannot exceed available funds under strict policy |
| R06 | Price changes during execution | Capture uses recorded immutable terms |
| R07 | Partial capture, cancellation and late completion | One ordered financial result, remainder handled once |
| R08 | Stream and long-running task failures | Durable execution/cost evidence and explicit finalization |
| R09 | Same login across Merchants/Applications | No implicit account/allowance sharing |
| R10 | Operational/security denial despite commercial allow | Independent restrictions still deny |
| R11 | Standalone/local profile | No runtime dependency for unused Commerce capability |
| R12 | Paid request/task after cutover | Exactly one Commerce debit; no legacy writer |
| R13 | Duplicate payment/refund/dispute | One idempotent canonical transition with preserved lineage |
| R14 | Migration dry-run with offsetting account errors | Per-account checks catch errors hidden by equal totals |
| R15 | Restore predating provider acknowledgment | No blind replay; original mutation reconciled |
| R16 | Feature disablement or rollback with pending debt | Evidence retained and recoverable under correct authority |
| R17 | Currency/rounding/quote mismatch | Explicit hold/requote, reproducible arithmetic |
| R18 | Pre-intake DB failure after output | Honest recorded capture limit; operating exposure not hidden |

Each scenario names source/head, schema/image/config, disposable fixture, expected
financial and operational observations, actual result and residual limit. Use the
real producer/consumer boundary for E2E. Unit mocks, isolated DB tests and a green
architecture validator are complementary evidence, not replacements.

## 9. Release decision

A usage-only profile can qualify without optional provider payments. A
payment-enabled profile additionally needs its relevant Phase 2 sandbox matrix,
tax/currency/quote contract and adverse-payment rules. Neither profile can skip
its own canonical Commerce concurrency and one-writer tests.

Deliver the measured scope, migration manifest, applicable passing gates, held
operations and support/rollback runbooks as a concrete release candidate. Production
credentials, actual customer-fund migration and live rollout retain their existing
explicit release controls. Do not reopen routine design choices or reviewer
assignment as substitutes for finishing the authorized engineering work.
