---
id: ADR-0011
type: adr
status: accepted
owner: architecture/domain
summary: Accept GetTok Commerce as canonical commercial authority, with Platform retaining product policy and Flexprice as a replaceable provider.
approved_by: product-owner
accepted_at: 2026-12-05
supersedes:
  - ADR-0007
superseded_by: []
supersedes_scopes:
  - commercial-record-ownership
supersedes_package_targets: []
supersedes_product_decisions: []
related:
  - ADR-0007
  - architecture.shared-billing-platform-flexprice-adoption
  - architecture.shared-billing-flexprice-implementation-plan
---

# ADR-0011: GetTok Commerce as the Canonical Commercial Authority

**Status:** Accepted by the product owner on 2026-12-05. This ADR supersedes only the commercial-record ownership assignment in ADR-0007; all other ADR-0007 decisions remain in force.

## Context

ADR-0007 accepted a Platform Commercial Access strategic boundary whose initial
ownership included CommercialAgreement, Subscription, EntitlementGrant, and
CommercialRestriction. That decision preceded the current cross-product GetTok
Commerce direction and the discovery that GetTok already has subscription,
payment-fulfilment, balance, quota, redemption, and usage-consumption models.

The Flexprice adoption proposal also described Flexprice as the commercial
system of record. That proposal is not an accepted cross-repository ownership
decision. Treating Platform, GetTok, and Flexprice as independently writable
owners of the same subscription or entitlement would create conflicting
commercial truth and unsafe billing behavior.

The product owner has selected GetTok Commerce as the single canonical owner
for commercial state, with Flexprice retained only as a replaceable provider
candidate. This decision changes the commercial ownership assignment without
authorizing premature billing cutover or materializing a Platform package.

## Decision

### 1. GetTok Commerce owns canonical commercial truth

GetTok Commerce is the sole owner of the cross-product commercial records and
their lifecycle, including:

- Merchant and Application identities within the Commerce product;
- product catalog, Plans, Pricing, and effective commercial terms;
- CommercialAgreement and Subscription lifecycle;
- entitlement issuance, revision, downgrade, expiry, and revocation;
- credit grants, spendable credit balances, and the commercial credit ledger;
- commercial quotas and included allowances;
- redemption, promotions, and purchased-credit lifecycle;
- commercial reservations, capture, release, settlement, refunds, and
  reconciliation policy.

A single GetTok Commerce authority owns each such record. Products and tenants
are isolated by explicit Merchant, Application, customer/billing-account, and
product-scope references. A shared login or matching email never implies a
shared customer, wallet, subscription, or entitlement.

This is a target ownership decision, not a claim that the complete universal
multi-tenant Commerce platform or every listed capability is already
implemented in GetTok.

### 2. Flexprice is a replaceable billing provider, not a second authority

Flexprice may be evaluated as a replaceable billing, rating, invoicing, and
payment-provider integration behind GetTok Commerce. It does not become the
canonical owner of GetTok Merchant, Application, Subscription, entitlement,
spendable wallet, or credit-ledger state.

Any Flexprice-side records required to execute provider workflows must be
explicitly classified as provider-owned operational records or read-only,
versioned projections of GetTok Commerce state. They must not become an
independently writable second subscription, entitlement, wallet, or ledger.

Before Flexprice is used for a capability, qualification must prove that the
required API and workflow can operate with GetTok as the canonical owner. If
Flexprice requires independent ownership or mutation of the same commercial
record and cannot be constrained to a provider projection, that capability
must not be integrated through a dual-writer design. Select a compatible
provider boundary or defer that capability instead.

Flexprice may remain the sole Paddle mutation adapter for a specifically
delegated Paddle connection if its provider contract is qualified. That does
not transfer canonical commercial ownership to Flexprice. Payments SDK remains
independent for payment flows for which it is the sole payment owner. Two
systems must never mutate the same Paddle merchant objects or payment state.

### 3. Platform owns product policy, not commercial records

The Platform Commercial Access boundary is refined as follows:

- Platform consumes GetTok Commerce evidence through a Platform-owned
  CommercialAccessPort.
- Platform converts that evidence into product-specific capability decisions.
- Platform owns product-policy CommercialRestriction outcomes and their
  application to Project and product operations.
- Platform retains security, tenancy, identity, authority, manual, and
  retirement restrictions and their precedence.
- Platform does not create or maintain canonical CommercialAgreement,
  Subscription, EntitlementGrant, commercial wallet, or credit ledger records.
- Platform does not import GetTok or Flexprice domain entities or provider DTOs.

The Platform Commercial Access context remains a strategic product-policy
boundary. Its package remains unmaterialized. This ADR does not authorize an
empty package or a speculative second commercial store.

### 4. Orchestrator and Agent Runtime retain operational ownership

Orchestrator remains the sole owner of operational usage observations,
operational budgets, reservations, execution limits, and operational
consumption decisions. GetTok Commerce may receive confirmed usage facts for
commercial rating or settlement, but does not become a second runtime-usage
owner.

Agent Runtime remains the owner of execution leases, runtime permissions,
provider effects, fencing, recovery, and containment. Expiry or revocation of
commercial evidence closes new commercially restricted admissions; it does
not falsely imply that already-dispatched work has stopped. Existing AR
execution-lease and deadline semantics remain unchanged.

### 5. Platform-owned CommercialAccessPort semantics

Platform owns the consumer port and its ACL. The semantic request must identify
the stable principal/customer reference, Merchant, Application, relevant
Tenant/Project scope, capability, and action. The decision vocabulary is
allowed, denied, or indeterminate.

An allowed result must carry the entitlement reference and monotonic revision
(or an equivalent source revision), a bounded validUntil, and a stable
reason/outcome code. Exact wire names and serialization remain a separate
contract qualification; provider DTOs do not cross the ACL.

A separate Commerce reservation/capture/release contract is required for
commercial credit or quota consumption. It must not be hidden inside
CommercialAccessPort or conflated with Orchestrator's operational reservation.

### 6. Evidence, ordering, and outage invariants

- Evidence is versioned and bounded by validUntil.
- Stale or expired evidence never grants new commercial rights.
- If GetTok Commerce is unavailable, only still-valid evidence may be used
  within the accepted freshness window; after expiry, affected new operations
  fail closed.
- Downgrade and revocation carry monotonic revisions.
- An older or duplicate event cannot restore an entitlement or overwrite a
  newer restriction.
- Consumers are idempotent and reconcile gaps by source identity and revision.
- Commercial permission cannot clear security, tenant, manual, or retirement
  restrictions.
- Standalone/local Agent Teams profiles do not acquire a runtime dependency on
  GetTok Commerce.

### 7. Single debit and payment ownership

For a GetTok-Commerce-managed account, exactly one commercial authority performs
reservation and settlement. TokenRouter must not debit the same commercial
credits again. Provider cost accounting and provider quotas remain distinct
from customer commercial debit.

Existing independent TokenRouter billing modes continue to work unchanged.
The integration must select one mode explicitly per account; it must not
silently combine local wallet debit with external Commerce debit.

A confirmed payment event results in one idempotent commercial state transition.
Retries, duplicate webhooks, ambiguous provider responses, and reconciliation
must not create duplicate subscriptions, credit grants, wallet mutations, or
charges.

## Required conformance scenarios

The following are mandatory before managed commercial admission or production
cutover:

1. Purchase in GetTok Commerce creates one canonical subscription and one
   versioned entitlement; Platform admits only the granted capability.
2. Expiry blocks new commercially restricted operations.
3. Downgrade reduces capability decisions at a newer revision.
4. Revocation blocks new operations and cannot be undone by an older event.
5. Commerce outage permits only unexpired evidence.
6. Evidence expiry during outage fails closed.
7. Duplicate payment delivery creates no duplicate subscription or grant.
8. Duplicate entitlement delivery creates no duplicate projection or grant.
9. Orchestrator operational limits deny independently of commercial approval.
10. Security restrictions override commercial approval.
11. Standalone Agent Teams continues without GetTok Commerce.
12. One Merchant serves multiple isolated Applications.
13. Concurrent commercial reservations cannot overspend the same allowance.
14. An ambiguous usage/payment response is reconciled without a second debit.
15. Expiring a subscription does not terminate an already-dispatched AR execution
    lease before its existing deadline.

These are qualification requirements, not evidence that the scenarios have
already passed.

## Consequences and migration

- ADR-0011 supersedes only the commercial-record ownership assignment in
  ADR-0007. ADR-0007 remains in force for all other strategic Platform decisions;
  its immutable record is unchanged.
- The Platform Context Map and Commercial Access dossier must be updated to
  show GetTok Commerce as the external commercial authority and Platform as
  product-policy consumer.
- Existing GetTok local subscription/balance behavior must not be silently
  replaced. A migration requires an explicit account scope, source-of-truth
  transition, reconciliation, and rollback plan.
- Flexprice adoption documents are research and provider-qualification
  material. Statements that make Flexprice the canonical commercial system of
  record are rejected by this accepted ownership decision.
- No production cutover, live payment change, or new Platform package is
  authorized by this ADR.
- No shared database, cross-context SQL, shared Unit of Work, or cyclic
  dependency is permitted.

## Acceptance boundary

This ADR accepts commercial ownership and the Platform/Commerce responsibility
split only. It does not accept exact API schemas, TTL values, pricing policy,
parallel-spend exposure, Flexprice feature compatibility, tax authority,
refund policy, production deployment, or a particular implementation plan.
Those require focused evidence and follow-up owner decisions where necessary.
