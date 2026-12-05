---
id: architecture.shared-billing-flexprice-implementation-plan
type: architecture
status: proposed
owner: architecture/integration
summary: Detailed provider-qualification plan with GetTok Commerce as canonical commercial authority, Flexprice as replaceable billing provider, and a narrow GetTok host seam.
related:

  - architecture.shared-billing-platform-flexprice-adoption
  - architecture.shared-billing-flexprice-critical-review
  - architecture.platform-orchestrator-boundary

---

# Shared Billing Platform — Flexprice Implementation Plan

**Status: detailed implementation proposal; not yet an implementation authorization.**

**Accepted ownership decision (2026-12-05):** [ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md)
assigns GetTok Commerce as the sole canonical commercial authority. Flexprice
is a replaceable billing-provider candidate, not the commercial system of
record. Any provider-side subscription, entitlement, wallet, or ledger state
must be a non-authoritative projection or execution record. If Flexprice cannot
operate under that constraint, the affected capability is not qualified and
must not be integrated through dual writers. This update supersedes the
Flexprice-authority statements in the earlier proposal below.

The product owner has selected GetTok Commerce as the canonical commercial authority and Flexprice only as a replaceable provider candidate:

- GetTok Commerce owns Merchant/Application, catalog, pricing, agreements, subscriptions, entitlements, credit grants/balances/ledger, commercial quotas, reservations, and settlement.
- Flexprice may provide invoice/rating/payment-provider execution only where it can consume GetTok-owned terms and remain non-authoritative for the same commercial records.
- Flexprice may own Paddle mutations for a specifically delegated connection after provider qualification; that does not make Flexprice the commercial system of record.
- Fix any required Flexprice Go Paddle integration in our controlled, version-pinned build. Do not create upstream Flexprice PRs.
- Do not insert the TypeScript Payments SDK between Flexprice and Paddle for the same delegated Paddle objects.
- Do not create a new standalone Go payment service or a full Flexprice fork.
- Keep GetTok isolated from Flexprice internals and from a long-lived GetTok fork.
- Design the integration as a separately versioned, reusable module. GetTok receives only the smallest necessary provider adapter and usage-delivery seam.
- The owner's private confirmation from Flexprice maintainers settles permission to use the eligible Community billing modules for this project. Exact source/build artifact and the provider-only operating model still require reproducible qualification; do not reopen the permission question.

This document turns that direction into implementation boundaries, packages, data contracts, state machines, migration, test gates, and delivery stages. It deliberately keeps unresolved product-owner choices visible rather than silently deciding them.

## 1. Executive decision

### 1.1 Target architecture

GetTok Commerce is the canonical commercial system of record. Its domain owns the commercial records and exposes narrow contracts for product decisions and commercial reservation/settlement. Flexprice is a separately deployed, replaceable billing provider candidate. Harden its existing Go Paddle integration only where required for a provider-only contract, through a narrowly scoped Agent Teams build-time compatibility patch set against pinned official Flexprice source. Build a separately versioned Go integration module for the provider ACL and durable usage delivery; it must not expose Flexprice entities or promote provider projections into canonical GetTok state.

The GetTok product backend composes the Commerce authority into request admission. A Platform-owned CommercialAccessPort consumes versioned evidence and translates it into product capability decisions. The optional GetTok plugin may provide administration/customer UI pages and read-only projections, but it is not the runtime billing authority and cannot replace the gateway admission seam. The current GetTok plugin contract supports separate Go processes, HTTP APIs, pages and scheduled tasks; it does not expose a supported callback in the AI request execution/admission pipeline.

### 1.2 What is not being built

- No billing engine from scratch.
- No Paddle SDK rewrite in Go.
- No second Go Paddle microservice.
- No TypeScript Payments SDK runtime inside Flexprice.
- No complete Flexprice fork.
- No GetTok plugin pretending to intercept every AI request.
- No second customer wallet or mirrored spendable balance.
- No TigerBeetle or Formance by default.
- No shared database or cross-service SQL transaction.
- No broad rewrite of GetTok gateway, provider routing, API-key auth, usage analytics or task execution.
- No plan/pricing/entitlement domain duplicated in GetTok.

### 1.3 Target outcome

A customer can buy a plan or top-up through a product UI; GetTok Commerce creates the canonical agreement, subscription, entitlement, and credit-ledger transitions; Platform or another product consumes versioned commercial evidence; GetTok admits and executes AI requests; provider cost and raw usage remain in their existing owners; completed usage is durably delivered for commercial settlement. Flexprice may calculate provider invoices or perform delegated Paddle operations only as a replaceable provider projection, never as a second subscription, entitlement, or spendable-balance authority.

## 2. Decisions already made vs decisions still open

### 2.1 Confirmed direction

|Area|Direction|
|---|---|
|Canonical commercial authority|GetTok Commerce|
|Merchant/Application/catalog/pricing|GetTok Commerce|
|Subscription and entitlement lifecycle|GetTok Commerce only|
|Credit grants, spendable balance and ledger|GetTok Commerce only|
|Billing provider|Flexprice candidate, replaceable and non-authoritative for canonical commercial records|
|Paddle mutation owner|Flexprice only for a specifically delegated Paddle connection after qualification; no second writer|
|Paddle implementation|Existing Flexprice Go adapter + official Paddle Go SDK, only if provider-only lifecycle qualifies|
|Delivery strategy|Narrow Agent Teams build-time compatibility patch set against a pinned official Flexprice source revision; no upstream PRs|
|Payments SDK|Remains a separate product; never mutates the same Paddle objects as Flexprice|
|GetTok runtime role|AI gateway, execution, raw usage, provider cost, technical limits and durable usage source|
|Platform role|Consumes versioned evidence; owns product capability decisions and CommercialRestriction|
|Integration architecture|Separately versioned provider ACL plus narrow host-side seam|
|GetTok plugin|Optional UI/management projection only; not a financial authority or gateway admission hook|
|Service deployment|Flexprice separately deployed with its own dependencies and database; no shared DB with GetTok|

### 2.2 Remaining owner decisions and provider qualification gates

The implementation can prepare evidence and interfaces, but these choices must not be silently made:

|ID|Question|Choices|When required|
|---|---|---|---|
|OWNER-BILL-01|Parallel spend / request reservation|R1 bounded overage; R2 atomic reservation in GetTok Commerce PostgreSQL; R3 dedicated Formance/TigerBeetle ledger; R4 explicit per-customer risk budget|Before production admission/cutover|
|QUAL-BILL-01|Provider rating compatibility|Flexprice accepts GetTok-owned price terms or authoritative billable amounts without independent repricing|Engineering qualification before usage meter/catalog qualification|
|OWNER-BILL-03|Product subscription shape|Separate internal subscriptions per product; one bundle with product-scoped feature meters; external bundle orchestrating multiple internal subscriptions|Before final plan catalog|
|OWNER-BILL-04|Shared purchased wallet scope|Individual customer; organization billing account; explicitly shared payer account|Before customer/account mapping and top-up UX|
|OWNER-BILL-05|Billing outage behavior|Fail closed; or bounded cached admission under an explicit exposure ceiling|Before production|
|OWNER-BILL-06|Refund/chargeback policy|Freeze unspent purchased credits; reverse only unspent credits; manual review for spent credits; subscription access policy|Before Paddle live mode|
|OWNER-BILL-07|Legacy GetTok payment paths|Disable all commercial plan/top-up flows for the migrated GetTok billing scope; or preserve only flows proven to belong to another independent payer/account|Before cutover|
|OWNER-BILL-08|Tax calculation authority for Paddle wallet top-ups|Flexprice tax calculation is authoritative and Paddle collection must not add tax twice; or Paddle tax calculation is authoritative and Flexprice invoice totals must reconcile to Paddle preview/settlement|Before Paddle top-up live mode|

**No owner decision is required to proceed with source audit, module contracts, Flexprice Paddle fixes, isolated deployment, sandbox E2E or shadow usage delivery.** Do not enable live customer spending until the decisions above are resolved.

## 2.3 Top three unresolved technical decisions

Commercial ownership is accepted in ADR-0011. The following are the three
remaining technical decisions that materially affect implementation.

### Q1. Can Flexprice operate as a replaceable provider without becoming a second authority?

| Option | Description | Complexity /10 | Confidence /10 | Reliability /10 | Estimated LOC |
| --- | --- | ---: | ---: | ---: | ---: |
| A | Keep Flexprice only if it accepts GetTok-owned terms and uses non-authoritative provider projections | 8 | 6 | 9 | 400–900 |
| B | Select or build a narrower invoice/Paddle provider that fits the GetTok-owned contract | 7 | 7 | 9 | 600–1,400 |
| C | Defer Flexprice and retain current GetTok billing until a compatible provider is proven | 3 | 9 | 8 | 100–300 |

**Recommendation:** C is the safe immediate default; qualify A with exact source and API evidence. If A cannot satisfy single-writer constraints, use B or defer the incompatible capability. Do not weaken the authority boundary to preserve a preferred provider.

### Q2. How should GetTok Commerce prevent parallel overspend?

| Option | Description | Complexity /10 | Confidence /10 | Reliability /10 | Estimated LOC |
| --- | --- | ---: | ---: | ---: | ---: |
| A | Atomic reservation/capture in GetTok Commerce using idempotency and transactional concurrency control | 8 | 8 | 10 | 500–1,000 |
| B | Bounded overage with reconciliation and an explicit exposure budget | 5 | 9 | 7 | 250–500 |
| C | Separate financial ledger such as a dedicated double-entry engine | 10 | 7 | 10 | 2,000–5,000 |

**Recommendation:** A is the target for spendable customer credits. B is a temporary, explicitly risk-budgeted fallback only if exact atomic reservation cannot ship in the first slice. C is not justified until measured scale or accounting requirements prove the need.

### Q3. What is the evidence freshness and outage policy?

| Option | Description | Complexity /10 | Confidence /10 | Reliability /10 | Estimated LOC |
| --- | --- | ---: | ---: | ---: | ---: |
| A | Versioned evidence with validUntil, local projection, monotonic revisions, and fail-closed after expiry | 4 | 9 | 10 | 250–600 |
| B | Online authority check for every commercially restricted operation | 3 | 9 | 8 | 200–400 |
| C | Continue stale-while-revalidate admission after evidence expiry | 5 | 6 | 4 | 300–700 |

**Recommendation:** A is the default. B may be reserved for unusually high-risk operations where online availability is acceptable. C must not authorize paid operations after the source evidence expires.

These are bounded planning estimates, not measured reliability or a promise of
exact implementation size. The first implementation should choose the smallest
option that proves the required invariants; no option authorizes a new ledger,
provider fork, or broad rewrite by itself.

## 3. System boundaries — strict ownership

The same financial fact must never have two writable owners. Copies are permitted only as explicitly read-only projections with source identity, version/freshness, and reconciliation.

### 3.1 GetTok Commerce — canonical commercial authority

GetTok Commerce exclusively owns the canonical commercial records and their
lifecycle:

- Merchant and Application;
- product catalog, Plans, Pricing, and effective commercial terms;
- CommercialAgreement and Subscription;
- entitlement issuance, revision, downgrade, expiry, and revocation;
- credit grants, spendable balances, and commercial credit ledger;
- commercial quotas and included allowances;
- redemption, promotions, purchased-credit lifecycle;
- commercial reservations, capture, release, settlement, and refund policy.

Products and tenants are isolated by explicit Merchant, Application,
customer/billing-account, and product-scope references. Matching email or shared
login never implies shared commercial identity or balances.

### 3.2 Flexprice — replaceable billing provider

Flexprice may provide invoice/rating and delegated payment-provider execution
only where it can operate behind a GetTok-owned contract. It must not become a
second writable owner of GetTok subscriptions, entitlements, spendable wallet,
or credit ledger.

Provider-side records must be classified as operational provider records or
read-only, versioned projections. GetTok-owned pricing and commercial terms
remain authoritative. A provider invoice is a derived/reconciled artifact, not
a second price authority.

Before integrating each capability, qualify that Flexprice can consume
GetTok-owned commercial terms without independently mutating canonical state.
If it cannot, do not use a dual-writer design; defer that capability or select
a compatible provider boundary.

### 3.3 Paddle — external payment provider

Paddle owns provider-side transaction, payment-attempt, collection,
payment-method, refund, dispute, and chargeback facts.

Flexprice may be the sole Paddle mutation adapter for one explicitly delegated
merchant connection after its lifecycle is qualified. This does not transfer
commercial ownership. GetTok Commerce remains the canonical owner of the
resulting commercial transition. The Payments SDK must not mutate the same
Paddle objects or act as a second webhook/payment writer.

### 3.4 GetTok — execution and technical usage

GetTok retains API-key authentication, gateway admission orchestration,
provider routing, retries, fallback, streaming, request/task lifecycle, raw
usage, actual provider cost, technical quotas, execution records, and durable
usage evidence.

GetTok must not debit the same commercial credit twice. For a
GetTok-Commerce-managed account, the Commerce reservation/capture path is the
single commercial debit path; TokenRouter must not independently debit the same
credits. Existing independent TokenRouter billing modes remain explicitly
separate and unchanged.

### 3.5 Platform — product policy

Platform consumes versioned GetTok Commerce evidence through its own
CommercialAccessPort and ACL. It translates evidence into product-specific
capability decisions and owns exact CommercialRestriction outcomes, including
their precedence over security, tenancy, authority, manual, and retirement
restrictions. Platform does not own canonical Subscription, EntitlementGrant,
wallet, or ledger records.

### 3.6 Orchestrator and Agent Runtime

Orchestrator remains the sole owner of operational usage observations,
operational budgets, reservations, execution limits, and operational
consumption decisions. Agent Runtime remains the owner of execution leases,
runtime permissions, provider effects, fencing, recovery, and containment.
Commercial expiry blocks new affected operations but does not falsely terminate
already-dispatched work before its existing AR execution-lease deadline.

### 3.7 Product application and Payments SDK

Each product owns its users, teams, organizations, memberships, authorization,
and explicit payer mapping. A GetTok Commerce customer is not automatically a
product user; email equality is not a mapping rule.

Payments SDK remains independent for payment flows where it is the sole payment
owner. It must not process the same Paddle lifecycle already delegated to
Flexprice.

## 4. Target topology and isolation

### 4.1 Logical architecture

```mermaid
flowchart TD
  UI[Agent Teams / GetTok UI] --> Host[GetTok backend / product backend]
  Host --> IAM[Identity and product authorization]
  Host --> INT[Shared Billing Integration Go module]
  INT --> FP[Flexprice API]
  FP --> PG[(Flexprice PostgreSQL)]
  FP --> K[Kafka]
  FP --> CH[(ClickHouse)]
  FP --> T[Temporal]
  FP --> R[Redis]
  FP --> PA[Paddle]
  Host --> EX[GetTok AI execution and routing]
  EX --> COST[Provider cost and raw usage]
  COST --> OUT[GetTok durable usage outbox]
  OUT --> INT
  INT --> FP
  FP --> UI
```

This is a logical topology, not a requirement to create a new integration microservice. The Go module is linked into product backends; it does not require a standalone network hop of its own. Flexprice is the separately deployed service.

### 4.2 Deployment boundary

- Flexprice runs in its own Docker Compose/Kubernetes deployment.
- Flexprice owns its own PostgreSQL, Kafka, ClickHouse, Temporal and Redis dependencies according to the selected supported deployment profile.
- GetTok uses its existing database and Redis for its own state.
- No shared PostgreSQL database, shared schema, direct table access, shared ORM, or cross-system transaction.
- Services communicate over a private network using TLS/mTLS where appropriate.
- Flexprice admin UI/API is not exposed publicly by default; operator access is separately authenticated.
- GetTok only receives the minimum Flexprice API credentials needed for its tenant/environment.
- Paddle API keys and webhook secrets exist only in Flexprice secret/config storage.
- Secrets are never copied to the browser or GetTok plugin configuration.

### 4.3 Failure domains

Flexprice unavailable must not stop GetTok request admission, execution, provider health, logs, or cost analytics. Durable usage outbox delivery continues locally and retries without blocking response delivery. A Flexprice outage may delay provider-side invoice/rating projection or delegated Paddle checkout/reconciliation, but cannot become a second commercial authority or independently deny otherwise-valid GetTok Commerce decisions. GetTok Commerce outage and evidence expiry follow OWNER-BILL-05.

## 5. Repository and module strategy

### 5.1 Flexprice source compatibility layer — Agent Teams controlled deployment

The owner has clarified the delivery boundary: **do not create pull requests in the Flexprice upstream repository**. The product must be made safe and reproducible on the Agent Teams side.

The defects are inside Flexprice's existing Go adapter, so a pure client-side wrapper cannot honestly claim to fix them. The selected delivery mechanism is a **narrow, version-pinned compatibility patch set** applied to the official Flexprice source during our own image build. This is not a full independent billing engine and not a new Paddle adapter.

The patch set is limited to the existing files and adjacent migrations/tests:

- `internal/integration/paddle/client.go`
- `internal/integration/paddle/sync_service.go`
- `internal/integration/paddle/payment.go`
- `internal/integration/paddle/webhook/handler.go`
- `internal/api/v1/webhook.go` and the existing webhook route wiring;
- the existing Paddle invoice workflow/activity and wallet top-up checkout/payment lifecycle;
- narrowly scoped migrations, tests and dependency/build metadata only when required.

The controlled build must record:

- exact upstream repository URL, immutable commit SHA and release/tag;
- ordered patch files and their SHA-256 digests;
- exact Go and Paddle Go SDK versions;
- build arguments and resulting image digest;
- upstream-to-patched source diff and a clean re-application check.

Builds fail closed if the pinned source changes incompatibly, a patch does not apply cleanly, or the resulting source diff exceeds the approved Paddle/billing paths. Never silently refresh the upstream base or auto-rebase financial patches.

The local patch series is maintained as our deployment compatibility layer. It is not submitted to Flexprice upstream. Do not copy the Flexprice Paddle package into GetTok or the Agent Teams integration module, and do not allow GetTok to call Paddle directly.

Patch groups remain independently reviewable and testable:

1. durable charge operation/correlation and per-subscription fence;
2. standalone wallet top-up using the existing pending wallet transaction and invoice lifecycle;
3. durable webhook custody, idempotent payment reduction and repair.

This avoids a long-lived full fork while preserving the ability to run a corrected Flexprice build under our control.

### 5.2 Proposed Agent Teams integration repository

Proposed repository name: **`agent-teams-ai/shared-billing-integration`**.

Do not create an empty repository just to reserve the name. Create it with the first useful, reviewed vertical slice and complete README, module boundaries, CI, license, ownership and docs links.

This repository is a Go module and contract/ACL library, **not a second billing service**. Proposed layout:

```text
shared-billing-integration/
  go.mod
  README.md
  docs/
    architecture.md
    flexprice-api-profile.md
    gettok-integration.md
    operations.md
    migration.md
  contract/
    account.go
    product.go
    entitlement.go
    admission.go
    usage.go
    operation.go
    errors.go
  flexprice/
    client.go
    auth.go
    customers.go
    catalog.go
    subscriptions.go
    entitlements.go
    wallets.go
    events.go
    invoices.go
    mapping/
  gettok/
    admission_adapter.go
    usage_mapper.go
    billing_account_resolver.go
    config.go
  testing/
    fake_flexprice.go
    contract_cases.go
```

The exact package tree may be smaller after the first implementation spike. Do not create packages with one-file pass-through abstractions without an actual independent reason.

### 5.3 Dependency direction

- `contract` imports only Go standard library and stable, dependency-free primitives.
- `flexprice` implements contract ports and owns Flexprice DTO-to-contract translation.
- `gettok` maps GetTok-owned request/customer/usage values into contract values. It must not import Flexprice internal packages.
- Flexprice source does not import the Agent Teams module.
- GetTok imports a pinned version of the integration module at its composition root. GetTok domain packages own the ports; the external module implements adapters.
- The module must not import GetTok's `internal` packages (Go visibility forbids this and it would invert ownership).
- No shared ORM types, generated Flexprice models or Paddle SDK types leak into the contract API.

### 5.4 What belongs in GetTok itself

Only a narrow host-side change is unavoidable:

- define or expose the product-owned admission port at the existing gateway admission boundary;
- wire the version-pinned integration module in `internal/app`;
- add a durable usage outbox writer/worker at the existing completion/settlement boundary;
- route customer-funded asynchronous task reservations through the same commercial authority if they consume customer credits;
- disable the legacy commercial wallet/subscription write path for the migrated product scope;
- keep local technical quotas, provider-cost records and execution settlement that are not commercial wallet debits.

The integration module remains outside GetTok; GetTok contains only the stable host seam and composition. This is the smallest realistic boundary because the existing plugin API does not intercept every gateway request.

## 6. GetTok plugin decision — where it helps and where it does not

### 6.1 Current plugin capability

The current GetTok plugin host supports:

- separate trusted Go processes;
- plugin HTTP routes;
- user/admin pages using the shared Vue host;
- scheduled tasks;
- namespaced KV;
- host capabilities for wallet, redeem, subscription, usage, catalog and other operations.

The current contract does not expose a request-admission hook or a gateway completion interception hook. Therefore a plugin alone cannot enforce a GetTok Commerce capability decision before every `/v1/*` AI request.

### 6.2 Recommended use

An optional plugin may provide:

- read-only customer billing page;
- read-only plan/subscription/credit display;
- admin diagnostics and reconciliation status;
- a UI that links to the product backend's authorized checkout endpoint;
- noncritical background presentation refresh.

The plugin must not receive or use:

- `wallet.credit` or `wallet.debit` for commercial billing;
- `subscriptions.grant` for commercial plan fulfillment;
- redeem issuance or any capability that can mint GetTok local commercial value;
- direct Paddle credentials;
- database access to GetTok billing or Flexprice.

If the plugin is used, it calls a narrow product backend endpoint; the backend uses the shared integration module and applies product authorization. The plugin's KV is presentation/configuration state only, not billing truth.

### 6.3 What must remain in the host

The actual gateway admission and usage settlement integration must be composed in GetTok's backend because it runs on every consuming request and must participate in the existing request lifecycle. Keep the seam tiny and provider-neutral. Do not add an undocumented dynamic plugin callback or load arbitrary plugin code in the gateway hot path.

## 7. GetTok integration points — based on current code

The current GetTok source already has well-defined seams:

- `backend/internal/gateway/admission/funding.go` resolves balance/subscription funding.
- `backend/internal/gateway/admission/funding_check.go` performs initial and post-capacity-wait funding checks.
- `backend/internal/gateway/admission/consumption.go` validates key expiry/quota and the selected local subscription or balance.
- `backend/internal/gateway/completion/record.go` calculates user charge and provider usage after execution.
- `backend/internal/gateway/completion/settlement.go` builds the idempotent usage billing command.
- `backend/internal/gateway/completion/record_types.go` defines the completion store port.
- `backend/internal/app/gateway_completion_billing.go` composes the completion recorder.
- `backend/internal/app/assembly_billing_wire.go` and `assembly_gateway_wire.go` bind the billing and gateway graphs.
- `backend/internal/billing/postgres/settlement.go` currently performs payer/subscription allocation and wallet/task funding in one local transaction.
- `backend/internal/app/plugin_capabilities.go` deliberately exposes local wallet and subscription grants to trusted plugins; these must not be reused for Flexprice commercial fulfillment.

The plan uses these existing seams rather than changing each protocol handler independently.

### 7.1 Admission seam

Introduce a consumer-owned, provider-neutral port at the gateway admission layer. Conceptual contract:

```go
type CommercialAdmission interface {
    Authorize(ctx context.Context, request AdmissionRequest) (AdmissionDecision, error)
}

type AdmissionRequest struct {
    BillingAccountID string
    ProductID        string
    ResourceID       string
    APIKeyID         string
    RequestID        string
    EstimatedCost    Money // optional unless reservation policy requires it
}

type AdmissionDecision struct {
    Allowed          bool
    ReasonCode       string
    EntitlementRef   string
    PolicyRevision   string
    ValidUntil       time.Time
    ReservationRef   string // only for a selected reservation policy
    MaxAuthorized    Money  // only when the policy defines a hard bound
}
```

This is an illustrative shape, not a frozen public API. Final fields are derived from the first actual GetTok use case. Do not pass user-supplied Flexprice customer IDs or price IDs through this port.

Rules:

- identity and API-key authorization happen first;
- technical key/RPM/concurrency limits remain GetTok-owned;
- commercial admission is evaluated for the authenticated payer and selected product/resource;
- stale/unknown entitlement state follows OWNER-BILL-05;
- a denial maps to a stable GetTok error without leaking another customer's existence;
- a successful decision is not a debit unless a reservation operation was explicitly selected;
- post-wait admission rechecks must not double-consume RPM or duplicate a reservation;
- cache decisions include a source revision and hard expiry; stale data cannot silently become permanent permission.

### 7.1.1 Why a tiny GetTok host change is unavoidable

There are only three realistic ways to make Flexprice commercial entitlements affect
an AI request:

1. GetTok's gateway admission path calls a provider-neutral commercial port.
2. An external reverse proxy intercepts every request and understands all
   supported streaming/protocol/task lifecycles.
3. GetTok's plugin process is called from the gateway hot path.

Option 2 duplicates protocol handling, streaming semantics, request identity,
provider fallback and usage lifecycle. Option 3 is not supported by the current
plugin contract: plugins expose routes/pages/tasks and host capabilities, not
a gateway admission/completion callback. Therefore option 1 is the only practical
low-complexity design.

This means **zero changes to GetTok's host code is not a realistic requirement**
if Flexprice must gate every AI request. The isolation goal is instead:

- all reusable billing integration logic is versioned outside GetTok;
- GetTok adds only a small, stable, provider-neutral port and composition;
- no Flexprice DTO, SDK, database schema or Paddle implementation enters GetTok;
- GetTok upstream updates do not require copying/rebasing the integration module;
- the GetTok seam is small enough to maintain as a narrow upstream PR.

The external Go module cannot import GetTok's `internal` packages. The GetTok
host owns the interface and a small local mapper; the external module implements
a structurally compatible adapter using public contract types. This respects Go
module visibility and dependency direction.

### 7.1.2 GetTok Commerce decision mode in the existing admission pipeline

The Commerce-managed mode must not call the legacy TokenRouter commercial source resolver and then merely append a provider check. In particular:

- `ResolveFundingFromKey` currently chooses legacy TokenRouter subscription or balance.
- `CheckConsumption` currently checks the local selected subscription or local
  payer balance after key expiry/quota validation.
- `FundingAdmission.CheckKey` currently packages those legacy billing values.

For a GetTok-Commerce-managed product scope, the legacy TokenRouter commercial branch is
replaced, not layered:

1. Authenticate the API key and resolve the payer/product billing-account mapping.
2. Validate API-key status, expiry, technical quota and request safety locally.
3. Call the GetTok Commerce commercial decision port for versioned evidence.
4. Apply the selected reservation/overage policy.
5. Admit the request only if both technical and commercial checks pass.

Refactor the existing key-limit checks so they can run independently of local
wallet/subscription checks. Do not fake a positive local balance or synthetic
subscription merely to reuse `CheckConsumption`. The host must select exactly
one funding authority for the product instance/scope. During shadow mode the
Commerce result is observational only; it must not authorize or debit. At
cutover the local commercial branch is disabled and no fallback remains.

In Commerce-managed mode, the existing API-key `billing_mode` and
`preferred_subscription_id` fields must not silently select a GetTok wallet or
subscription. Deprecate/hide those commercial controls for that scope. If a
per-key cap is retained, model it as a technical safety ceiling with its own
meaning and counter, not as a subscription selector.

### 7.2 Completion and provider-usage projection seam

The current completion recorder calls `Store.Apply` to debit legacy TokenRouter
subscription/wallet state and update technical counters. For a
GetTok-Commerce-managed scope, local commercial allocation must not continue
after the Commerce-owned decision and settlement path is enabled.

Add a bounded shadow projection path:

- preserve the completion request ID / settlement key as the stable execution identity;
- record raw measured usage dimensions and actual provider cost in GetTok;
- retain technical API-key and provider quota counters under their separately defined semantics;
- when an authenticated server-resolved product/account/customer mapping exists, write a provider-usage projection outbox row in the same GetTok transaction as the durable completion facts;
- the Flexprice event is an operational provider projection for rating/reconciliation only. It is not a commercial debit, customer price, entitlement decision or invoice authority;
- separately define the canonical Commerce usage/settlement contract. GetTok Commerce alone decides customer price, allowance consumption, reservation and settlement;
- do not perform synchronous Flexprice HTTP after a provider response;
- hold ambiguous provider outcomes by default. Enable retries only after the exact Flexprice single-event endpoint has Redis event-ID deduplication enabled and qualified; then set `AllowAmbiguousRetry=true` and a positive outbox `MaxDeliveryAge` below the actual configured dedup TTL. Hold older rows for reconciliation;
- store provider delivery/attempt state separately from the immutable event payload.

The initial shadow slice must not change request admission, local customer
debit, task funding or customer-visible billing state. Do not create a
Flexprice-owned wallet, subscription or credit grant. The existing completion
pipeline already separates funds settlement from analysis-log writes; extend
that boundary rather than inserting Flexprice calls into every protocol handler.

### 7.2.1 Local completion transaction — exact effects

For the initial Commerce-managed shadow slice, the GetTok completion transaction
must atomically commit:

- the stable request/settlement identity and payload fingerprint;
- raw measured usage facts needed for later billing and audit;
- actual provider cost and operational provider quota counters;
- only explicitly retained technical API-key quota increments;
- one immutable provider-usage projection outbox event, when server-resolved
  mapping is available;
- outbox delivery state initialized to pending.

It must **not**:

- debit `users.balance` or allocate/debit legacy TokenRouter subscriptions
  for a Commerce-managed scope;
- increment a Flexprice or legacy local commercial wallet transaction;
- issue a local paid subscription or purchased credit;
- treat Flexprice usage acceptance/rating as a canonical customer debit;
- change admission or task-funding behavior during shadow mode;
- run the same customer commercial debit through `billing.Funds.Apply` after
  a Commerce settlement has been committed.

This requires a distinct Commerce-managed settlement operation in the
GetTok billing/completion storage boundary. Do not simply call the existing
`SettlementStore.Apply` and then publish a provider event: the existing store
performs payer/subscription allocation and wallet/task funding. A separate
path should reuse only storage helpers whose effects are proven to be technical
key/provider accounting, while the provider outbox is written in the same
local SQL transaction. The canonical Commerce settlement remains a separate
owned operation with its own idempotency and transaction boundary.

The analysis/usage log may remain a separate best-effort projection, as it is
today, but its failure must never trigger a second provider event or a second
provider execution.

### 7.2.2 Technical key quota clarification

GetTok currently increments API-key quota/window counters from its locally
calculated `ActualCost`. Those counters must be reviewed individually:

- RPM and concurrency are technical admission limits and remain local.
- A per-key monetary ceiling may remain as a stricter product safety cap only
  if its semantics are explicitly local and it cannot mint, replenish or debit
  commercial credits.
- A key quota must not be presented as the customer's remaining subscription
  allowance or wallet balance.
- GetTok Commerce owns customer-facing price terms; GetTok's local estimate used
  for a key safety cap is not the customer invoice price. It must be separately
  named, configured and documented.
- Provider quota uses provider-cost basis and remains separate from customer
  commercial spend.

If existing `quota_used` fields cannot distinguish these semantics, define a
migration/read-model label before exposing them in the UI. Do not silently
reuse one number for both commercial balance and technical key limits.

### 7.3.1 Task funding gate

The current GetTok code registers task-funding participants for at least
batch-image and creative execution. Their `Reserve/Capture/Release` calls can
touch the payer's wallet and subscription allocation. These are commercial
effects until source inspection proves otherwise.

Before external-billing cutover:

- enumerate every `Funds.Reserve`, `Funds.Capture`, `Funds.Release` caller;
- classify the exact SQL columns and wallet/subscription effects;
- route customer-credit holds through the GetTok Commerce reservation
  contract if OWNER-BILL-01 selects an atomic reservation;
- if bounded-overage is selected, define a hard maximum cost and concurrency
  exposure for each asynchronous task before enabling it;
- retain only operational resource reservations that do not hold customer
  money, and rename/document them accordingly.

A task that can run for minutes and produce variable provider cost must not
silently continue using the legacy TokenRouter wallet after the API-request
path has moved to GetTok Commerce. If the chosen policy cannot safely authorize that task,
gate that task type off for Flexprice-backed accounts until it is qualified.

### 7.3 Asynchronous tasks

Audit every caller of `Funds.Reserve`, `Funds.Capture` and `Funds.Release`, including batch image and creative tasks.

If a reservation holds customer-purchased commercial funds, it must use the GetTok Commerce-owned commercial budget contract. It must not continue to hold or debit the legacy TokenRouter wallet after cutover.

If a reservation protects only an internal execution resource and has no customer-money effect, it may remain local under a clearly named operational reservation type. Do not infer that distinction from the method name; inspect every caller and the actual SQL effects.

Tasks that can incur provider costs over time need an explicit maximum-cost/admission policy. If the selected reservation policy cannot safely authorize them, they remain disabled for paid external-billing accounts until the policy is implemented.

## 8. Commercial identity and multi-product model

### 8.1 Identity dimensions

Keep these identities separate:

- GetTok Commerce Merchant and Application;
- product ID (GetTok, Agent Teams, Review Router, etc.);
- product tenant / organization;
- authenticated principal;
- payer/billing account;
- Flexprice tenant/environment/customer IDs (provider-side mappings only);
- beneficiary/subject;
- API key and execution actor;
- Paddle connection, customer and transaction IDs.

A person can be a member of multiple organizations. A product organization may have one payer or a delegated billing account. Shared money requires an explicit policy.

### 8.2 Mapping contract

Use stable opaque external identifiers:

- `merchant_ref`: stable GetTok Commerce Merchant reference;
- `application_ref`: stable GetTok Commerce Application reference;
- `billing_account_ref`: opaque reference generated by the owning product/platform;
- `product_id`: stable product slug/ID;
- `product_tenant_ref`: opaque organization reference;
- `subject_ref`: opaque beneficiary reference when needed;
- `flexprice_tenant_id`, `flexprice_environment_id`, `flexprice_customer_id`: integration mappings.

Do not map by email, username, display name, Paddle email or numeric GetTok user ID alone. Avoid PII in Flexprice external IDs and usage event properties.

Mapping changes are audited and versioned. A payer transfer must not silently move wallet funds or subscriptions. It requires an explicit transfer/reconciliation operation.

#### Pinned Flexprice source finding — email-only customer reuse is unsafe

In `flexprice/flexprice@bfd81d7b`,
`internal/integration/paddle/sync_service.go` currently calls
`lookupPaddleCustomerByEmail` when no entity mapping exists and may reuse the
first Paddle customer returned for that email. The path does not prove that the
Paddle customer's `custom_data.flexprice_customer_id` and
`environment_id` belong to the exact Flexprice customer/environment being
synced. Email equality is not an identity mapping and can cross billing
accounts.

The controlled provider qualification must therefore:

- never auto-link a Paddle customer solely by email;
- require an existing explicit mapping scoped by Paddle connection, Flexprice
  tenant/environment and the server-resolved GetTok Commerce billing-account
  reference;
- if Paddle reports an email collision without an exact mapping, return a
  conflict/manual-link outcome rather than reuse the customer;
- validate custom-data ownership on every existing mapping read;
- test same email across two tenants/environments, mismatched custom data,
  duplicate webhook and mapping-write failure.

This is a required compatibility patch/test gate, not permission to treat
Flexprice's customer record as canonical Commerce identity.

### 8.3 Shared wallet policy

Default safe behavior: one purchased-credit wallet per explicit billing account. Different billing accounts never share it. Products can share that wallet only when the billing account contract explicitly authorizes it.

Product-specific included allowances should remain separately attributable. Prefer separate internal product subscriptions under one external bundle if Flexprice cannot provide independent product-scoped grant pools within one subscription. The external purchase/renewal orchestrator must ensure one payment is collected once and all internal subscriptions are fulfilled idempotently.

### 8.4 Product isolation

Every event and entitlement lookup includes product identity or an equivalent meter/feature namespace. A GetTok event cannot consume Review Router allowance. A shared purchased wallet may be common only under the explicit billing-account policy; included grants remain product-specific.

## 9. Catalog, plans, entitlements and pricing

### 9.1 GetTok Commerce catalog is canonical commercial truth

GetTok Commerce owns and versions the canonical catalog records for:

- product;
- plan;
- recurring price;
- one-time credit pack/top-up;
- included product allowance;
- resource/meter definitions;
- feature entitlements and limits;
- promotion/credit grants.

Catalog provisioning is performed by a controlled GetTok Commerce admin workflow, not by arbitrary runtime requests. Flexprice may receive a provider-specific, read-only projection only where required for invoice/Paddle execution. Product frontends receive a curated, product-scoped Commerce catalog projection.

### 9.2 Stable plan semantics

Every published plan version is immutable for existing subscribers. A plan update creates a new effective version; it does not retroactively change a live customer's contract.

Specify:

- billing cadence and timezone;
- trial policy (if any);
- included allowance and reset cadence;
- overage policy;
- model/resource scope;
- renewal and grace period;
- cancellation effective time;
- upgrade/downgrade and proration;
- refund and credit reversal semantics.

Do not add trials, seats, pause/resume, mixed baskets or complex proration to GetTok integration until the exact Flexprice/Paddle profile is qualified.

### 9.3 Customer-facing pricing ownership

GetTok Commerce owns customer-facing price terms and effective rate versions. Flexprice may calculate a derived invoice only from those authoritative terms; it cannot independently change the price or create a competing commercial rating.

GetTok Commerce is the accepted price authority. The remaining provider question is whether Flexprice can ingest a stable authoritative amount or deterministic versioned pricing inputs without applying a second rate. Do not allow both systems to calculate and charge customer price.

### 9.4 Provider cost is not customer price

Example:

- provider cost: USD 0.012;
- customer charge: USD 0.025;
- contribution before other costs: USD 0.013.

GetTok runtime preserves provider cost as an operational fact. GetTok Commerce owns customer-facing price terms and canonical commercial amounts. Flexprice may calculate a derived provider invoice only from those terms; provider cost and customer price remain separate measures with different provenance and must never be overwritten or netted into one field.

## 10. Usage event contract and durable delivery

### 10.1 Event identity

Each completed billable execution gets a stable event ID derived from the existing GetTok settlement/request identity, not from a retry attempt. A retry reuses the same ID and exact semantic payload.

Suggested event:

- `event_id`: stable UUID / bounded deterministic identity;
- `event_name`: versioned usage event such as `gettok.ai_request.completed.v1`;
- `external_customer_id`: stable billing-account/customer mapping;
- `timestamp`: original execution completion time;
- `source`: `gettok`;
- `properties.product_id`;
- `properties.resource` / meter key;
- `properties.model`;
- token dimensions: input, output, cache read, cache write, reasoning if separately billable;
- non-token dimensions for images/audio/video/search where supported;
- `properties.request_id` and execution correlation;
- optional diagnostic provider identity;
- provider cost as a separate diagnostic property only if approved; it is never the customer billable amount.

Do not include API key secrets, prompts, response bodies, customer email, credentials or unnecessary personal data.

**Current GetTok source mapping finding (2026-12-04):** the completion record
contains a billing payer `UserID`, a separate `TeamID` context, and a
completion `CreatedAt` timestamp. The settlement command carries the payer
identity and stable request/settlement identity; do not substitute the actor
TeamID or infer a payer from email. A product-local namespaced payer ID is a
candidate for the first GetTok-only shadow mapping, but the cross-product
Merchant/Application and shared billing-account scope remains an owner decision.
Any such mapping must be resolved server-side and must not alter the existing
debit path.

### 10.2 Outbox persistence

The outbox belongs to GetTok because it owns the execution fact. Persist the immutable event and the local completed usage/technical settlement in one GetTok database transaction.

Suggested outbox fields:

- event ID (unique);
- schema version;
- product/billing-account mapping revision;
- immutable payload and payload digest;
- created-at and original event timestamp;
- delivery state: pending, in-flight, accepted, retryable, held, dead-letter;
- attempt count, next-attempt time, last safe error category;
- accepted response metadata and last-attempt timestamps.

No Flexprice API call is made inside the GetTok settlement SQL transaction.

### 10.3 Delivery

- Deliver asynchronously in bounded batches.
- Use the same `event_id` for all retries.
- Respect Flexprice event ingestion response semantics.
- Flexprice documents `event_id` as the event idempotency key and returns 202 for asynchronous processing.
- A 503 may mean the event was accepted; reuse the original event ID on retry.
- A 202 means accepted for processing, not that the event has already been aggregated, rated or invoiced.
- Do not generate a new ID after timeout/503.
- Preserve original timestamp; retries must not shift usage into a later billing period.
- Use exponential backoff with jitter and a bounded retry policy; terminal uncertainty becomes visible held/dead-letter work, not silent deletion.
- Reconcile produced, accepted and rated events over bounded windows.

### 10.4 Corrections and reversals

Do not edit an already accepted event payload. A correction is a new immutable event referencing the original event ID and correction reason. The exact negative/correction meter semantics must be tested with Flexprice before enabling automatic corrections.

### 10.4.1 Flexprice event ingestion semantics

The inspected Flexprice event API accepts an explicit `event_id`, documents it
as the event idempotency key, and processes events asynchronously with HTTP `202`. Its API documentation also warns that a 503 can occur when an event may

already have been accepted; callers must assign the ID before the first attempt
and reuse it on retry.

Therefore the GetTok outbox worker follows these rules:

- 202 moves the delivery to accepted, not invoice-settled;
- `event_id` is a deduplication identity, but it is not an unconditional runtime guarantee: the audited single-event meter-usage consumer defaults `RedisDeduplicationEnabled=false`, while the bulk consumer has a separate default of `true`;
- a timeout or 503 may be accepted before the response is lost. For the single-event `/v1/events` path, ambiguous outcomes are held for reconciliation by default;
- enable ambiguous retry only after Redis deduplication is enabled and proven for the exact provider endpoint/deployment, using `AllowAmbiguousRetry=true` plus a positive `MaxDeliveryAge` below the configured TTL. The current single-event consumer fails open when Redis lock acquisition errors, so qualification must also inject Redis outage and verify invoice-creation FINAL aggregation; the lock alone is not an exactly-once guarantee;
- explicit transient rejections such as 429 may be retried without treating them as accepted outcomes;
- never mint a new event ID because the response was lost;
- do not assume accepted means aggregated or entitlement-evaluated;
- reconciliation checks the accepted/aggregated/invoiced stages separately;
- if the exact Flexprice build/API profile cannot guarantee safe reconciliation for
  the same event ID—including the Redis lock fail-open path—do not enable automatic retry until that gap is fixed.

Bulk ingestion is bounded by Flexprice's documented batch size. The worker
should use small configurable batches and split only before first submission;
after an ambiguous batch outcome, replay the exact same per-event IDs and
payloads.

### 10.5 Metering lag

Measure:

- GetTok outbox age;
- Flexprice accepted-to-aggregated lag;
- meter aggregation lag;
- entitlement projection freshness;
- invoice calculation lag.

The admission contract must not assume asynchronous usage metering is instantly reflected in the available balance.

## 10.6 Community entitlement freshness gate

Flexprice's subscription-scoped monetary grants and scheduled usage-alert
workflow remain provider capability research only. They are not the source of
GetTok Commerce entitlements or per-request admission evidence.

Do not make the gateway depend on a Flexprice entitlement/balance read. GetTok
Commerce owns canonical entitlement and allowance state. Qualify Flexprice
grant/usage projection only to prove that its provider-side invoice/rating
results can be reconciled to Commerce-owned terms. Measure ingestion lag,
invoice-time refresh, and late-event behavior; do not convert those measurements
into a second permission or spendable-balance authority.
A stale grant read must never be described as atomic reservation.

## 11. Parallel request spending and reservations

This remains an explicit owner decision. The architecture must support a selected policy without creating a second wallet.

### R1 — bounded overage, no per-request financial reservation

GetTok uses a short-lived commercial admission projection, customer/key concurrency caps, maximum request cost ceilings and an explicit exposure budget. Usage is delivered asynchronously. The system stops admitting new paid requests when the projection is stale, the exposure cap is reached or billing is unavailable according to owner policy.

- Estimated incremental code: 250–500 LOC.
- Complexity: 4/10.
- Reliability potential: 8/10 for a deliberately bounded risk policy.
- Does not guarantee zero overage.
- Suitable only if the owner accepts and configures maximum exposure.

### R1 exposure calculation

If R1 is selected, configure a numeric maximum exposure rather than a vague
"small overage". The maximum must account for:

- maximum in-flight requests per billing account across all GetTok instances;
- maximum authorized cost per request/model/task;
- maximum age of the admission projection;
- event ingestion and aggregation lag;
- any task that can continue after the client disconnects.

The bound must be enforced across instances using the existing distributed
concurrency mechanism or a durable local admission counter. Redis may coordinate
a concurrency cap, but it is not the financial ledger and does not prove an
atomic reservation. If a defensible exposure ceiling cannot be computed, R1 is
not an acceptable production policy.

### R2 — atomic reservation in GetTok Commerce PostgreSQL

Implement a narrow Commerce reservation/hold contract backed by GetTok Commerce's own canonical credit/allowance transaction model. The hold, capture, release and unknown-outcome recovery must be atomic in GetTok Commerce's database. Flexprice may receive a derived provider projection only; it must not own or mutate the held commercial funds.

- Estimated incremental code: 700–1,500 LOC if a safe supported extension point exists; 1,200–2,200 LOC if upstream schema/workflow changes are required.
- Complexity: 7/10.
- Reliability potential: 9/10 after crash and concurrency testing.
- Requires an API call per reservation or a qualified batching strategy.
- Adds latency and reservation lifecycle complexity.

### R3 — dedicated Formance or TigerBeetle ledger

Only if measured throughput/consistency requirements justify a separate ledger. If selected, it becomes the sole owner of spendable/held money. Flexprice must not independently debit the same wallet; its wallet becomes a non-authoritative invoice projection or is not used for that balance.

- Estimated incremental integration code: 1,800–3,500 LOC, excluding the external engine.
- Complexity: 9/10.
- Reliability potential: 9.5/10 after full qualification.
- Not recommended by default; adds a second critical stateful system and reconciliation surface.

### R4 — explicit risk budget

Allow a bounded amount of in-flight provider cost per customer/product/time window, optionally combined with R1 or R2. The owner defines the maximum operator-funded exposure and high-cost model policy.

- Estimated incremental code: 300–700 LOC.
- Complexity: 5/10.
- Reliability potential: 8.5/10.
- It is a business risk decision, not a ledger.

### Important separation

- RPM/concurrency caps are not financial reservations.
- A cached balance is not a reservation.
- Redis lock is not a durable financial hold.
- An accepted usage event is not a preauthorization.
- A task reservation in GetTok is not automatically safe to retain if it holds customer-purchased money.
- TigerBeetle/Formance cannot be added as a second wallet beside GetTok Commerce.

Before production, owner must select R1/R2/R3/R4 and define maximum exposure, stale-cache TTL, failure mode and expensive-model behavior.

## 12. Flexprice Paddle adapter implementation

The full source-level failure analysis is in [Flexprice Critical Technical Review](shared-billing-flexprice-critical-review.md). This section is the delivery contract.

### 12.1 Existing provider code to qualify

Use the current Go implementation:

- `PaddleClient` wrapping `github.com/PaddleHQ/paddle-go-sdk/v4`;
- `PaddleSyncService` for customer/product/subscription/invoice mapping;
- `PaymentService` for external Paddle transaction → Flexprice payment/invoice reconciliation;
- existing Temporal invoice workflow/activity;
- provider-side invoice/payment projection only; GetTok Commerce owns purchased-credit lifecycle.

Do not handwrite a new Paddle HTTP client. Do not create another Go service.

### 12.1.1 Current upstream source revalidation

The current public Flexprice `main` head was re-read and confirmed to be
`bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`, the same revision used by the
critical review. Flexprice pins Paddle Go SDK v4.2.0. That SDK exposes
`CustomData` on the non-catalog subscription-charge price and on returned
price/transaction models, but Flexprice currently sends no operation reference.

Current `SyncInvoice` filters by `origin=subscription_charge`, orders
`created_at[DESC]`, requests only one transaction and binds it. This avoids
the bootstrap transaction but does not prove which invoice created the charge.
The invoice mapping is written only after the Paddle mutation. There is no
durable pre-mutation charge operation. A timeout/crash or mapping failure after
provider acceptance can therefore leave an unmapped charge and a Temporal retry
can charge again. The workflow currently permits three activity attempts.

The required PR A sequence and exact evidence are documented in
[Critical Review §17](shared-billing-flexprice-critical-review.md#17-source-revalidation--2026-12-05).
Do not implement a timestamp-only "fix". Add operation metadata and prove its
round-trip against Paddle sandbox; persist unknown outcomes and reconcile them
before another mutation.

The connected GitHub integration currently has read-only access to
`flexprice/flexprice`; branch creation against the pinned upstream head was
rejected with HTTP 403. No upstream code was changed. The PR-ready source
analysis and independent documentation work continue; actual upstream commits
require write permission on a fork or contribution branch.

### 12.2 Charge operation record

Before a subscription charge, persist a local operation record in Flexprice's database:

- operation ID;
- tenant and environment;
- provider connection/account identity;
- Flexprice invoice ID;
- Flexprice subscription ID;
- Paddle subscription ID;
- exact request fingerprint;
- exact currency, amount and charge item identities;
- pre-call transaction watermark/time;
- dispatch attempt identity and timestamps;
- status: prepared, dispatch_started, outcome_unknown, observed, mapped, reconciled, held, failed;
- observed Paddle transaction ID if known;
- last safe error category and reconciliation metadata.

Unique constraints:

- one operation per provider account/environment + invoice;
- one Flexprice mapping per provider transaction;
- one unresolved immediate charge per Paddle subscription if the selected serialization policy is enabled.

Do not hold a PostgreSQL transaction open while calling Paddle.

**Provider constraint:** Paddle's official SDK documentation states that its API does not support client-supplied idempotency keys for arbitrary operations. A custom `Idempotency-Key` header is not a retry guarantee. Treat Paddle `CustomData` as a correlation carrier only. After `dispatch_started`, any timeout, lost response or process crash is `outcome_unknown`; reconcile the original transaction by the persisted operation reference and exact amount/currency/item fingerprint, or hold it. Never automatically repeat the charge mutation. See [Paddle's idempotency guidance](https://developer.paddle.com/sdks/libraries/).

### 12.3 Safe charge state machine

1. Read and validate finalized Flexprice invoice.
2. Acquire/create the unique local operation.
3. Verify no prior operation has unknown outcome.
4. Save immutable request fingerprint and pre-call watermark.
5. Commit dispatch_started before calling Paddle.
6. Call Paddle once.
7. On a definitive response, record observed provider data.
8. On timeout, connection reset or process crash after dispatch_started, mark outcome_unknown and reconcile; do not issue a second charge.
9. Find the exact transaction by subscription, origin, time watermark and operation correlation.
10. Verify amount, currency, subscription and item fingerprint.
11. Map transaction to invoice and continue local reconciliation.
12. If zero/multiple candidates or mismatch remain, hold for operator resolution.

Paddle's subscription-charge API returns an updated subscription, not the transaction. The follow-up list is required by the provider contract. The defect to fix is not "having a list call"; it is selecting the newest transaction without proving correlation.

### 12.4 Correlation metadata

The pinned [Paddle Go SDK v4.2.0 source](https://github.com/PaddleHQ/paddle-go-sdk/blob/v4.2.0/subscriptions.go#L795-L816) exposes `CustomData` on `SubscriptionChargeCreateWithPrice`, but the current Flexprice `sync_service.go` does not populate it in the charge request. The controlled patch should send the opaque local operation ID there. Verify in Paddle sandbox that the exact subscription-charge endpoint returns the same value on the created transaction item/price in API reads and webhook payloads. This metadata is a correlation carrier only; Paddle does not support arbitrary client-supplied idempotency keys.

If the provider does not round-trip the metadata:

- do not assume the SDK field is sufficient;
- serialize charges per subscription;
- query with subscription + origin + created_at watermark;
- match exact amount/currency/item fingerprint;
- require exactly one candidate;
- hold ambiguous cases rather than bind the newest transaction.

### 12.5 Standalone wallet top-up

The existing Paddle invoice-sync path requires a subscription, while purchased-credit wallet top-ups create one-off invoices. Add a distinct no-subscription path:

1. Reuse the existing `PURCHASED_CREDIT_INVOICED` pay-first wallet top-up
   flow: pending wallet transaction, DRAFT one-off invoice carrying
   `wallet_transaction_id`, and `wallet_topup` checkout session.
2. Persist a Paddle top-up operation and immutable amount/currency/customer/
   invoice fingerprint; reuse existing wallet and checkout idempotency.
3. Add a Paddle-specific fulfillment branch for `wallet_topup`; the generic
   payment-link processor currently supports Stripe, Razorpay, Nomod and
   Chargebee, not Paddle.
4. Create the one-off Paddle transaction using the existing
   `PaddleClient.CreateTransaction` against the Flexprice customer/address.
5. Include Flexprice invoice ID, wallet transaction ID and operation ID in
   Paddle transaction `custom_data`.
6. Persist Paddle transaction ID and connection-aware mapping before exposing
   checkout details.
7. Durably admit the verified `transaction.completed` event, resolve the
   exact operation, and create/update the Flexprice payment with an explicit
   idempotency key derived from Paddle connection ID + transaction ID.
8. Reconcile the invoice. Reuse the existing
   `ReconcilePaymentStatus(SUCCEEDED)` hook, which completes the pending
   purchased-credit transaction and its bonus child via
   `CompletePurchasedCreditTransactionWithRetry`.
9. On replay, resume missing payment/invoice stages even when the payment row
   already exists. Do not implement a second wallet balance/credit mutation.
10. Keep failure, expiry, cancel, refund and chargeback handling on the
    existing checkout lifecycle and the explicitly selected owner policy.

The top-up invoice line has no Flexprice `PriceID`, so it cannot be mapped
through `EnsureBulkProductSynced`. Use Paddle's transaction-only non-catalog
product + price shape for the one-off wallet-credit item; do not create a
per-top-up permanent catalog product/price. Supply an explicit Paddle product
tax category from a qualified mapping/configuration.

Before `CreateTransaction`, call Paddle transaction preview and compare its
computed total to the Flexprice invoice `AmountDue`. Resolve tax ownership
(Flexprice vs Paddle) first; do not let Paddle add tax on top of an amount that
already includes Flexprice tax, and do not silently charge a different total.
Mismatch is a held/rejected operation. Sandbox evidence covers inclusive,
exclusive, zero-tax and multi-rate cases. See
[Critical Review §17.4.4](shared-billing-flexprice-critical-review.md#1744-top-up-line-item-and-tax-semantics-are-not-a-trivial-reuse).

Do not manufacture a recurring subscription merely to fit the existing
subscription-charge path. Do not add a parallel wallet completion path.

Before a webhook payment record is created, pass an explicit deterministic
idempotency key derived from the owning Paddle connection ID plus transaction ID into Flexprice
`CreatePayment`. The existing payment `idempotency_key` column is `varchar(50)`; use a deterministic bounded representation such as `pdl_` + unpadded base64url(SHA-256(`"paddle" + NUL + connection_id + NUL + transaction_id`)) (47 characters), or the existing utility if it guarantees identical scope and length. Pin the format in tests. The existing fallback key is based on invoice/amount/currency/
method/gateway and can collapse two distinct Paddle transactions for the same
invoice and amount. Use the existing tenant/environment/idempotency-key unique
constraint as the concurrency arbiter; do not rely on a read-before-create
gateway-payment lookup alone. Exact analysis and test cases are in
[Critical Review §17.4.2](shared-billing-flexprice-critical-review.md#1742-payment-webhook-idempotency-must-use-the-paddle-transaction-identity).

### 12.6 Webhook custody and payment repair

- Verify Paddle signature against unchanged raw request bytes.
- Persist event ID, account/environment, event type, raw body, signature verification result and received time before HTTP 200.
- Unique constraint on provider account/environment/event ID.
- Process asynchronously.
- Unknown events are stored as unsupported/held observations; they are not silently dropped.
- A supported event processing failure remains retryable and visible.
- Make customer mapping, subscription activation, payment record, succeeded transition, invoice reconciliation and wallet completion independently repairable.
- Add database-level uniqueness for Paddle transaction payment identity; a read-before-insert check is insufficient.
- Preserve manual review for ambiguous/unknown external mutations.

The webhook payment reducer must resume rather than short-circuit when a
Paddle transaction already has a Flexprice payment record. Current code returns
early on `PaymentExistsByGatewayPaymentID`, before invoice reconciliation. A
payment may have committed while the invoice reconciliation failed; replaying
the webhook then incorrectly reports success without repairing the invoice.
Likewise, a failed payment-status update plus failed cleanup can leave a partial
payment row.

Use the deterministic Paddle-transaction idempotency key and make each reducer
stage idempotent: verify the existing payment identity/amount/currency/invoice,
ensure its succeeded state, and always retry the invoice reconciliation until
confirmed. Tests must inject failures after payment create, status update,
cleanup and invoice reconciliation. See
[Critical Review §17.4.2](shared-billing-flexprice-critical-review.md#1742-payment-webhook-idempotency-must-use-the-paddle-transaction-identity).

### 12.7 Lifecycle events

Build an explicit Paddle event matrix covering:

- transaction completed;
- transaction past_due/failed or otherwise unpaid;
- subscription activated;
- subscription updated;
- subscription canceled/paused/resumed if enabled;
- adjustment/refund;
- dispute/chargeback;
- unsupported or future event.

For each event define: custody, reducer, affected Flexprice entities, idempotency key, replay policy, adverse/hold behavior, and reconciliation source.

## 13. Flexprice API integration module

### 13.1 API client

The shared module calls only documented Flexprice public APIs. It does not import Flexprice internal packages or access its database.

Required capabilities:

- customer mapping/create/read;
- product-scoped catalog read;
- plan/price/subscription read;
- entitlement/admission read;
- wallet/credit read for UI and admin;
- checkout/top-up creation through Flexprice-owned workflow;
- usage event ingestion (single and bulk);
- invoice and payment status read;
- reservation/hold operations are owned by GetTok Commerce if OWNER-BILL-01 selects an atomic reservation design; a Flexprice reservation API is excluded unless separately proven to reserve Commerce-owned funds without creating a second ledger.

Every method has:

- context/deadline;
- explicit tenant/environment/account scope;
- typed response/error;
- idempotency identity for mutations where supported;
- bounded retry policy;
- no retry of unknown external mutations without reconciliation;
- structured diagnostics without secrets/PII.

### 13.2 Anti-corruption layer

Flexprice DTOs terminate in `flexprice/`. Contract types contain only the fields required by consuming products. Unknown enum values are preserved as unknown/unsupported, not coerced into success. API schema changes are qualified against a pinned Flexprice version.

### 13.3 Versioning

- Pin Flexprice source/image digest and API compatibility profile.
- Pin the shared Go module version in GetTok.
- Module releases are independent of GetTok releases.
- Breaking contract changes use semantic versioning and a migration guide.
- Add compatibility tests for the exact Flexprice API profile.
- Do not compile Flexprice source into the integration module.

## 14. Customer-facing APIs and UI

### 14.1 Backend proxy

Browsers do not call privileged Flexprice APIs directly. Product backend exposes a narrow API:

- list available product plans;
- create checkout for an authorized offer;
- read current subscription and entitlements;
- read purchased balance/credit grants;
- read invoice/payment history allowed to the current billing account;
- request cancellation/plan management only where the selected profile supports it.

Backend derives principal, product tenant, billing account and allowed offer. It never accepts arbitrary Flexprice customer ID, Paddle transaction ID, price ID or wallet ID from the browser as authorization.

### 14.2 Admin UI

Flexprice's admin UI remains the operator billing console. Product-specific admin UI can link to or project the required subset. Do not embed the entire Flexprice frontend into GetTok or couple the Agent Teams Frontend to Flexprice internal components.

### 14.3 Optional GetTok plugin

If the GetTok plugin is used:

- read-only billing page and admin diagnostics only;
- no wallet credit/debit permissions;
- no subscription grant permissions;
- no Paddle secrets;
- no direct DB access;
- calls product backend endpoints for authorization and read projections;
- never used in the AI gateway hot path.

A plugin is optional; the shared integration module and host seam are not.

## 15. Legacy GetTok billing migration — no dual wallet

### 15.1 Inventory before code changes

Classify every GetTok billing path:

- commercial balance read/write;
- subscription read/write;
- plan/catalog administration;
- redeem codes and promotional grants;
- payment checkout/webhooks/refunds;
- API-key technical limits and monetary usage windows;
- provider cost and provider quota;
- request completion settlement;
- task reserve/capture/release;
- balance cache and notifications;
- usage history and admin/customer UI.

Record exact callsites and SQL tables. Do not delete by package name or broad search-and-replace.

### 15.2 What stays

- API-key authentication, RPM, concurrency and safety caps.
- Raw usage and provider-cost facts.
- Provider quota/circuit-breaker logic.
- Request/task identity, idempotency and execution lifecycle.
- Usage logs and technical analytics.
- Local technical key quota ceilings only if they remain an explicit stricter product/key safety limit, not a spendable wallet or subscription allowance.
- Task execution reservation only if proven not to reserve customer commercial money.

### 15.3 What is disabled or replaced for Flexprice-backed accounts

- legacy TokenRouter user balance as spendable customer credits for the migrated scope.
- legacy TokenRouter subscriptions as commercial plan authority for the migrated scope.
- legacy TokenRouter subscription funding allocation for the migrated scope.
- legacy TokenRouter wallet debit/credit for customer AI usage.
- legacy TokenRouter purchase/top-up and subscription checkout for the same billing account.
- legacy TokenRouter payment webhook fulfillment that grants the same commercial credits.
- GetTok Commerce commercial balances, subscriptions, entitlement lifecycle, and ledger remain canonical and are not disabled.
- Plugin wallet/subscription write capabilities for the migrated commercial scope.

No fallback to a legacy TokenRouter wallet when GetTok Commerce is unavailable. A fallback creates two authorities and can spend a stale/duplicate balance. Flexprice outage alone must not change the Commerce decision.

### 15.4 Migration sequence

Before any per-account transition, stop new legacy TokenRouter commercial writes only for the explicitly selected scope; do not disable GetTok Commerce. Then:

1. inventory existing TokenRouter test/demo and any real commercial records;
2. define account, Merchant, Application, product and payer mappings in GetTok Commerce;
3. reconcile and migrate eligible existing commercial state into GetTok Commerce with immutable source references;
4. provision Flexprice provider projections only where needed for delegated Paddle/invoice operations; never import canonical balances or subscriptions into Flexprice;
5. switch product backend to Flexprice-backed mode;
6. disable old commercial writers;
7. verify all gateway/task paths use the new admission/usage path;
8. delete or deprecate only the superseded commercial code after parity and E2E;
9. retain provider cost, technical quotas and execution settlement.

If any real users or money exist by cutover time, use a formal migration with frozen writes, final balance snapshot, reconciliation and explicit customer communication. Do not dual-write indefinitely.

### 15.5 Exact legacy read/write behavior at cutover

For a GetTok-Commerce-managed scope:

- plan list, subscription status, included allowance and spendable balance
  views read from GetTok Commerce through the product backend;
- legacy TokenRouter plan/subscription rows may remain temporarily as migration
  evidence but are not authoritative and are not used for admission;
- legacy TokenRouter `users.balance` is not shown as spendable customer credit;
- legacy local commercial mutations and payment fulfillment are disabled only
  for the explicitly migrated scope;
- `APIKeyBillingModeAuto`, `subscription` and `balance` do not select legacy
  local funding sources; they are deprecated/hidden for that scope;
- API-key expiry, RPM, concurrency and explicitly retained technical per-key
  ceilings remain local;
- provider quota and provider-cost reporting remain local;
- no code path may fall back to a legacy local balance/subscription if GetTok
  Commerce is unavailable or a customer mapping is missing;
- Flexprice outage does not replace or deny the GetTok Commerce decision.

The rollout mode is selected at the product deployment/tenant boundary, not
independently per request from an untrusted header. Shadow mode and production
mode are explicit deployment states with audit evidence. Do not leave a
per-customer mixed authority mode unless a separate migration design proves
that one account cannot be charged by both systems.

## 16. Failure and consistency policies

### 16.1 Flexprice unavailable

- Paddle-dependent checkout/collection and provider invoice operations may be delayed with a clear retryable status.
- GetTok Commerce subscription, entitlement and credit records remain canonical and readable; their lifecycle is not delegated to Flexprice.
- Usage outbox continues storing completed execution events.
- New paid admission follows GetTok Commerce evidence freshness and OWNER-BILL-05/01.
- No silent legacy TokenRouter wallet fallback and no Flexprice-owned admission authority.
- Existing admitted executions complete according to their lease/reservation semantics.

### 16.2 Usage ingestion unavailable

- Keep events pending in GetTok outbox.
- Retry same event ID and timestamp.
- Apply bounded backoff and per-tenant delivery fairness.
- Alert on oldest event age and outbox growth.
- Never drop accepted execution usage silently.
- If the backlog exceeds the approved exposure window, stop new paid admission according to owner policy.

### 16.3 Paddle unavailable

- Paddle checkout/collection may be unavailable; existing subscription and entitlement state follows GetTok Commerce's accepted grace/expiry policy.
- Failed/unknown charges remain in reconciliation.
- Never create a second charge merely because a webhook or response was delayed.
- Subscription status changes from Paddle are reconciled before altering product access.

### 16.4 Partial local settlement

GetTok's technical usage/outbox transaction is atomic locally. Flexprice ingestion is asynchronous and separate. A Flexprice 202 is not the final invoice result. Reconciliation compares stable event IDs and source dimensions. Do not create a cross-database transaction.

### 16.5 Clock and period boundaries

Use provider/original execution timestamps, UTC instants and Flexprice billing anchors. Do not substitute retry time for usage time. Define late-event grace and invoice-finalization correction behavior. Ensure GetTok and Flexprice do not independently compute a different billing period.

## 17. Deployment, configuration and observability

### 17.1 Configuration

Product backend configuration includes:

- Flexprice base URL;
- tenant/environment identifiers;
- API credential secret reference;
- product ID and meter mapping;
- billing-account mapping policy;
- request deadlines and retry budgets;
- outbox batch/worker limits;
- admission freshness limits;
- selected reservation mode;
- explicit failure policy.

Secrets are supplied through the deployment secret manager, not checked into config files or stored in plugin KV.

### 17.2 Health and readiness

Separate:

- liveness of GetTok;
- readiness of Flexprice connection;
- Paddle connection/credential status;
- usage outbox worker health;
- outbox backlog;
- admission cache/lease freshness;
- webhook inbox/reconciliation health;
- Temporal/Kafka/ClickHouse/PostgreSQL health.

A Flexprice outage should not make unrelated GetTok health checks fail, but paid admission readiness may be degraded.

### 17.3 Metrics

Minimum metrics:

- admission latency p50/p95/p99;
- Flexprice API request latency/error rate;
- admission allow/deny/stale counts by reason;
- reservations outstanding/expired/unknown (if selected);
- usage events produced/accepted/retried/held;
- `dispatch_started` count and oldest age (separate from pending/retry backlog); alert and reconcile stale post-dispatch rows rather than automatically replaying them;
- oldest outbox age;
- Flexprice accepted-to-aggregated lag;
- invoice reconciliation drift;
- Paddle webhook inbox age and failure count;
- duplicate payment/event prevention counts;
- provider cost vs customer-rated usage reconciliation;
- customer/product mapping failures.

Avoid labels containing user IDs, API keys, email, prompt data or other high-cardinality/PII values. Use trace IDs and protected structured logs.

### 17.4 Backup and restore

Flexprice's stateful components are backed up and restored as a coordinated system. GetTok outbox must be retained and replayable after either system restore. A restored older Flexprice snapshot must not cause GetTok to re-create payments or credits; reconcile by stable event/payment identities.

## 18. Test and qualification plan

### 18.1 Flexprice Paddle unit/contract tests

- operation record unique per invoice;
- duplicate workflow start;
- concurrent charges on one subscription;
- correlation via custom_data round-trip;
- created_at watermark and candidate matching;
- unknown mutation outcome;
- mapping persistence failure;
- standalone top-up invoice;
- exact Paddle transaction-to-invoice mapping scoped to the correct connection;
- two Paddle connections in one tenant/environment do not collide on payment idempotency;
- distinct Paddle transactions for the same invoice/amount create distinct payment facts;
- webhook duplicate and out-of-order;
- activation/customer mapping errors;
- payment creation/status/invoice reconciliation fault injection;
- refund and chargeback mapping.

### 18.2 Flexprice sandbox E2E

1. Create a new customer and plan.
2. Purchase a monthly subscription.
3. Verify checkout is only prepared before payment.
4. Complete Paddle sandbox payment.
5. Verify one provider payment observation and exactly one canonical GetTok Commerce subscription/entitlement transition.
6. Renew subscription and verify one invoice/payment.
7. Cancel at period end and verify effective time.
8. Buy a one-time credit top-up without any subscription.
9. Preview the one-off transaction and prove Paddle total equals Flexprice AmountDue under the selected tax authority and product tax category.
10. Complete payment, reconcile the provider observation, and verify exactly one GetTok Commerce credit-ledger transition.
11. Send duplicate webhook and verify no duplicate effect.
12. Replay after payment creation but before invoice reconciliation; verify the reducer resumes the missing stage.
13. Simulate timeout after Paddle accepted a charge; verify reconciliation finds the original charge.
14. Run two invoice charges concurrently and verify exact transaction mapping.
15. Refund/adjust and verify approved credit policy.
16. Restart Temporal worker and webhook processor at failure boundaries.

### 18.3 GetTok contract tests

- Flexprice adapter implements admission contract.
- no arbitrary external customer ID accepted from request;
- account/product isolation;
- expired/stale entitlement;
- Flexprice timeout and 5xx;
- same request ID replay;
- post-wait admission recheck;
- API-key RPM/concurrency still enforced;
- technical key cap remains distinct from commercial allowance;
- no legacy wallet fallback.

### 18.4 GetTok usage E2E

- complete OpenAI-compatible request;
- Anthropic Messages request;
- Gemini request;
- streaming completion;
- provider retry/fallback (one billable event according to policy);
- provider error before billable usage;
- partial usage/unknown provider outcome;
- image/audio/video/search path if included in the launch meter;
- duplicate completion callback;
- crash after local completion commit before outbox send;
- Flexprice accepts event at the publisher boundary but the HTTP response is lost; replay uses the exact same event ID and immutable body;
- the first consumer attempt fails before meter_usage insert, then replay succeeds;
- the consumer inserts meter_usage but a downstream acknowledgement/side effect is lost; replay still produces one logical meter contribution;
- reuse of the same EventID with a changed timestamp or payload is rejected by the GetTok outbox fingerprint before a provider request; retries preserve the original timestamp because the provider's ClickHouse deduplication key includes event timestamp and ID;
- Redis dedup lock acquisition failure/fail-open behavior is exercised separately from ClickHouse ReplacingMergeTree deduplication;
- replay within the configured deduplication TTL and after TTL expiry only where the provider explicitly supports that retry horizon; otherwise the expired-horizon case is held/reconciled, never assumed safe;
- verify one logical raw event and one logical meter_usage contribution using provider read APIs and final/deduplicated aggregation; a 202 response or echoed event_id is not proof of downstream processing, rating, invoice finality, or settlement;
- distinct event IDs with otherwise identical dimensions remain distinct contributions;
- Flexprice aggregation delayed;
- correction event and invoice reconciliation.

### 18.5 Task E2E

- batch image reserve/capture/release;
- creative task reserve/capture/release;
- task cancellation;
- worker restart;
- task cost exceeds estimate;
- customer commercial budget exhausted while task is running;
- reservation unknown outcome;
- no legacy TokenRouter commercial wallet is debited for a GetTok-Commerce-managed account; exactly one GetTok Commerce ledger transition records the commercial debit.

### 18.6 Load and fault tests

Measure with reproducible hardware and workload:

- 1, 100, 1,000 concurrent requests per billing account;
- many independent accounts;
- high-cost and low-cost model mixes;
- cache hit/miss and cold start;
- Flexprice latency and outage;
- outbox backlog/recovery;
- multi-instance GetTok admission;
- simultaneous task and API usage;
- reservation contention if selected.

Do not claim "exactly once" across services or unconditional at-least-once delivery to a non-idempotent provider. The local outbox durably records completed usage and retries only confirmed transient rejections (or ambiguous outcomes after explicit provider qualification). Immediately before provider I/O it commits `dispatch_started`; an expired pre-dispatch lease may be reclaimed, but an expired `dispatch_started` row is never automatically replayed because the provider may have accepted the event before a worker crash or lost acknowledgement. Such rows require reconciliation/hold. This trades automatic liveness after an ambiguous crash for protection against duplicate commercial effects.

## 19. Delivery stages and gates

### Stage 0 — freeze scope and inventory

Deliver:

- current GetTok billing path inventory;
- Flexprice pinned source/build record;
- product/account mapping model;
- selected launch meters;
- exact Paddle event matrix;
- updated implementation ADR/proposal.

Gate: no unresolved ownership collision; no scope creep into UI redesign or unrelated provider changes.

### Stage 1 — Flexprice Paddle operation safety

Deliver:

- durable operation state;
- safe transaction correlation;
- per-subscription unresolved-operation fence;
- no automatic retry after unknown mutation;
- focused tests in the Agent Teams controlled Flexprice compatibility build;
- pinned patch and source-diff evidence.

Gate: concurrent invoice and unknown-outcome tests pass against the exact patched image; no upstream PR is required or planned.

### Stage 2 — standalone top-up

Deliver:

- one-off invoice → Paddle CreateTransaction;
- payment mapping;
- wallet completion;
- replay/recovery tests.

Gate: top-up works without a subscription and credits exactly once.

### Stage 3 — webhook custody and repair

Deliver:

- durable webhook inbox in the controlled Flexprice build;
- uniform retry/held semantics;
- payment/invoice/wallet repair;
- lifecycle event matrix;
- reproducible patched-image build and source-diff qualification.

Gate: fault injection and sandbox duplicate/out-of-order event tests pass against the exact patched image.

### Stage 4 — shared integration Go module

Deliver:

- provider-neutral contracts;
- Flexprice public API client/ACL;
- customer/product mapping helpers;
- typed errors and retry policy;
- contract fakes and packed Go module tests.

Gate: no Flexprice internal imports, no Paddle SDK dependency in GetTok module, versioned module release.

### Stage 5 — GetTok host seam

Deliver:

- narrow commercial admission port;
- shared module adapter wiring;
- durable usage outbox in GetTok local transaction;
- no commercial local wallet debit for migrated scope;
- technical key/provider limits preserved;
- task funding classification and integration.

Gate: all API and task paths use GetTok Commerce as the single canonical commercial authority for managed accounts; no plugin-based hot-path interception.

### Stage 6 — product UI/API and multi-product

Deliver:

- authorized product backend billing endpoints;
- plan/checkout/balance/subscription views;
- product-specific meters/entitlements;
- multi-product and shared-wallet isolation tests.

Gate: two products and two independent billing accounts cannot cross-spend.

### Stage 7 — shadow and cutover

Deliver:

- shadow event ingestion and pricing comparison;
- exact balances/entitlements reconciliation;
- feature flags/config migration;
- legacy commercial writer disabled;
- runbook and rollback strategy.

Gate: owner decisions OWNER-BILL-01..08 resolved; provider-only Flexprice compatibility, final sandbox and load qualification passed.

### Stage 8 — production readiness

Deliver:

- pinned images and module versions;
- backup/restore drill;
- monitoring/alerts;
- incident runbooks;
- operator reconciliation tools;
- security review and deployment approval.

Gate: no unknown financial operations, unresolved duplicate payment, missing usage outbox or dual wallet.

## 20. LOC and engineering estimate

These are handwritten project-specific code estimates, not Flexprice source size. Tests are listed separately. Estimates are ranges and overlap where existing code can be reused.

|Workstream|Production LOC|Test LOC|Complexity /10|
|---|---:|---:|---:|
|Flexprice charge operation/correlation/fencing|350–700|500–900|7|
|Flexprice standalone top-up and wallet repair|200–400|300–600|6|
|Flexprice webhook inbox/lifecycle recovery|250–500|400–800|7|
|Shared Go integration module and ACL|500–900|400–700|6|
|GetTok admission host seam and wiring|250–500|350–600|7|
|GetTok usage outbox + delivery worker|350–650|500–800|7|
|GetTok legacy commercial path isolation|250–600|400–700|8|
|Task funding integration (depends on OWNER-BILL-01)|250–700|350–900|7–9|
|Product backend billing APIs/UI integration|300–650|250–450|5|
|Deployment/config/observability/runbooks|200–400|150–250|5|

Preferred initial path excluding the unresolved reservation alternative: approximately **2,650–5,300 production LOC** and **3,250–5,550 test LOC** across Flexprice, the shared integration module and GetTok host changes. Add task reservation work according to the owner-selected policy. A full new billing microservice, full divergent Flexprice fork, or second Go Paddle adapter is not included. The narrowly scoped Agent Teams build-time compatibility patch set is the approved local delivery mechanism; it changes only the existing Flexprice Paddle/billing paths and is pinned to an immutable upstream base.

The estimate is not a promise. Stage 0 source inventory may reduce or increase it. Avoid summing optional R1/R2/R3/R4 alternatives as if all were required.

## 21. Explicit scope boundaries

### In scope

- hardening the existing Flexprice Paddle adapter only for a specifically delegated Paddle connection; GetTok Commerce remains the commercial authority;
- one-off wallet top-up;
- subscription charge correlation and safe retry/reconciliation;
- durable Paddle webhook processing;
- product-neutral shared Go integration module;
- narrow GetTok admission and usage-outbox integration;
- product/customer isolation;
- explicit per-account migration from legacy TokenRouter commercial state into GetTok Commerce, with reconciliation and rollback; no migration to Flexprice as canonical authority;
- required UI/API, E2E, load and operations work.

### Out of scope

- replacing Paddle;
- new Go Paddle client or standalone payment service;
- inserting Payments SDK into Flexprice;
- complete Flexprice fork;
- new financial ledger unless OWNER-BILL-01 explicitly selects it;
- redesigning GetTok provider routing or AI protocol handling;
- replacing GetTok provider-cost accounting;
- rebuilding GetTok plugin host;
- making plugin process code part of request hot path;
- sharing GetTok/Flexprice database;
- adding multiple billing engines;
- implementing every advanced commercial feature before launch;
- speculative abstraction for providers not selected.

## 22. Risks and mitigations

|Risk|Mitigation|
|---|---|
|Duplicate Paddle charge after unknown response|Durable operation state, no automatic resend, provider reconciliation|
|Wrong invoice-to-transaction mapping|Operation correlation + subscription serialization + exact fingerprint|
|Top-up requires artificial subscription|Separate CreateTransaction path|
|Webhook ACK before durable processing|Durable inbox before 2xx|
|Double wallet in GetTok/Flexprice|GetTok Commerce is canonical; Flexprice is a provider projection; legacy TokenRouter writers are disabled per migrated scope|
|Plugin cannot intercept gateway request|Narrow host admission port; plugin only optional UI|
|Flexprice usage aggregation is asynchronous|Stable event ID, outbox, lag metrics and admission policy|
|Product cross-spend|Explicit billing-account mapping and product meter dimensions|
|GetTok upstream drift|Separate versioned Go module; tiny host seam; pinned releases|
|Flexprice upstream is not a delivery target|Maintain a narrow, pinned Agent Teams build-time compatibility patch set; no upstream PRs|
|Refund after credits spent|Owner-approved reversal/hold policy and manual review|
|Reservation introduces overengineering|Keep R1/R4 alternatives until measured need and owner decision|

## 23. Fifteen design-review passes

The plan was iterated through fifteen distinct critical review passes. These are documented architecture-review passes, not claims of fifteen independent external agents or fifteen completed implementation test runs.

|Pass|Review perspective|Challenge applied|Resulting correction|
|---|---|---|---|
|1|System ownership|Could Flexprice and GetTok both debit the same customer?|GetTok Commerce is sole commercial owner; Flexprice has no spendable balance authority; legacy TokenRouter writers are disabled per migrated scope|
|2|Upstream isolation|Would each GetTok update require copying Flexprice code?|Separate Go module; Flexprice changes upstream; tiny GetTok host seam|
|3|Plugin feasibility|Can current plugin system intercept each AI request?|No; plugin limited to optional UI/admin; gateway admission remains host seam|
|4|Paddle mutation safety|Can Temporal retry repeat an accepted charge?|Durable pre-mutation operation and outcome_unknown state|
|5|Transaction correlation|Does latest subscription transaction identify the invoice?|No; operation correlation, watermark, fingerprint and serialization|
|6|One-time purchases|Does subscription-charge sync cover wallet top-up?|Separate no-subscription CreateTransaction workflow|
|7|Webhook delivery|Can a 200 be returned after an event was only logged?|Durable inbox before ACK; retryable/held event states|
|8|Usage reliability|Can Flexprice usage be lost when GetTok crashes?|Atomic local usage + outbox; durable dispatch marker, stable event ID, bounded retries for confirmed rejection, and reconciliation for post-dispatch unknown outcomes|
|9|Pricing boundary|Can both services price the same event?|One customer-price owner; provider cost separate|
|10|Request latency|Is a synchronous Flexprice call on every request always acceptable?|Admission port with measured latency, freshness policy and optional reservation/lease design|
|11|Parallel spend|Does a cached balance guarantee no overrun?|Explicit R1–R4 owner decision; cache/lock not misrepresented as reservation|
|12|Async tasks|Can task reserve/capture keep debiting a legacy TokenRouter wallet?|Audit every Reserve/Capture/Release caller; Commerce-managed customer funds use the same GetTok Commerce reservation/settlement authority|
|13|Multi-product|Can one product consume another's included quota?|Product dimensions, explicit payer mapping, separate product grants|
|14|Operations and recovery|Can restore/replay duplicate payments or credits?|Stable IDs, coordinated backup/restore, reconciliation and no cross-DB transaction|
|15|Scope and maintainability|Does the plan create unnecessary services, ledgers or packages?|No standalone payment service, no full fork, no second ledger by default; create module only with first useful slice|

### Final review outcome

The selected architecture is smaller and safer than a separate payment microservice:

- GetTok Commerce remains the canonical commercial authority; Flexprice is a replaceable provider candidate.
- Flexprice's existing Go adapter may remain the sole Paddle mutation adapter for one delegated connection after qualification; this does not transfer commercial ownership.
- The shared Go module contains only product-neutral contracts and the public API ACL.
- GetTok receives only the host seam needed for admission and durable usage delivery.
- The plugin is optional and cannot write commercial money.
- All financial effects are idempotent/reconcilable and each database has its own transaction boundary.

No unresolved item in this review is silently promoted to a product decision. OWNER-BILL-01..08 remain visible gates.

## 24. Acceptance criteria for the implementation plan

This plan is ready to become an implementation task breakdown when:

- Flexprice source/build artifact is pinned;
- current GetTok source snapshot and all billing/task callers are inventoried;
- the nested, separately versioned Go module contract and release ownership are approved;
- the host-side admission and usage-outbox contracts are accepted;
- Paddle sandbox proves provider-only transaction correlation and payment reconciliation without Flexprice-owned wallet, subscription or credit mutation; if that capability cannot be proven, Flexprice is deferred for this flow;
- webhook and charge recovery test cases are written;
- remaining owner decisions OWNER-BILL-01 and OWNER-BILL-03..08 are assigned to explicit review checkpoints; provider qualification QUAL-BILL-01 is an engineering gate;
- the implementation remains within the boundaries in section 21.

This document does not itself authorize production deployment or a financial cutover.

## 25. Fresh implementation review plan — ten mandatory rounds

The fifteen design-review passes in section 23 are historical architecture
critique, not implementation proof. The following ten rounds are the fresh
closure sequence for the current GetTok module and any bounded host-integration
slice. Each round records its finding, changed-file scope, test evidence,
remaining risk, and reviewer disposition in the owning PR. A round is not
complete merely because its checklist was read.

|Round|Review lens|Required inspection and falsifying case|Minimum evidence to pass|
|---:|---|---|---|
|1|Scope, authority and source-of-truth|Trace each commercial fact to one owner. Reject any Flexprice, Platform, TokenRouter, Orchestrator dual writer; verify ADR-0011 remains accepted and no conflicting ownership claims.|Ownership matrix; no production authority switch; exact current baseline and proposed target called out.|
|2|Contract and module boundaries|Inspect exported Go API, dependency graph, provider DTO leakage, host-owned DB lifecycle, migration ownership, and import direction.|Nested module builds independently; host owns DB/migration/scheduler; provider DTOs terminate in adapter.|
|3|Event identity and immutable payload|Vary each account/product/request/event/resource dimension independently; reject empty, padded and NUL-containing identifiers; replay the same tuple; test schema-version changes and same ID with changed payload.|Deterministic length-prefixed, schema-version-bound ID; event ID fits VARCHAR(128); fingerprint rejects changed payload; tests prove each dimension changes identity and invalid identifiers are rejected.|
|4|Atomic host persistence and replay|Trace the exact GetTok completion/financial transaction and every success, retry, cancellation, task and replay path. Inject failure before/after commit.|Usage fact/outbox is atomic with the correct source transaction; no second transaction pretending atomicity; duplicate completion is idempotent.|
|5|PostgreSQL claim, lease and concurrency|Run two or more workers against real PostgreSQL; expire pre-dispatch and post-dispatch leases separately; race stale acknowledgements; test batch limits and malformed payloads.|FOR UPDATE SKIP LOCKED claims are disjoint; fencing rejects stale worker updates; expired pre-dispatch leases recover, but expired `dispatch_started` leases are never automatically reclaimed; real PostgreSQL integration proves both cases.|
|6|Provider HTTP and credential safety|Test all supported endpoints, status classes, malformed/oversized responses, timeout, context cancellation, redirect, credentials and API version assumptions.|One HTTP attempt per call; no secret forwarding; correct unknown-outcome classification; contract fixtures match pinned provider API.|
|7|Delivery retry, ambiguity and reconciliation|Simulate provider acceptance followed by lost response, crash after durable dispatch marker, failed delivered-state update, duplicate delivery, wrong event acknowledgement, permanent 4xx, 429/5xx and retry exhaustion.|Stable event ID/body on retry; confirmed transient rejection may retry; post-dispatch unknown outcomes are durably held from automatic reclaim unless provider dedup and its failure semantics are qualified; `MaxDeliveryAge` is only a local bound, not provider idempotency; held/dispatch-started states are observable and reconcilable.|
|8|Tenant, product and money isolation|Test wrong customer mapping, same email/different tenant, product A/B meters, payer authorization, separate provider cost and customer price.|All customer/provider IDs are server-resolved; no client-controlled billing identity; cross-product consumption is rejected; cost is never treated as price.|
|9|Host compatibility and operational lifecycle|Exercise current API request, streaming, task Reserve/Capture/Release, legacy billing modes, standalone profile, deploy/restore and feature disablement.|No change to unrelated request routing or technical quotas; legacy independent modes pass; shadow integration can be disabled without losing local execution or evidence.|
|10|Full E2E, review and protected delivery|Run exact-head unit, lint, real PostgreSQL integration, host E2E, provider sandbox, security, fork-boundary, architecture/docs checks; inspect review threads and main after merge.|All required checks PASS on exact HEAD; independent approval and branch protection honored; merge only after all gates; main SHA and post-merge checks verified.|

### Review cadence and correction rule

- Perform at least one adversarial critique before changing code in each round.
- After a correction, rerun the focused failing test and nearest regression suite.
- Do not repeatedly rerun whole CI while code is unchanged. Continue independent
  source review and tests while hosted jobs run.
- A queued runner or running workflow is not a defect or blocker. Read its
  result when complete; do not bypass required checks.
- Keep changes in the smallest existing PR per repository. A second repository
  gets its own PR; do not invent a new service/package to make the workflow
  convenient.
- Do not assign reviewers automatically. Obtain independent approval through
  the ordinary review process; no self-approval exception is assumed here.
- Keep estimates scoped to the current slice. Research recommendations do not
  become implementation without the owning decision.

### Bounded effort estimates

|Work slice|Estimated handwritten LOC|Complexity /10|Reliability target /10|Confidence /10|
|---|---:|---:|---:|---:|
|Current module correctness hardening (IDs, envelope, HTTP/outbox edge tests)|40–120|4|9|8|
|Host completion transaction + server-side mapping + shadow outbox wiring|250–650|7|9|7|
|Dispatcher lifecycle/operations (only if existing host scheduler cannot own it)|80–180|5|8|7|
|Provider qualification fixtures and disposable sandbox E2E|150–350|7|9|6|
|Cross-product evidence consumer qualification (no Platform package materialization)|180–400|7|9|6|
|Full production migration/cutover|Not estimated until source inventory and owner gates pass|9|10|4|

These are planning estimates, not measured LOC or achieved reliability. The
current PR #12 must not absorb production migration or an unqualified Platform
consumer. Its next smallest useful slice is host-owned shadow usage delivery,
after tracing the exact completion transaction and proving no customer debit
or admission behavior changes.

### Open decisions cross-reference

The three prioritized technical questions, alternatives, scores and LOC ranges
are maintained once in section 2.3. Remaining product-owner decisions on payer
scope, product packaging, refunds, tax, outage exposure, and legacy migration
remain open and must be resolved before the corresponding production gates.

### Execution evidence snapshot — 2026-12-05

This status is tied to the exact repository heads and is not a claim that the complete delivery stages are finished.

|Round|Current disposition|Evidence / remaining condition|
|---:|---|---|
|1 — Scope and authority|PASS for the proposed target boundary|ADR-0011 is the accepted target decision in this branch; the plan keeps GetTok Commerce as sole commercial writer and Flexprice as replaceable provider. No production authority switch has occurred.|
|2 — Contract and module boundaries|PASS for the isolated library slice|GetTok PR #12 contains the nested Go module, provider-neutral contracts and public Flexprice client. No Paddle SDK or TokenRouter internal dependency is introduced into the module.|
|3 — Event identity and immutable payload|PASS for the isolated library slice|Length-prefixed schema-versioned stable IDs, canonical identifier validation, immutable payload fingerprint and conflicting-ID rejection are covered by tests.|
|4 — Atomic host persistence and replay|NOT QUALIFIED|The current completion Store has no general per-completion transaction callback; SettlementStore owns its transaction and analysis persistence follows settlement. Its existing ProviderQuotaOutbox callback is only invoked for eligible provider quota threshold crossings and is not a general usage event seam. No server-resolved Commerce billing-account mapping is present. A second transaction, poller or repurposed provider-threshold callback is not atomic. See [owner prerequisite #558](https://github.com/agent-teams-ai/.github/issues/558).|
|5 — PostgreSQL claim, lease and concurrency|PASS for the isolated outbox adapter at exact head 576633e|Fresh real PostgreSQL integration on GetTok head `576633ebb0069e33622ffc37af05b26a0fae0397` ran `TestPostgresOutboxInsertClaimRetryAndLeaseFencing` and passed. It proves rollback, duplicate/conflicting insert, `SKIP LOCKED`, pre-dispatch lease reclaim, stale fencing and post-dispatch no-reclaim.|
|6 — Provider HTTP and credential safety|PASS in controlled HTTP tests; provider sandbox NOT QUALIFIED|Tests cover API paths, response bounds, redirect refusal, credential handling, 202 event identity, timeout/5xx ambiguity and no internal HTTP retries. Exact provider deployment and sandbox behavior are not proven.|
|7 — Delivery retry, ambiguity and reconciliation|PASS for local dispatcher config/state machine; provider dedup NOT QUALIFIED|A review found deterministic exponential backoff synchronized equal-attempt events despite the plan's jitter requirement. The dispatcher now applies bounded equal jitter derived from immutable Event ID + attempt, stable across workers/restarts; tests assert range, repeat stability and different-event spread. `AllowAmbiguousRetry` additionally requires a positive host-supplied `ProviderDeduplicationTTL` and enforces `0 < MaxDeliveryAge < ProviderDeduplicationTTL` before claiming rows; tests cover missing horizon, missing TTL, equality, overrun and no claim on invalid configuration. Go lint/unit and exact-head real PostgreSQL integration pass on `40f81e6`. Flexprice's exact Redis configuration and failure semantics still require a controlled deployment and sandbox qualification.|
|8 — Tenant, product and money isolation|PASS for module-level scope tests; host mapping NOT QUALIFIED|Tests prove distinct account/product event dimensions do not cross. The server-side Merchant/Application and billing-account mapping is not implemented in the host.|
|9 — Host compatibility and operational lifecycle|NOT QUALIFIED|No completion hook or Commerce admission port is available. Legacy request, streaming, task Reserve/Capture/Release and shadow lifecycle have not been exercised through the new module.|
|10 — Full E2E, review and protected delivery|IN PROGRESS|GetTok PR #12 exact head `fad1bc4b159c4512f70bc8fa8bcb39857093135a`: Go tests, Build, Plugin SDK, Scripts and Installer pass; Go lint, Frontend, real PostgreSQL integration and Shared Identity E2E remain in progress; Security and fork-boundary pass. Platform PR #76 prior exact head `17c5410bf34bd96d7394b6e4eae73f0affc11188` passed Architecture Node 24/26, Node 26 and Documentation Protocol; latest webhook audit adds a new doc head and needs fresh checks. Independent review and protected merge remain outstanding. Platform PR #70 depends on #76 and remains behind current main. No post-merge main qualification exists.|

The current GitHub delivery state is:

- [GetTok PR #12](https://github.com/get-tok/get-tok/pull/12): exact head `40f81e685a1bac5c61b4cff3c7a5612f2a20ea08` is fully green: Go tests, Go lint, Build, Plugin SDK, Scripts, Installer, Frontend, real PostgreSQL integration, Shared Identity E2E, Security Scan and fork-boundary all PASS. The PostgreSQL log explicitly ran `TestPostgresOutboxInsertClaimRetryAndLeaseFencing` and reported PASS. The head includes enforced `ProviderDeduplicationTTL` validation and tests proving invalid configuration claims no outbox rows. The PR remains unmerged with author COMMENT reviews only; independent approval is outstanding. No host completion wiring, Commerce mapping, Flexprice Paddle sandbox or production billing is claimed.
- [Platform PR #76](https://github.com/agent-teams-ai/agent-teams-platform/pull/76): exact current head `f32d883ec2297e6a2cde2a459a744cb633208c92` has Architecture Node 24.21.0 and 26.11.1, Node 26 Compatibility, and all Documentation Protocol checks PASS. The latest source audit includes Paddle one-off checkout absence, webhook partial-failure recovery, concurrent duplicate-payment race, and the missing GetTok host completion seam. The `main-maintainer` team review request remains outstanding; all recorded reviews are author COMMENT only and no independent APPROVED is present.
- [Platform PR #70](https://github.com/agent-teams-ai/agent-teams-platform/pull/70): dependent boundary-document update. It must not merge before #76 promotes ADR-0011; its branch also needs current-main reconciliation and fresh qualification afterwards.
- [Controlled Flexprice workspace #557](https://github.com/agent-teams-ai/.github/issues/557): the dedicated repository does not yet exist. No upstream source or patch is being placed in GetTok, Platform or the unrelated provider-session workspace.
- [GetTok host seam and mapping prerequisite #558](https://github.com/agent-teams-ai/.github/issues/558): the authoritative Commerce mapping source and transaction-bound host seam are not yet identified or implemented.

The isolated module is not a completed customer billing integration. No live customer debit, admission switch, provider production cutover or shadow delivery is enabled. Continue independent source review and hosted checks; do not call queued/running checks PASS, and do not weaken branch protection to close round 10.

### Stage 2 source revalidation — standalone top-up is not yet supported by native Paddle

The current Flexprice `main` resolver does not declare Paddle as a checkout-capable provider. Its Paddle PaymentService is webhook-only, and the only current Paddle `CreateTransaction` use is the zero-value subscription bootstrap. Flexprice's generic pay-first wallet top-up would credit a Flexprice-owned wallet and therefore cannot be used as a substitute for GetTok Commerce-owned purchased credits.

Stage 2 must consequently remain NOT QUALIFIED until the controlled compatibility build either:

1. adds a provider-only one-off invoice → Paddle transaction path with durable operation/correlation and no Flexprice wallet/subscription/entitlement/credit mutation, proven against Paddle sandbox; or
2. explicitly defers standalone top-ups from the first supported provider profile and narrows the accepted product scope accordingly.

Adding Paddle to the generic checkout capability map without the provider operation and end-to-end webhook recovery is prohibited. The source finding is detailed in the critical review §17.2 and internal delivery revalidation.

### Latest Platform documentation-head qualification

After the prior execution snapshot, the critical review and internal delivery documents were updated with the Stage 2 source finding. The current plan commit will trigger fresh Architecture, Node 26 and Documentation Protocol workflows. Previous green results on `d1e24ee5518f0ea81208fc7745f886923d856daa` do not qualify the new documentation head.

### Stage 3 source audit — Paddle webhook recovery gaps

The current Flexprice main source review now identifies a concrete partial-failure recovery defect: Paddle payment existence is checked before invoice reconciliation. If a payment row commits and invoice reconciliation fails, the Paddle retry sees the existing payment and returns success without retrying reconciliation. If payment-status update and best-effort deletion both fail, the partial row causes the same short-circuit. The inspected Paddle handler path also has no durable notification-event inbox, and event types differ in whether service failures propagate as HTTP 500 or are logged and acknowledged with HTTP 200.

These are upstream source findings, not sandbox-proven behavior. Stage 3 remains NOT QUALIFIED until a durable event inbox and recoverable payment-create/status/reconcile stages are implemented in the controlled build and the fault-injection replay matrix in critical review §17.4.3 passes. Do not treat payment-level transaction-ID existence as event-processing completion.

### Retry configuration hardening — provider TTL is now enforced locally

GetTok's latest code adds an explicit host-supplied `ProviderDeduplicationTTL`. When `AllowAmbiguousRetry` is enabled, the dispatcher now fails before claiming outbox work unless both the replay horizon and qualified provider TTL are positive and `MaxDeliveryAge < ProviderDeduplicationTTL`. Tests cover missing horizon, missing TTL, equality and a horizon exceeding TTL. This is a local configuration guard only; it does not prove Flexprice Redis deduplication is effective during lock failures/outages. `AllowAmbiguousRetry` must remain disabled until the exact provider deployment and fail-open behavior are qualified.
