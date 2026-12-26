---
id: architecture.shared-billing-phase-1-host-shadow
type: architecture
status: proposed
owner: architecture/integration
summary: Implement server-resolved enrollment and an atomic observation-only usage outbox while preserving existing GetTok settlement.
related:
  - ADR-0011
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.shared-billing-phase-2-provider-qualification
  - architecture.shared-billing-review-and-decisions
---

# Shared Billing Phase 1 Host Shadow

Part of the [implementation plan](shared-billing-flexprice-implementation-plan.md).
This phase adds recoverable observation to existing GetTok legacy settlement.
It does not migrate customer debit to a second commercial writer. The steps and
matrices below are acceptance requirements; only exact-head implementation/test
evidence establishes completion.

## 1. Guarantee and its start boundary

After successful durable intake of an enrolled completion, recovery can retry the
same normalized command and mapping snapshot without executing another upstream
AI request. Existing settlement, one immutable provider-usage event and intake
acknowledgment commit in one PostgreSQL transaction. Retrying a completed command
cannot debit again or observe it under today's different enrollment.

**Before intake commits, durability is unproven.** The current execution path can
have delivered output when its DB fails. A callback whose error only rolls back
settlement would lose that served completion after process death if its retry
queue remained in memory. The selected design therefore adds a bounded durable
pending-completion queue. It still cannot claim that every served completion is
captured during a DB outage before intake. Such failures must remain visible,
counted and included in operating exposure; solving pre-execution reservation or
wider write-ahead admission belongs to the Commerce-managed phase.

Entry: inspected GetTok source, current module event contract, completion identity
and existing transaction/retry behavior. Exit: native unit/lint/real PostgreSQL
intake, rollback and replay tests; actual host composition/API regression;
shutdown/restart behavior; no change to legacy/task funding. A local HTTP double
qualifies local behavior only; Flexprice aggregation is a separate Phase 2 gate.

## 2. Files and owners

Paths are in [get-tok/get-tok](https://github.com/get-tok/get-tok). Proposed paths
below are implementation targets; the PR records final filenames and exact diff.

| Surface | Existing / expected paths | Responsibility |
| --- | --- | --- |
| Event API | `backend/shared-billing/billing.go`, `stable_id.go`, adjacent tests | Provider-neutral schema, canonical identity and immutable fingerprint |
| Public provider ACL | `backend/shared-billing/flexprice/` | Bounded HTTP attempts and response interpretation |
| Store and dispatcher | `backend/shared-billing/postgres/`, module dispatcher source/tests | Host-owned SQL adapter, claims, attempt fencing and dispatch horizon |
| Source transaction | `backend/internal/billing/postgres/settlement.go` | Existing deduplication and financial effects; minimal projection/ack seam |
| Completion facts | `backend/internal/gateway/completion/record.go`, `settlement.go`, `record_types.go` | Verify normalized facts and actual composition paths |
| Host enrollment and recovery | `backend/internal/billing/postgres/shared_usage.go` and related host recovery files | Binding lookup, versioned pending command, event construction and bounded replay |
| Composition and lifecycle | `backend/internal/app/billing.go` (`provideSettlementStore`), related lifecycle/configuration and Wire output when needed | Own DB, projection, worker startup/shutdown and explicit provider connection |
| Schema | Existing `322_gettok_shared_billing_usage_outbox.sql`; new `323` enrollment/pending-completion migration | Additive constraints and recovery state; no new wallet/ledger |
| Ownership and checks | `gettok/fork-boundary.json`, existing architecture dependency catalog and native test targets | Exact maintained surface; never bypass by dropping governed paths |

The library must not import GetTok internal packages. A host infrastructure
adapter may use its `*sql.Tx`; that does not expose a generic SQL unit of work in
Commerce domain contracts. Avoid provider switches in protocol handlers and
mechanical interfaces that add no validated boundary.

## 3. Step A — trace the actual completion flow

1. Trace request ID, API key, charged payer, team/actor, provider account,
   model/resource, timestamps and raw usage into `UsageBillingCommand`. The
   payer is not necessarily the executing team member.
2. Trace `SettlementStore.Apply`, its retry loop and `applyOnce`. Identify the
   durable completion deduplication claim and each already-applied/error/commit
   return path. Preserve this identity contract.
3. Inventory effects: subscription allocation, local wallet debit, team spend,
   API-key counters, provider quotas and threshold notifications. Shadow retains
   all current commercial effects; it does not call Commerce settlement too.
4. Confirm both API families and streaming/non-streaming completions use the
   intended composition. Extend the shared boundary once.
5. Trace the current in-memory retry/recovery behavior. Persist accepted work
   before invoking the first enrolled settlement attempt; a failed callback
   alone is not durable retry.
6. Inventory task `Reserve/Capture/Release`, system provider-attempt accounting and
   analysis-log writes separately. Provider quota threshold callbacks only fire
   for eligible crossings, not every customer completion. System usage callbacks
   describe provider attempts, not customer-rated executions.
7. Record what occurs after successful commit but before the caller sees success.
   Cache/auth or analysis-write failures cannot recreate the upstream execution,
   financial transition or outbox event.

Exit evidence names the actual source transaction and every covered completion
path. A decorator that inserts an event in another transaction fails atomicity;
a polling reconstruction from mutable balances is not equivalent evidence.

## 4. Step B — explicit enrollment and provider connection

### Minimal binding

Use a GetTok-owned table, scoped by the trusted API-key identity and expected
billing payer. Store explicit opaque Merchant, Application, billing-account and provider-customer references, a provider-connection reference,
positive mapping revision, state and audit timestamps. Use the host's existing
ID types, canonical nonempty strings, uniqueness and indexes for the actual
lookup. The initial provider `ProductID` is the Application reference; do not
add a separate product column without a real contract requiring one. Add foreign keys only where deletion/retention semantics support them.

Do not introduce universal Merchant/Application/catalog tables just to hold
references. Enrollment is an association, not creation of a commercial account
or proof that a provider customer exists. Provision/check those through a
separate authorized administration action; use disposable fixtures for tests.
Do not infer associations from email, username or numeric payer ID alone.

### Lookup, snapshot and updates

1. Resolve enrollment on the server using the authenticated key and captured
   payer, never a browser-selected provider customer.
2. Missing enrollment means unchanged legacy processing and no provider event.
   A globally disabled feature follows the documented behavior for future work;
   it must not erase accepted pending work.
3. Present inconsistent enrollment is an error. Wrong payer, unsupported scope,
   invalid revision or malformed references must not silently become unenrolled.
4. Before intake, validate and capture a complete mapping snapshot and connection
   reference with the normalized command. No later replay fetches a new payer
   merely because an operator edited the live binding.
5. Before enrollment enablement, administrative updates must be versioned/CAS-protected and audited through
   existing host authority. A binding snapshot is consistent for one intake.
   Explicitly define revocation ordering for concurrent intake and binding edits.
6. Existing events never change when a payer is transferred. Corrections require
   a separately identified reconciliation operation, not rewriting immutable
   payloads or moving wallet funds via enrollment.
7. The dispatcher checks the captured connection reference against the configured
   client. A worker configured for another tenant/environment holds the row;
   configuration rotation cannot reroute old financial evidence to a new account.
8. A provider credential rotation that preserves the same logical connection is
   distinct from a connection/account transfer. Audit both and retain old
   connection handling until its pending evidence is reconciled.

The first profile only admits explicitly configured bindings. Shared-payer policy,
organization-wide wallet sharing and cross-product transfer are not inferred.
A new public enrollment endpoint or administration frontend is unnecessary for
the internal opt-in slice.

## 5. Step C — durable intake and recoverable command

The pending-completion table is an execution recovery queue. It has no balances,
credit grants, subscription authority or independent settlement decisions.

### Intake envelope and invariants

Capture schema version, the existing completion identity, normalized command,
its canonical fingerprint, the validated mapping snapshot/revision, database
recorded time, state/attempt data and bounded failure diagnostics. Retain amounts
and usage precisely. A duplicate identity with an identical payload resumes the
same work; conflicting payload is a visible conflict.

Before returning “durably accepted,” commit the intake. If that transaction fails,
return/log the actual failure through the current host error path and emit a
bounded operational counter. Do not claim eventual replay of a command that was
never durably accepted. Do not log provider keys, raw user prompts or PII to
compensate for missing durability.

A caller cancellation after intake does not erase accepted settlement work.
The worker can complete or classify it under its own bounded lifecycle. A
cancellation before intake commit has no durable acceptance guarantee. Neither
case authorizes running the AI provider again.

### State and recovery meaning

| State / observation | Meaning | Next action |
| --- | --- | --- |
| Not durably accepted | Intake transaction failed or outcome must be checked by identity | Inspect existing identity before retry; surface exposure if absent |
| Pending | Command and mapping snapshot are durable | Attempt existing settlement under bounded host recovery |
| Claimed/processing, if needed by worker design | One fenced worker is attempting it | Lease/reclaim only local SQL work; external AI execution is excluded |
| Settled with receipt | Financial transition, outbox and retained receipt committed together | Replay receipt to repair cache/analysis effects; no second financial mutation |
| Done | Required cache/auth/raw-usage and affected rollup repair completed | Retain result according to bounded retention |
| Held/conflicting | Unsupported schema, invalid scope, identity conflict or exhausted repair | Preserve evidence and operator classification; no blind overwrite |

Use the smallest existing locking/retry mechanism that ensures competing workers
converge. If a processing lease is introduced, fence acknowledgment by attempt;
no generic queue framework or external broker is needed.

### Transaction ordering

| Order | Effect | Failure result |
| --- | --- | --- |
| 1 | Read accepted normalized intake/snapshot and begin existing settlement transaction | Bounded retry of accepted local work |
| 2 | Claim the existing financial deduplication identity | Already-applied path must resolve intake without generating a new retroactive event |
| 3 | Apply current financial and technical effects | Any failure rolls back this transaction; intake remains pending |
| 4 | Construct event from the captured scope and facts; call `InsertTx` | Invalid/conflicting payload rolls back effects; intake remains pending/held |
| 5 | Retain the settled receipt for the same intake inside this transaction | Failure rolls back effects and event |
| 6 | Commit once | Effects, outbox and acknowledgment become durable together |
| 7 | Replay balance/rate/auth cache effects, raw usage analysis and affected existing rollups | Retry boundedly from receipt, then done/held; never another debit |

Selected host seam: the existing `SettlementStore.applyOnce`, after
`applyUsageBillingEffects` and before `Commit`. The projection does no network IO
and owns no commit/rollback. Transaction retry can call it again safely. A settled receipt remains until
required projection repair succeeds. Balance/rate/auth caches, raw usage analysis
and affected existing rollups are repaired from that receipt, then marked done;
missing analysis or repeated failure retries boundedly and eventually holds.
Best-effort notifications and provider-activity side effects are not replayed.

### Historic replay and enrollment changes

Existing already-settled identities stay settled. A replay after new enrollment
must not create a fresh event using today's binding. Enrollment is not backfill.
An original enrolled completion uses its captured event and mapping even after
live configuration changes. A future backfill needs original durable facts,
explicit range and separate identity/reconciliation design; it is excluded here.

## 6. Step D — immutable event and numeric fidelity

Use the versioned module envelope and length-prefixed identity digest. Preserve
source request/key identity, product/resource and event kind without using PII.
The event explicitly denotes a **legacy settlement shadow observation**. Raw
usage, actual provider cost and customer-rated price are separate named facts;
this event does not authorize provider-side customer debit.

Required checks:

- reject empty, padded, NUL-containing and unsupported identity fields;
- normalize known timestamps to UTC before fingerprinting. The current host
  captures DB recording time; preserve a distinct occurrence time only when the
  source command supplies it, never invent a timestamp or claim unavailable data;
- capture mapping revision, schema version and source price/rate version where
  available as distinct concepts, never as mutable delivery attempt data;
- forbid caller properties from replacing reserved identity/scope properties;
- preserve integer and decimal JSON values without float64 coercion through
  intake, outbox, claim and HTTP serialization;
- use explicit units for tokens, requests, seconds and money; do not hide
  conversions in generic string properties or use an unsigned type for reversals;
- reject unsupported event/command schemas with retained bounded evidence;
- compare same-ID payload against the original stored canonical payload.

A meaningful numerical fixture includes a quantity beyond JavaScript's exact
integer range and a precision-sensitive decimal. Expected serialized values must
be independent of the production conversion helper. Distinct keys using the
same request string must not collide; equivalent UTC instants must not invent
payload conflicts.

## 7. Step E — dispatcher and database time

The host owns DB pool, scheduler, worker count, cancellation and shutdown. Use the
existing lifecycle where possible. Configure one explicit provider connection;
keep ambiguous retry off until Phase 2 demonstrates the exact dedup behavior.

1. Validate configuration before claiming: batch, lease, deadline, attempt and
   backoff bounds; maximum delivery age; qualified provider TTL if ambiguous
   replay is enabled. Invalid configuration must claim no rows.
2. Claim disjoint work through PostgreSQL locking and attempt fencing. A worker
   identifier is diagnostic, not permission for an old attempt to acknowledge.
3. Validate command/event schema and age. A replay TTL requires a qualified
   positive margin for scheduler/network/consumer lag, not only a strict
   inequality. Use database-derived recorded/claim
   times, then recheck the horizon at `dispatch_started`. Waiting after claim
   must not send an event that crossed the configured replay horizon.
4. Verify the captured provider connection matches the active client and scope.
   Hold mismatches rather than substituting credentials or customer references.
5. Commit the fenced dispatch marker before network IO. Make one bounded HTTP
   attempt; reject redirects and bound response size/error diagnostics.
6. A matching event acknowledgment records publisher acceptance only. Wrong or
   missing event identity, ambiguous timeout and uncertain server outcome retain
   uncertainty; do not invent downstream financial success.
7. Retry confirmed transient rejection only within policy. Use bounded equal
   jitter from immutable event identity plus attempt, stable across restart.
8. Expired pre-dispatch leases may be reclaimed. Expired `dispatch_started`
   leases cannot prove no provider effect and are never automatically reclaimed.
9. If the provider accepts but acknowledgment persistence fails, reconcile the
   same event identity; do not assume the next attempt is safe.
10. On shutdown stop claims, cancel/drain owned work within bounds and retain
    durable markers. Pending completion recovery and provider delivery have
    separate states/retry semantics. One joined host loop can own both; a second
    worker/service is unnecessary without measured demand.

Cancellation/reversal of a canonical commercial operation later produces a new
identified fact; it does not mutate a delivered usage event. This shadow phase
does not implement provider-side balance reversal or negative wallet grants.

## 8. Step F — operations and acceptance

The following are enablement requirements, not claims of an implemented admin
endpoint or new metric exporter. Start with authenticated bounded queries/commands
on existing operations surfaces.
Needed observations are intake failures before acceptance, pending intake age,
replay failure class, source/outbox count divergence, oldest delivery backlog,
held reason, post-dispatch uncertainty, attempt exhaustion and connection mismatch.
Do not create a monitoring platform to obtain these counts.

| ID | Scenario | Required result |
| --- | --- | --- |
| H01 | Enrolled completion succeeds | One intake resolves to one current settlement and one immutable event |
| H02 | Outbox insert/constraint fails | Financial effects, counters and ack roll back; durable intake survives |
| H03 | Settlement fails before event | No event commits; accepted command remains recoverable |
| H04 | Process dies after intake, before settlement | Restart resumes the captured command without upstream AI execution |
| H05 | Commit succeeds, caller loses response | Retry returns the original completion; no second debit/event |
| H06 | Concurrent attempts for same key/request | One logical settlement/event using real PostgreSQL |
| H07 | Intake DB unavailable before acceptance | Failure/exposure visible; no false promise of durable retry |
| H08 | Unenrolled key / future intake disabled | Existing legacy behavior unchanged; accepted work is retained |
| H09 | Binding payer/scope mismatch | Visible error/hold, no alternate account or silent unenrollment |
| H10 | Mapping or provider config changes after intake | Original snapshot retained; wrong connection is held |
| H11 | Historic settled completion replayed after enrollment | No retroactive provider event or debit |
| H12 | Large integer/decimal round trip | Exact stored/delivered value and stable fingerprint |
| H13 | Concurrent claims and stale ack | Disjoint claims; old attempts cannot acknowledge |
| H14 | Pre-dispatch lease expires | Recoverable with a new fenced attempt |
| H15 | Crash after dispatch marker/provider acceptance | No automatic ambiguous replay from lease expiration |
| H16 | Event ages past horizon after claim | Held before HTTP using DB time at dispatch |
| H17 | Invalid schema/reserved property override | Rejected or held with bounded evidence |
| H18 | Streaming/non-streaming, both API families | Intended successful execution observed once in real composition |
| H19 | Task reserve/capture/release, provider-attempt accounting | Their separate legacy semantics remain unchanged |
| H20 | Shutdown/restart/caller cancellation | Accepted work preserved; no repeated upstream execution |
| H21 | Same email, different merchant/application bindings | Distinct scope, no cross-product use |
| H22 | Restore with unresolved provider dispatch | Held/reconciled from provider evidence, never blind resend |

Mocks cover pure mappings and response classification. Real PostgreSQL is required
for H02–H06, claims, deduplication and transaction acknowledgment. Host E2E must
exercise actual composition rather than only manually constructed stores. Native
Go tests/lint/integration, fork-boundary, source dependency, security and existing
shared-identity checks remain required for their affected scope.

## 9. Completion criteria and remaining limits

Record exact source, migration, configuration, test command/output and reviewer
findings on GetTok PR #12. No source path may be omitted from a gate merely to
make the new integration pass. If a narrow GetTok-owned maintenance exception is
necessary, record the exact paths and behavior in the fork inventory; retain
upstream comparison evidence rather than broadly reclassifying the backend.

A successful phase proves recovery **after durable intake**, transaction-bound
observation, explicit mapping and unchanged legacy commercial behavior. It does
not establish complete capture during pre-intake DB failure, universal account
provisioning, Commerce-managed admission, provider aggregation, purchased-credit
lifecycle or Paddle sandbox readiness. Those limits drive later acceptance;
they are not a reason to leave the local implementation unfinished.
