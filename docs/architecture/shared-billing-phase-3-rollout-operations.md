---
id: architecture.shared-billing-phase-3-rollout-operations
type: architecture
status: proposed
owner: architecture/integration
summary: Define evidence consumers, migration, operations and E2E acceptance before managed commercial cutover.
related:
  - ADR-0011
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.shared-billing-phase-1-host-shadow
  - architecture.shared-billing-phase-2-provider-qualification
  - architecture.shared-billing-review-and-decisions
  - domain.contexts.commercial-access
---

# Shared Billing Phase 3 Rollout Operations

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
| Account across Applications | One explicitly scoped purchased subscription may cover several Applications | One Commerce allowance authority, per-consumer attribution and concurrency tests |
| Subscription across projects | Covered projects consume the same purchased allowance | Explicit attachment authority and optional project caps; no copied credits |
| Issuer → accepting partner | Partner accepts a scoped issuer subscription under an explicit commercial relationship | Issuer/account consent, partner audience and revocable coverage; no implicit cross-Merchant wallet |
| Connection → provider customer | Tenant/environment/connection scoped | Audited transfer preserves unresolved evidence |

GetTok enrollment is an integration mapping, not the universal Commerce identity
model. Qualify the producer's authoritative account API before provisioning or
transferring real associations. Reuse Management/identity mechanisms where they
own authority; do not duplicate those mechanisms inside Platform billing.

### 1.1. Product requirement: one subscription across projects and partners

Owner direction on 2026-12-05 adds a concrete product requirement: a customer
can buy an Agent Teams subscription once and use its covered capabilities in
several projects and explicitly participating partner products. Design this
relationship before the first Commerce schema/API is frozen. The first rollout
can admit fewer consumers, but must not encode one subscription per Application
as an irreversible identity rule. This is planned behavior, not a property of
the implemented GetTok shadow.

Keep two separate operations visible in the API and UI:

- Reuse a **plan definition**: several customers buy the same versioned offer.
  Each purchase has its own subscription, payer, lifecycle and allowance.
- Reuse **one purchased subscription**: one payer authorizes several covered
  projects/Applications to consume the same subscription. A new attachment does
  not create a purchase, renewal, credit grant or second balance.

The minimum conceptual model below lives with Commerce under ADR-0011. It is
not a new package graph, schema declaration or parallel Management grant store.

| Record / reference | Meaning and minimum invariant |
| --- | --- |
| Issuing Merchant + immutable plan/offer version | Own commercial terms, covered capabilities, units, period and price; never reinterpret an active purchase through an edited catalog row |
| Billing account + subscription | One payer relationship and purchased lifecycle; an actor/member is not automatically the payer or billing administrator |
| Commercial coverage | Explicit subscription, accepting Merchant/Application and permitted Tenant/Project scope; retain revision, validity and commercial agreement reference |
| Period allowance / credit grant | One canonical source for each fungible unit and period; projects/partners do not receive cloned spendable balances |
| Commercial reservation + settlement | Bind the subscription, originating allowance/period, terms, accepting scope and idempotent operation; atomically reserve against the shared authority |
| Authority references and usage attribution | Reuse the owning Identity/Management authorization; preserve initiating actor, consuming project/Application and partner for audit and scoped reporting |

Several different meter units remain different allowances unless the purchased
terms define an exact versioned conversion. A project cap is an additional
limit over the shared allowance, not a second grant. Global availability and any
commercial sublimit must be enforced in the same Commerce reservation decision;
consumer-side counters or a cached balance cannot enforce a strict pooled cap.
Orchestrator operational budgets remain a separate restriction owned there.

### 1.2. Minimal customer and administrator flow

1. An authenticated customer selects an account for which the owning authority
   permits billing management, chooses a versioned plan and completes the
   existing qualified purchase flow. Payment completion is reduced once into
   Commerce subscription/allowance state; a checkout redirect cannot grant it.
2. The account administrator sees the subscription, period, shared remaining
   allowance, included capabilities and current covered projects/Applications.
   Reuse the existing GetTok purchase/subscription/order UI through its owner;
   do not build a separate billing portal per consuming product.
3. Attaching a project verifies both authority over that project and permission
   to use this billing account. Store the explicit commercial coverage. Project
   membership alone, matching email and a browser-supplied account ID are
   insufficient. Display the payer and affected allowance before attachment.
4. Each product requests its own capability evidence and reserves usage through
   the narrow Commerce contract. It displays its authorized usage slice; an
   authorized account administrator can see the aggregate and per-scope split.
5. Detaching/revoking a scope denies new affected reservations at the accepted
   revision. Preserve existing holds and settlement identity until their defined
   finalization; do not refund spent units, delete debt or claim stopped runtime
   work merely because an attachment was removed.
6. Renewal, expiry, cancellation, failed payment, downgrade and adverse payment
   evidence update the one subscription lifecycle. First paid release declares
   whether renewal is a repeat purchase or verified automatic collection;
   automatic recurring billing is not inferred from a fixed-duration grant.
   Prefer next-period plan changes initially; immediate proration, arbitrary
   bundles and custom billing formulas need separate qualified scope.

The existing GetTok UI is a reuse source, not evidence of a ready cross-product
administration product. Management and the shared Frontend currently provide
architecture direction; do not estimate nonexistent SDK/UI implementations as
already delivered. Reuse their qualified contracts when available and implement
no temporary Platform-specific membership/delegation subsystem. Common
administration prerequisites remain with those owners. A first commercial
integration may use an authenticated hosted Commerce portal and a narrow product
link without copying the whole portal into Agent Teams or partners.

### 1.3. Partner acceptance without a second subscription

For a partner-owned Application, retain both the **issuing Merchant** and the
**accepting Merchant/Application**. The partner does not become the owner of the
customer's Agent Teams subscription, and accepting it does not merge the two
Merchants or their customer databases.

1. Record which issuer plan versions/capabilities the partner accepts and the
   applicable exact usage units/price mapping. Account-side consent and the
   partner relationship are separate prerequisites. An integration credential
   or a shared login cannot supply either commercial authorization by itself.
2. Authenticate the actual consuming Application through the existing qualified
   identity/service boundary. Validate the requested account/project and
   capability against its authorized audience and coverage. A partner cannot
   choose another Application by editing request fields or mint an issuer grant.
3. Commerce resolves the one subscription and allowance, returns only scoped
   evidence, and performs atomic reservation/capture/release. The partner sees
   the permitted capability and its own usage/status, not unrelated projects,
   complete account balances, payment details or another partner's events.
4. Keep operation identity and accepted terms stable across retries, partner
   disconnect, account changes and period rollover. New access after revocation
   fails closed; already authorized reservations retain their original period
   and finalization policy. Replayed evidence cannot replenish a newer period.
5. Initially qualify one real partner integration after the first own consumer.
   Exercise a second independently wired consumer in contract fixtures before
   freezing the shared schema. A simulator qualifies the contract only; public
   partner support requires the actual partner acceptance result.

This first partner profile promises entitlement acceptance and attributed usage.
It does not promise automatic revenue sharing, partner payouts, tax allocation
or marketplace settlement. If the partner must be paid for supplied work, that
financial arrangement and its owner are explicit prerequisites for the paid
partner release; do not claim the entitlement integration settles that debt.
No new marketplace service or delegated offline spend wallet is required here.

## 2. Step R1 — versioned Commerce evidence

Platform owns `CommercialAccessPort` and its ACL. Commerce owns commercial facts.
A request names stable principal/customer reference, Merchant, Application,
relevant Tenant/Project, capability and action. No provider SDK/ORM objects or
Flexprice wallet data cross the boundary.

For shared subscriptions, distinguish issuing Merchant from accepting
Merchant/Application and bind the request to the selected billing account,
subscription/coverage reference and authenticated consumer audience. The server
resolves and validates these associations; caller-supplied identifiers alone
confer no rights. Keep issuer account details outside the consumer DTO.

The result is allowed, denied or indeterminate. Allowed evidence includes an
opaque entitlement reference, source revision, hard `validUntil` and stable
reason/outcome code. Cache identity includes every relevant scope/capability,
consumer audience, coverage and commercial source revision.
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

Bind reservation identity to issuer and consuming Merchant/Application/account,
subscription, original allowance/period, Project scope, operation, currency,
maximum amount/quantity, immutable price/offer version and expiration. Reusing
an ID with a different fingerprint is a conflict. The canonical transaction
atomically accounts for held funds; concurrent requests cannot each spend the
same allowance.

The first own Application and a partner use this same canonical reservation
path. Scope caps constrain that decision; they do not receive independent
copies of the pool. Commercial coverage is checked online before new strict
spend, including after a wait. Cached non-spending feature evidence has a
separately declared maximum revocation delay; it cannot reserve money or units.
An authorized renewal/period transition under the declared paid, trial or
postpaid policy grants the next allowance once; a clock boundary or unknown
payment alone cannot grant a new paid period. Late captures retain the original
period. Replayed completion cannot consume or replenish the new period by
looking up today's active subscription.

1. Authenticate account/capability and determine immutable commercial terms plus
   a measurable upper bound.
2. In one serialized or version-fenced Commerce transaction, validate current
   subscription/coverage state and revision, global/scoped availability, and
   store the idempotent reservation result. Order revocation and reservation
   against the same owned state so a stale precheck cannot admit new spending
   after a committed revocation. External identity/Management authorization
   keeps its qualified freshness contract; no cross-service SQL is introduced.
   Derived provider wallets are not spending authority.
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

Migration is per explicit financial cohort. For an isolated account it can be an
account/Application pair; a shared subscription cohort includes its complete
allowance pool and every consuming Application/partner with a writer or pending
obligation against that pool. Do not migrate one Application while another
continues spending a local copy of the same purchased allowance. This is not a
global Boolean that changes all unrelated wallets and subscriptions at once.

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
| R19 | One purchase, two own Applications and several projects | One subscription/period pool; attaching scopes creates no new purchase, credits or hidden local balance |
| R20 | Shared pool 100; concurrent consumers each reserve 60 | Outstanding holds plus settled consumption are at most 100, with stable idempotent retry results and atomic scope caps; released holds are not counted again |
| R21 | Partner acceptance without customer delegation, or delegation without partner acceptance | Both are required; missing/expired relationship or wrong consumer audience denies |
| R22 | Partner submits another Application/account or requests unrelated usage | Server derives the consumer identity and rejects the scope; no other partner/project/payment information leaks |
| R23 | Revoke/refund/downgrade during work, then old evidence arrives | New affected spending denied at the current revision; bounded feature-cache policy enforced; prior authorized obligations finalized without resurrecting rights |
| R24 | Period rollover with a late capture, duplicate or failed/unknown renewal | Capture retains its original terms/pool; one grant only for an authorized new period; failed/unknown renewal and replay cannot mint allowance |
| R25 | Project detach, partner exit or payer change with pending reservations | No lost debt, reattributed historical charge or copied credits; explicit finalization/transfer contract |
| R26 | One shared pool spans a migrating and a legacy consumer | Cutover rejects split financial authority and reconciles all writers before activation |
| R27 | Account switch during checkout, recovery, cached page or admin mutation | Operation remains bound to its original authorized account; no cached data or action crosses scope |
| R28 | Same plan definition bought by different customers | Independent purchased subscriptions/pools stay isolated despite identical plan version |
| R29 | Revocation races with a new reservation | One serialized/version-fenced order at Commerce; a reservation based on stale coverage cannot commit after revocation |
| R30 | Automatic renewal, consent/cancellation race and unknown collection, if enabled | Authoritative mandate and cycle identity; effective cancellation/next charge shown; defined order against charge; no duplicate collection or new paid grant from unknown evidence |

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
