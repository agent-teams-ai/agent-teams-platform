---
id: domain.contexts.commercial-access
type: bounded-context
status: proposed
owner: product/commercial-access
classification: supporting
package_target: context.commercial-access
summary: Proposed Platform product-policy boundary for consuming GetTok Commerce evidence and applying exact commercial restrictions.
related:
  - ADR-0007
  - ADR-0011
  - architecture.platform-orchestrator-review.authority-ownership
---

# Commercial Access

## Ubiquitous Language

- Commercial evidence: a versioned, time-bounded observation issued by GetTok Commerce.
- Capability decision: a Platform product-policy result for a specific principal,
  Tenant/Project scope, capability, and action.
- CommercialRestriction: an exact Platform-owned product restriction resulting
  from commercial evidence and Platform product policy.
- Entitlement reference: an opaque external reference to a GetTok Commerce
  entitlement; it is not a Platform-owned aggregate.

ADR-0007 remains in force for the Platform strategic boundaries and product
decisions it established. Accepted ADR-0011 supersedes only its commercial-record
ownership assignment: GetTok Commerce owns canonical agreements, subscriptions,
entitlements, credits, balances, and settlement; Platform owns product-policy
decisions and restrictions. The immutable ADR-0007 record is unchanged.

## Ownership

The strategic ownership below is accepted by ADR-0011. This does not grant
implementation permission or authorize a tactical package. The Commercial
Access package and its persistence model remain proposed pending a separate
owning ADR and accepted first vertical slice. The accepted strategic boundary is:

Platform Commercial Access owns at the strategic boundary:

- the Platform-owned CommercialAccessPort and provider ACL;
- capability-specific product decisions derived from external commercial evidence;
- exact CommercialRestriction outcomes and their Platform lifecycle;
- evidence freshness, local revision handling, and reconciliation policy;
- precedence between commercial restrictions and Platform security, tenancy,
  authority, manual, and retirement restrictions.

It does not own canonical CommercialAgreement, Subscription, EntitlementGrant,
Merchant, Application, commercial wallet, credit balance, or credit ledger
records. Those are owned by GetTok Commerce under ADR-0011.

## System of Record

Accepted strategic ownership under ADR-0011: GetTok Commerce is the sole
canonical commercial authority for agreements, subscriptions, entitlement
issuance and lifecycle, commercial credit grants and balances, commercial
quotas, and commercial reservations/settlement. Platform is authoritative only
for its own product-policy capability decisions and CommercialRestriction
outcomes. A Platform evidence cache or projection is not a second subscription
or entitlement store and retains source identity, revision, and freshness. The
tactical Commercial Access package remains unmaterialized.

Orchestrator remains authoritative for operational usage and consumption
governance. Agent Runtime remains authoritative for execution leases and runtime
effects.

## Aggregates

No Platform aggregate boundary or package is accepted by this dossier.
CommercialAgreement, Subscription, and EntitlementGrant are external GetTok
Commerce concepts and must not be recreated as Platform aggregates.

CommercialRestriction and capability-decision persistence remain tactical
candidates. Their consistency and lifecycle must be scoped to Platform product
policy, not used to mirror the external commercial lifecycle.

## Invariants

- Accepted invariant under ADR-0011: GetTok Commerce is the only writer of
  canonical commercial agreements, subscriptions, entitlement grants, spendable
  balances, and commercial ledger.
- Platform never creates a second subscription or entitlement for the same
  commercial relationship.
- Commercial entitlement maps to capability-specific decisions, not a generic
  string capability bag.
- A commercial restriction cannot clear security, tenant, authority, manual, or
  retirement restrictions.
- Missing, stale, expired, denied, or unavailable commercial evidence never
  silently grants access.
- A provider-side Flexprice record is not canonical GetTok commercial truth.
- No provider DTO or GetTok domain entity crosses the Platform ACL.
- Exact quantities and money never use JavaScript number.

## Lifecycle

Platform consumes monotonic source revisions and bounded evidence. Downgrade and
revocation update the product decision at a newer revision. Older or duplicate
events cannot restore a previously revoked entitlement or clear a newer
restriction.

During a GetTok Commerce outage, only evidence that remains within its accepted
validity boundary may support affected decisions. After validUntil, new
commercially restricted mutations fail closed. Exact TTL values and recovery
windows remain unaccepted until qualified.

Expiry or revocation closes new commercially restricted operations. It does not
falsely imply that already-dispatched Agent Runtime work has stopped; existing
AR execution-lease and deadline semantics remain authoritative.

## Commands and Events

Candidate Platform commands evaluate commercial evidence for a capability and
apply or release a product-specific CommercialRestriction. Candidate events
carry the source entitlement reference, source revision, validity boundary,
decision, and stable reason code.

GetTok Commerce owns commands and events that create or mutate agreements,
subscriptions, entitlements, credit grants, balances, and commercial
reservations. Platform consumes only the narrow published evidence required for
its product policy.

## Features

- capability-specific commercial access decisions;
- exact commercial restrictions for Project and product-operation admission;
- versioned evidence observation and reconciliation;
- fail-closed behavior after evidence expiry;
- preservation of security and tenancy restriction precedence.

## Dependencies

GetTok Commerce supplies versioned commercial evidence through an external
contract. Customer Ownership and Tenancy supply Platform-owned opaque scope
references. Project Management consumes exact CommercialRestriction decisions.
Orchestrator supplies no commercial subscription or entitlement state; it
retains operational usage and consumption ownership.

## Integration

Platform owns CommercialAccessPort. The semantic request identifies stable
principal/customer reference, Merchant, Application, relevant Tenant/Project
scope, capability, and action. The result is allowed, denied, or indeterminate
and includes an opaque entitlement reference, source revision, validUntil, and
stable reason code where applicable.

A separate GetTok Commerce reservation/capture/release contract is required for
commercial credit or quota consumption. It must not be mixed with
CommercialAccessPort or Orchestrator operational reservations.

No shared database, cross-context SQL, shared Unit of Work, or cyclic
synchronous dependency is permitted.

## Published Language

The proposed Platform language contains capability-specific commercial
decisions, CommercialRestriction, opaque entitlement references, and revisioned
evidence observations. Plan names, prices, payment-provider DTOs, invoices,
wallet internals, ledger rows, raw usage facts, generic policy maps, and
floating-point money are excluded.

## Forbidden Dependencies

- no import of GetTok or Flexprice domain entities, ORM rows, generated SDK
  models, or provider DTOs;
- no Platform-owned Subscription, EntitlementGrant, wallet, or credit ledger;
- no direct write into GetTok Commerce tables or Orchestrator usage ledgers;
- no plan or subscription vocabulary in Orchestrator and Agent Runtime contracts;
- no shared transaction with payment, tax, Project admission, or usage owners;
- no commercial permission that bypasses security, tenant, manual, or retirement
  restrictions.

## Not Owned

- Merchant, Application, catalog, plan, pricing, or commercial agreement truth;
- canonical subscriptions and entitlement issuance/revocation;
- commercial credit grants, balances, ledger, rating, invoice, payment, tax, or
  settlement;
- authentication, memberships, roles, or general product-operation authority;
- Run/Work usage observations and operational attribution;
- user-configured operational budgets, alerts, reservations, and hard limits;
- AR CPU, memory, process, output, execution limits, or execution leases;
- generic Project lifecycle or restriction aggregation.

## Materialization Gate

ADR-0007 and ADR-0011 accept the strategic Platform context boundary and
commercial ownership split respectively. Neither ADR authorizes this tactical
package. Materialization remains forbidden until a separate owning ADR accepts
a real first Platform vertical slice, aggregate boundaries, persistence and
retention policy, outage behavior, and its tests.

No empty package, mirrored commercial store, or speculative DDD layer may be
created.

## Open Decisions

- Exact wire schema and transport for CommercialAccessPort.
- Evidence TTL, retention, reconciliation cadence, and outage exposure window.
- Exact Platform CommercialRestriction aggregate and persistence boundary.
- Capability mapping and product-specific denial reason taxonomy.
- The Flexprice provider qualification needed to prove it can operate without
  becoming a second commercial authority.
- Commercial reservation/capture semantics and parallel-spend policy in GetTok
  Commerce.
