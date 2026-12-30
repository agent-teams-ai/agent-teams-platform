---
id: architecture.shared-billing-platform-flexprice-adoption
type: architecture
status: proposed
owner: architecture/integration
summary: Flexprice provider rationale behind GetTok Commerce, with selected engineering boundaries, alternatives and capability qualification evidence.
related:

  - architecture.platform-orchestrator-boundary
  - architecture.gettok-native-subscription-launch-plan
  - domain.context-map

---

# Shared Billing Platform — Flexprice Adoption Proposal

**Status: proposed research and adoption rationale.** The owner has selected the
controlled provider direction and authorized engineering work. This document
retains alternatives and evidence requirements; this provider workstream is
governed by its phased implementation plan. It does not itself certify runtime behavior or
materialize a new Platform bounded context.

**Ownership decision update (2026-12-05):** [ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md)
now selects GetTok Commerce as the sole canonical owner of commercial agreements,
subscriptions, entitlements, pricing, credits, and commercial settlement.
Flexprice is only a replaceable billing-provider candidate. Any statement below
that makes Flexprice the canonical commercial system of record is superseded;
the remaining Flexprice analysis is provider capability research, not an
alternative authority decision. No upstream Flexprice PRs are to be created.

**Native-first launch update (2026-12-05):** the proposed first customer release is
the [GetTok Native Subscription Launch Plan](gettok-native-subscription-launch-plan.md):
existing Agent Teams Desktop, native GetTok subscriptions/portal and direct
Paddle recurring. Flexprice qualification and generalized Commerce remain a
separate later workstream, not prerequisites for that release. Native and
Flexprice adapters must never own the same Paddle objects concurrently.

The broader provider/Commerce delivery sequence is the [implementation plan](shared-billing-flexprice-implementation-plan.md)
and its three phase documents. The owner-created Flexprice fork resolves the
earlier workspace prerequisite. Keep this proposal as rationale and alternatives;
use the phase plans for current host recovery, provider qualification and rollout
requirements. Shadow preserves the existing sole debit; optional payment
qualification does not block local usage/Commerce contract work.

## 1. Executive direction

This broader workstream's candidate is **self-hosted Flexprice Community Edition as a replaceable provider**, subject to exact license/build and capability qualification. It is not the commercial engine or customer-facing system of record.

GetTok Commerce owns canonical plans, pricing, subscriptions, entitlements, credit grants, spendable balances, reservations and settlement. Flexprice is considered only for provider-side invoice/rating projections and delegated Paddle execution where those operations can consume GetTok-owned terms without creating a second writable commercial state.

Flexprice is worth qualifying because it has:

- provider-side invoice and usage-metering capabilities;
- a self-hostable Go service and separate frontend repository;
- an existing Paddle integration that may be reusable as the sole mutation adapter for a delegated connection;
- wallet, grant and subscription capabilities that are useful as technical research, but must not become a second GetTok commercial authority.

This is a selection for a **qualification and architecture phase**, not a claim
that all desired behavior is already proven. The implementation must preserve
one authoritative owner for each financial fact and must not run Flexprice and
GetTok as competing wallets.

The owner has explicitly approved using the relevant Flexprice code under the
applicable license in the selected form. That approval is project direction;
it does not waive upstream license conditions, make Enterprise-only code
available, or settle the interpretation of files carrying conflicting license
notices. The exact commit, build tags, source paths, dependencies and notices
must be recorded before production use.

## 2. Product goal and non-goals

### 2.1 Goal

Provide a reusable commercial platform for multiple independent products and
customers. Agent Teams is the first consumer, not the identity of the billing
system.

Examples of future consumers include Agent Teams, GetTok, Review Router and
other SaaS products. A customer may be a person, team, company or organization
depending on the product's ownership model. One person may belong to several
organizations, and those organizations must not share money or entitlements
unless an explicit billing-account relationship grants that sharing.

The commercial platform should support:

- free, paid monthly and annual plans;
- subscription renewals, cancellation and plan changes;
- one-time prepaid top-ups and promotional credits;
- included recurring allowances;
- separate product entitlements and resource meters;
- usage-based and hybrid pricing;
- customer-specific and enterprise pricing;
- invoices, payment evidence, refunds and reconciliation;
- admin operations and customer-facing product views;
- self-hosted operation and independent evolution from any one product.

### 2.2 Non-goals for the first accepted architecture

- Replacing Identity, product membership, authorization or tenant ownership.
- Replacing GetTok's AI routing, model/provider integrations or execution lifecycle.
- Replacing Paddle as the payment provider.
- Building a new generic ledger, wallet or subscription engine.
- Introducing TigerBeetle, Formance, OpenMeter or a second billing engine by default.
- Copying Flexprice's domain entities or database schema into Platform.
- Making every product use one shared wallet. Wallet sharing is an explicit
  customer/billing-account policy, not an automatic consequence of shared login.

- Treating a billing entitlement as product authorization for unrelated actions.
- Claiming strict no-overage guarantees until request admission and settlement
  semantics are proven.

## 3. Flexprice Community Edition and license boundary

### 3.1 PR #2787 interpretation

The proposal relies on the intent documented in
[Flexprice PR #2787](https://github.com/flexprice/flexprice/pull/2787):
the core service layer under the historical `internal/ee/service` path,
including billing, invoicing and subscriptions, is described as untagged and
included in both Community and Enterprise builds. The PR's first phase moves
SAML and usage-alert workflow code behind the `ee` build tag and creates
separate image variants.

Therefore, a path containing `ee` is not by itself proof that the code is
Enterprise-only. Build inclusion and applicable license are separate questions.

### 3.2 Required license/build evidence

Before production:

1. Pin an exact Flexprice commit/tag; do not build floating `main`.
2. Record the exact Docker image or reproducible build command and build tags.
3. Inventory every source path required by our enabled features:
   subscriptions, wallets, credit grants, entitlements, subscription-scoped
   grants, usage ingestion/evaluation, invoices, Paddle, customer portal and
   admin UI.

4. For each path, record its applicable license and whether it is present in
   the selected Community image.

5. Inspect root, nested and package-level license files, generated artifacts,
   SDK licenses, frontend license and third-party dependency notices.

6. Verify the PR #2787 boundary against the selected commit, including later
   moves of files and changes to build tags.

7. Preserve notices and required source availability for modifications to
   AGPL-covered components. Keep independently communicating services
   separate where practical; do not assume that calling an API automatically
   resolves every AGPL derivative-work question.

8. Obtain written upstream clarification if the selected required files still
   carry conflicting license notices or if the CE/EE boundary is ambiguous.

The owner's approval means the project is willing to use the eligible code. It
does not turn Enterprise-licensed code into Community code. Do not silently
include `ee`-tagged SAML, alerting, or any other Enterprise-only feature.

### 3.3 Current main vs proposed Community build

At the time of this review, Flexprice main is not the Community build proposed by
PR #2787. The PR is unmerged and its branch is 22 commits ahead / 2,475 behind
main. Current main's Dockerfile defaults to `BUILD_VARIANT=Enterprise`, and
`cmd/server/main.go` directly imports Enterprise service packages.

PR #2787 proposes a new top-level `ee/` build-tagged directory for SAML and the
usage-alert Temporal workflow, while explicitly keeping the historical
`internal/ee/service` billing/invoicing/subscription service layer untagged and
present in both Community and Enterprise builds.

This proposed boundary is useful, but it is not yet the current main build
contract. The owner has now confirmed that Flexprice maintainers explicitly
confirmed in private messages that the required billing modules may be used
under the agreed Community licensing terms. Accept that upstream confirmation
for project planning; do not keep licensing as an open blocker or ask for the
same permission again.

The remaining work is technical/release qualification:

- use a current/rebased Community release or reproducibly port and qualify
  the intended build boundary;
- verify that the exact selected source commit contains the required billing,
  wallet, subscription, entitlement, invoice and Paddle modules;
- record the image's source commit, build variant and release artifact;
- do not infer self-hosted licensing from Cloud Basic/Build/Scale pricing.

The owner's confirmation settles the permission question for this project.
The stale PR #2787 and current-main Enterprise-default Dockerfile still mean
we must qualify the exact build artifact; they do not reopen the permission
question.

### 3.4 Paddle ownership recommendation

**Provider candidate: Flexprice may remain the sole Paddle mutation adapter for a delegated billing connection, but GetTok Commerce owns canonical commercial state.** Harden only the provider-side integration needed to satisfy the GetTok-owned contract in our controlled, version-pinned build. Do not create upstream Flexprice PRs.

This is not a recommendation to keep the current code unchanged. Flexprice
already has a Go `PaddleClient` interface wrapping the official Paddle Go SDK,
a `PaddleSyncService`, payment reconciliation and a webhook handler. Its
client already exposes `CreateTransaction`; standalone wallet top-up is
missing from the current invoice orchestration path, not from the basic
provider client.

Do not fork all of Flexprice, create another Go microservice, or put our
TypeScript Payments SDK between Flexprice and Paddle:

- the TypeScript SDK is a separate payment-evidence product, not a drop-in
  Flexprice provider adapter; its 0.5 packages are not published npm releases;
- its first supported profile is one monthly recurring price (quantity one,
  no trial) plus independent one-time purchases, and it explicitly excludes
  manual invoices, off-session charges, proration commands and usage billing;
- using it for Flexprice would require a separate Node runtime and durable
  evidence-to-Flexprice bridge, while risking two writers for the same Paddle
  account/subscriptions;
- a new Go service would duplicate the existing Go adapter and add a
  distributed payment/invoice reconciliation boundary;
- the existing Flexprice Go adapter should be repaired in place, using the
  official Paddle Go SDK rather than handwritten HTTP.

The key external constraint is that Paddle does not support client-supplied
idempotency keys for arbitrary API operations. Its immediate
`CreateSubscriptionCharge` endpoint returns an updated subscription rather
than the transaction; the transaction must be found through
`ListTransactions(subscription_id=..., origin=subscription_charge)`.
The existing "newest transaction" selection is therefore not an acceptable
correlation guarantee.

Required implementation:

1. Persist a local immutable charge intent and request fingerprint before
   provider mutation; fence duplicate workflow attempts with a unique key.
2. Persist `dispatch_started` before the network call. Any lost response or
   crash after this point becomes durable `outcome_unknown`, never an
   automatic second charge.
3. Permit only one unresolved immediate charge per Paddle subscription until
   reconciliation completes. Use a durable lease/CAS, not a database
   transaction held open across HTTP.
4. Correlate the resulting transaction using a unique local operation
   reference carried in transaction/charge-item `custom_data` where supported,
   plus subscription, origin, created-at watermark, currency, amount and item
   fingerprint. Prove custom-data round-trip in sandbox. Never bind by newest
   timestamp alone.
5. Qualify a provider-only Paddle collection path correlated to a GetTok Commerce invoice/operation. Do not create or complete a Flexprice wallet purchase or grant credits in Flexprice. If the current Flexprice API cannot perform delegated payment execution without mutating its own wallet/subscription authority, reject that path and defer or select a narrower provider.
6. Make webhook ingress durable and idempotent before returning HTTP 200;
   repair currently swallowed mapping/activation failures and preserve
   unknown/unsupported event evidence.
7. Enforce a database uniqueness invariant for provider/account/environment
   plus Paddle transaction ID, and make provider payment observations and
   invoice projection repairable after every local failure point. Canonical
   credit and subscription effects are applied only by GetTok Commerce.

Maintain the narrow corrections in the owner-created
[controlled Flexprice fork](https://github.com/agent-teams-ai/flexprice-compat).
No upstream Flexprice PR or branch is a deliverable. Bound and qualify the
maintained diff rather than growing a divergent billing engine. The existing Payments SDK remains independently useful where
it is the sole payment owner for another application, but not as a second
Paddle owner for the same Flexprice commercial flow.

Planning estimate: approximately 800–1,600 production LOC and 1,200–2,300
test LOC for durable operation/correlation, standalone top-up, webhook repair
and the required E2E coverage. This is a planning range, not a measured diff.
See the [critical technical review](shared-billing-flexprice-critical-review.md)
for failure scenarios, acceptance tests and option scoring.

### 3.5 Subscription entitlement grant qualification

The later subscription-scoped monetary grant implementation is particularly
relevant, but PR #2787 predates it. Its Community availability must be proven
independently.

The grant implementation currently depends on entitlement evaluation/alerts
being enabled. Qualification must prove that the selected CE image contains
the complete evaluator and all required workers/configuration, and that a grant
can be created, evaluated, queried, renewed and billed without EE-only code.

A source file compiling in the default build is insufficient: run a clean
Community image with the relevant feature enabled and exercise the full flow.

## 4. Strict system-of-record boundaries

The following boundaries are mandatory design constraints. They are deliberately
stricter than "both systems can store a copy."

### 4.1 Flexprice — replaceable provider candidate

Flexprice is not the authority for GetTok customer-facing commercial state. It may provide only capabilities that pass a provider-only qualification:

- delegated Paddle mutation and payment-attempt reconciliation for one explicitly owned connection;
- provider-side invoice/rating artifacts derived from GetTok Commerce-owned terms;
- asynchronous usage ingestion and provider-side aggregation used for reconciliation;
- operational provider records with stable source references and replay.

Flexprice must not own canonical billing-account identity, product catalog, plans, subscriptions, entitlements, purchased credits, spendable wallet, reservation, refund policy or commercial ledger. A Flexprice balance/grant read is never an admission or spend authorization for GetTok Commerce.

No product may independently debit a second wallet for the same customer
commercial usage. GetTok Commerce remains the sole canonical commercial writer.
must not remain an independently authoritative financial source after cutover.

### 4.2 Paddle — external payment collection and provider evidence

Paddle is the external payment provider and system of record for provider-side
payment facts:

- checkout and transaction identifiers;
- payment authorization/collection status;
- provider subscription and payment-method references;
- refunds, disputes/chargebacks and provider-side cancellation outcomes;
- tax/merchant-of-record facts and provider receipts where applicable.

Paddle does not own our product entitlements, GetTok execution usage, customer
AI credits or internal provider cost. A successful Paddle payment is evidence
that a payment occurred; it is not by itself permission to grant a benefit until
the single selected payment orchestrator has verified and durably processed it.

Exactly one component must own Paddle mutations and webhook intake for a
given product/customer payment flow. Flexprice and Payments SDK must never both
create, renew, cancel or refund the same Paddle object independently.

### 4.3 GetTok — AI execution, technical usage and provider cost

GetTok remains authoritative for:

- API-key authentication and technical key lifecycle;
- model/provider routing, fallback and execution;
- request/response lifecycle, streaming and cancellation;
- actual model, provider and token usage facts;
- provider-side cost and internal margin/cost attribution;
- execution identifiers, retries, provider outcomes and technical audit;
- technical rate limits, concurrency limits and safety caps;
- durable capture of completed/failed execution facts needed for replay and
  delivery to the commercial billing platform.

GetTok's execution host must not independently debit canonical customer credits or duplicate GetTok Commerce subscription/entitlement state. GetTok Commerce owns the purchased credit balance, subscription state, commercial plan, included allowance and canonical customer settlement. Flexprice invoice/rating results are provider projections only; GetTok Commerce reconciles and commits any canonical commercial transition.

GetTok's execution host retains raw usage, provider cost, technical counters and durable evidence. Its local legacy billing remains valid only for explicitly independent, not-yet-migrated scopes; it must not be a fallback for a Commerce-managed account.

### 4.4 Product applications — product identity, policy and presentation

Each product owns:

- its own user/organization membership and product authorization;
- mapping from authenticated principal and product tenant to a billing customer;
- which product features are needed and which commercial entitlements gate
  those features;

- its own UI and product-specific plan presentation;
- the meaning of its resource units and product actions.

A billing entitlement does not grant membership or authorization. Product
authorization does not create money or a subscription. The mapping between a
product subject, billing customer and payer must be explicit and auditable.

### 4.5 Payments SDK — optional payment adapter, not a second billing authority

The existing Payments SDK is not a wallet, subscription catalog, invoice
engine or usage meter. Its current documented profile provides durable payment
operations/evidence and Paddle integration, with a deliberately limited
subscription/top-up command set.

It remains a possible sole payment owner for an independently delegated flow.
If Flexprice owns Paddle, the SDK must not process the same payment lifecycle.
Its reusable provider-neutral code may remain useful to other products, but
that does not justify inserting it into this flow.

### 4.6 One fact, one authority, optional projections

Copies and projections are permitted only when their authority is explicit:

- Flexprice can project Paddle payment evidence into provider-side invoice/payment records.
- GetTok products can cache short-lived, versioned GetTok Commerce admission evidence.
- Flexprice can receive a durable copy of GetTok usage events for provider-side rating/reconciliation.
- Product UIs can display GetTok Commerce plans, subscriptions, entitlements and balances; Flexprice provider invoices/payment status may be shown as clearly identified provider artifacts.

None of these projections may be independently mutated as a source of truth.
Every projection must have source identity, version/time, freshness bound,
replay/reconciliation behavior and a defined stale/failure policy.

## 5. Proposed domain model and multi-product isolation

The platform must distinguish these identities:

- **Commerce tenant/environment:** the GetTok Commerce authority boundary; Flexprice tenant/environment identifiers are provider-side mappings only.
- **Product:** Agent Teams, GetTok, Review Router or another product.
- **Product tenant:** the product's own organization/customer scope.
- **Billing customer/account:** the entity responsible for payment and wallet.
- **Beneficiary/subject:** the person, team or organization receiving access.
- **Subscription:** a commercial agreement for a product or bundle.
- **Feature/meter:** a precisely defined billable or limited resource.
- **Wallet/credit grant:** purchased or granted money/credits and their expiry.

Do not equate a Flexprice tenant, Flexprice customer, Agent Teams organization,
GetTok user, API-key owner or Paddle customer. Use opaque stable mappings in
the integration ACL.

### 5.1 Shared wallet policy

GetTok Commerce owns the canonical wallet and credit ledger. A wallet is shared
only within an explicitly selected billing account and currency. If one company
buys credits for several products, the products may consume from that wallet
only when the GetTok Commerce billing-account policy authorizes it.

Separate customers and unrelated organizations never share a wallet merely
because they share an email, login or human member.

### 5.2 Product-specific included allowances

The preferred initial model is:

- one shared purchased-credit wallet for the billing account;
- separate subscriptions/allowances for each product where product-specific
  included spend is required;

- distinct product meters or dimensions so one product's usage cannot be
  accidentally rated against another product's subscription;

- explicit mapping of each usage event to exactly one product, billing
  customer and relevant subscription/entitlement scope.

Flexprice's subscription-scoped monetary grants appear useful for a dollar
allowance across the usage lines of one subscription. They are not automatically
a set of independently fenced per-product sub-wallets inside one subscription.

If a single commercial bundle needs separate allowances per product, compare:

1. multiple internal product subscriptions grouped under one external
   commercial package, with one payment/renewal orchestration;

2. distinct feature-level meters/grants where their semantics are sufficient;
3. a small product allowance allocation module outside Flexprice, while
   GetTok Commerce remains the owner of purchased-credit balances and commercial ledger; Flexprice may produce provider-side invoices only as a reconciled projection of GetTok-owned commercial terms.

Do not assume that creating two subscriptions automatically prevents duplicate
usage attribution. The same usage event must not be included in two product
subscriptions. Define and test the meter filters, product dimensions and
customer mapping.

### 5.3 Plan versioning and changes

Plan changes must preserve the terms already promised to existing subscribers.
Pin the effective price/entitlement snapshot to the subscription or an
immutable plan version. Define upgrades, downgrades, proration, effective time,
renewal boundary, cancellation, grace period and failed renewal behavior before
launch.

Do not silently update a live plan and retroactively change an active customer's
entitlements.

## 6. Paddle ownership — selected provider boundary

The owner selected the controlled Flexprice adapter as the sole Paddle mutation
and webhook owner for a specifically delegated connection, subject to capability
qualification. The owner-created `agent-teams-ai/flexprice-compat` fork carries
the bounded source corrections. GetTok Commerce remains the sole commercial
account, subscription, entitlement, credit and ledger authority.

This is the native adapter option with a controlled maintained diff, not a
request for another ownership decision before implementation. Preserve the
upstream source pin and derive build evidence from the actual fork commits.
No parallel patch copy, upstream PR, new Go payment service or Payments SDK
intermediary for the same Paddle objects is required.

| Alternative | Current disposition | Boundary |
| --- | --- | --- |
| Existing Flexprice adapter plus bounded controlled corrections | Selected for engineering and qualification | Provider operations and observations only; Commerce fulfills commercial state |
| Existing Payments SDK for an independent delegated flow | Retained alternative for a different capability/connection | It must be sole mutation owner there, never simultaneous with Flexprice |
| New standalone Go payment adapter/service | Excluded from current scope | No demonstrated need to duplicate existing mutation/inbox/recovery machinery |
| Defer unsupported provider capability | Required supported-scope fallback | Continue usage-only work without pretending optional payment qualification passed |

The [decision comparison](shared-billing-review-and-decisions.md#q2-provider-only-one-off-payment)
contains current scope estimates and falsifying scenarios. The provider-local
fork plan owns charge correlation, unknown outcomes, durable webhook custody,
uniqueness and resumable payment/invoice repair. A checkout or payment path
qualifies only if it avoids an independent Flexprice wallet/subscription grant.

## 7. GetTok financial boundary — strict migration contract

This is the most important integration constraint.

### 7.1 What must remain in GetTok

GetTok keeps the execution and technical facts:

- API-key authentication and key lifecycle;
- API routing, provider selection and fallback;
- request admission mechanics, execution, streaming and cancellation;
- actual token counts and provider-reported usage;
- provider cost, internal margin and operational analytics;
- request IDs, attempt IDs, provider transaction IDs and execution outcomes;
- technical limits such as RPM, concurrency, payload and safety caps;
- durable execution/settlement evidence and a retryable usage-delivery outbox.

GetTok's technical key limits may remain as a local protective layer. They must
not silently represent a second paid quota. A key-level technical cap can be
stricter than the commercial allowance, but must not mint, replenish or debit
commercial credits.

### 7.2 Canonical commercial ownership remains in GetTok Commerce

For migrated products/customers, GetTok Commerce remains the sole owner of:

- customer commercial wallet balance;
- purchased and promotional credits;
- subscription and billing-period state;
- included monthly/weekly/hourly product allowance;
- commercial entitlement decisions and customer-rated usage amounts;
- credit allocation, expiry, refunds/credit notes and financial reconciliation.

The TokenRouter execution host may retain local billing for explicitly
independent legacy scopes. For a Commerce-managed scope, local subscription and
balance funding paths must be bypassed only after the Commerce decision and
reservation contract are authoritative. Do not leave a fallback to the legacy
TokenRouter wallet when GetTok Commerce is unavailable: that would create two
authorities and can authorize spending from stale or different balances.

### 7.3 The GetTok billing code must not be deleted wholesale

The existing code includes both commercial billing concerns and execution
settlement mechanics. These are not the same responsibility.

Before changing it, classify every relevant package and operation:

- commercial plan/subscription/wallet authority;
- request funding/admission;
- provider-cost accounting;
- usage calculation/rating;
- request settlement and idempotency;
- API-key technical limits;
- payment/provider integration;
- reporting and read projections.

Only the commercial authority is a candidate for replacement. Execution
settlement, provider cost, technical limits and audit must remain. Any
overlapping method must be mapped to its actual effect before removal.

### 7.4 Proposed request/usage flow

1. Authenticate the API key in GetTok and resolve its product customer mapping.
2. GetTok requests an admission decision for the product/customer/resource.
3. The commercial adapter checks GetTok Commerce evidence or performs the
   GetTok Commerce-owned reservation operation. Flexprice is not consulted as
   an authority for admission or remaining spendable budget.

4. GetTok enforces local technical RPM/concurrency/safety caps.
5. GetTok executes the provider request and records raw actual usage and
   provider cost in its own durable execution record.

6. A durable outbox emits one idempotent usage event with stable event ID,
   customer mapping, product ID, meter/resource, timestamp, model, token
   dimensions, execution ID and any authoritative billable amount.

7. Flexprice ingests the event and returns a provider-side rating/invoice result
   derived from GetTok Commerce-owned terms. GetTok Commerce performs the canonical
   entitlement, credit, balance, and settlement transition; provider state is a
   reconciled projection only.

8. Reconciliation compares GetTok's durable execution facts with Flexprice's
   accepted/aggregated usage and invoices.

The exact ordering of admission, reservation and usage settlement depends on
the selected profile and reservation direction in section 8. A simple balance read must not be described
as a reservation.

### 7.5 Pricing ownership must be singular

Two options remain:

- GetTok Commerce owns customer-facing price catalog and effective price terms.
  A provider may calculate an invoice from those terms only through an explicit,
  deterministic contract; it cannot independently change the commercial price.

- GetTok Commerce supplies the authoritative commercial amount or versioned
  pricing inputs. Flexprice records or calculates the provider invoice as a
  derived result, without becoming a second price or entitlement authority.

Provider cost is always separate from customer billable price. Never infer
provider cost from customer price or overwrite one with the other.

A pricing ownership matrix must be completed per resource/meter before launch.
GetTok Commerce is the canonical owner of customer-facing price terms. The same
event must never be independently rated or charged by both GetTok and Flexprice.

### 7.6 Event durability and reconciliation

GetTok must not rely on best-effort in-memory completion queues or logs as the
only financial usage source. Persist the execution result and usage-delivery
outbox atomically with the relevant local settlement record. Deliver at least
once with stable IDs and preserve the original event timestamp on retries.

Flexprice's event idempotency contract must be verified with the exact event
ID, source and timestamp behavior. Duplicate delivery, delayed delivery,
out-of-order delivery, worker restart, lost response after acceptance and
reconciliation must be tested.

The commercial system must distinguish:

- event accepted;
- event aggregated;
- entitlement evaluated;
- invoice drafted;
- invoice finalized;
- payment collected.

These are not interchangeable states.

## 8. Parallel consumption and budget reservation

Concurrent requests can each observe a stale positive balance before actual
usage settles. Concurrency limits reduce exposure but are not a financial
reservation. Cached balances, Redis locks and asynchronous events cannot promise
strict spend bounds.

The current engineering direction is explicit: retain legacy settlement during
observation-only shadow; prefer an atomic reservation inside GetTok Commerce's
existing PostgreSQL authority for a later strict-bounds profile. This is not a
Flexprice wallet extension. A bounded-overage profile requires a numerical
exposure ceiling; a dedicated ledger needs measured evidence that the existing
authority cannot meet its scope. No extra ledger is part of the current slice.

[Review and decisions](shared-billing-review-and-decisions.md#q1-parallel-spend-and-reservation-authority)
compares the three credible options with production/test LOC, time and C/N/U.
[Phase 3](shared-billing-phase-3-rollout-operations.md#3-step-r2--reservation-capture-and-release)
specifies reservation identity, price/currency version, capture/release races and
late completion. Those engineering choices can be designed/tested now; customer
risk limits must be concrete before enabling the corresponding paid profile.

Commerce outage/expired evidence fails closed for affected new work. A Flexprice
outage alone cannot become an independent commercial denial or permit fallback
to a stale legacy wallet. Measure maximum cost, concurrency and settlement lag
for the actual supported product; do not label unbounded overage safe.

## 9. Deployment and operational architecture

Self-hosting is acceptable; Docker/Kubernetes infrastructure is not a reason
to reject a useful engine. However, a Compose quickstart is not a production
topology.

Qualification must cover:

- API and background worker separation and horizontal scaling;
- PostgreSQL backups, PITR, restore drills and schema migration ordering;
- Kafka replication, retention, consumer lag, partition keys and replay;
- ClickHouse retention, replication, backup/rebuild and aggregation correctness;
- Temporal persistence, worker versioning and workflow recovery;
- Redis use and whether it is cache/coordination only or affects correctness;
- secrets, encryption keys, webhook ingress, TLS, network boundaries and
  least-privilege service accounts;

- observability: queue lag, event age, evaluator delay, invoice failures,
  wallet reconciliation, Paddle webhook lag and recovery backlog;

- capacity tests and failure drills before any production-scale claim.

Use pinned image digests/versions and controlled upgrades. Never use floating
`latest` tags in production. Define restore order and cross-component recovery
so a restored database cannot silently lose already accepted financial events.

The Flexprice admin frontend is an operator UI, not a replacement for Agent
Teams Frontend. Product UIs should consume our stable product-facing API/ACL,
not import Flexprice frontend components or expose Flexprice tenant internals.

## 10. Integration and repository boundaries

ADR-0011 settles canonical ownership. Keep the following boundaries:

- **GetTok Commerce:** Merchant/Application, billing accounts, commercial terms,
  subscriptions, entitlements, credits, reservations and commercial ledger.
- **Agent Teams Platform:** product policy and consumption of Commerce evidence;
  no duplicate writable billing or entitlement authority.
- **Flexprice compatibility fork:** controlled provider source, source-derived
  build, provider observations and qualified invoice/rating/payment projections.
- **GetTok execution host:** authentication, AI execution, provider cost, technical
  limits, durable completion evidence and the narrow shared integration seam.
- **Shared Billing Integration module:** independently versioned nested Go module
  in GetTok, with provider-neutral contract and supported provider API client.
- **Payments SDK:** an alternative for a separately delegated payment flow where
  it is the sole adapter; it is not added to this Flexprice connection.
- **Product frontend and consumers:** product-facing views and authorization
  composed through owning public contracts, with explicit opaque mappings.

Do not vendor Flexprice internals into GetTok or create a second deployment
implementation there. The owner-created fork owns provider source and build.
Keep the nested Go module until an actual independent consumer/release need
justifies extraction. No additional repository is required for this slice.

No new Platform context package is materialized by this plan. ADR-0011 already
resolves commercial-record ownership; preserve the existing Foundation rules
for any future Platform package's first accepted vertical slice. Do not reopen
the superseded ownership gap as a blocker to the authorized GetTok/fork work.

## 11. Migration strategy

Because the products have not launched to external users, now is the cheapest
time to establish the financial authority. Still, do not delete existing code
before a verified replacement path exists.

1. **Inventory:** map every GetTok table, method and UI path to the strict
   ownership matrix in section 4.

2. **Pin Flexprice:** choose exact source/image, CE build and feature set.
3. **Deploy isolated qualification stack:** no production credentials or live
   user balances.

4. **Build adapter contracts:** customer mapping, catalog sync, entitlement
   lookup, usage event, invoice/payment evidence and reconciliation.

5. **Shadow mode:** send the same synthetic/controlled usage to Flexprice while
   GetTok remains the only financial authority; compare results without
   double-debiting or presenting Flexprice values as spendable.

6. **Paddle qualification:** test the selected controlled adapter in sandbox for an enabled payment profile; usage-only work does not depend on unused payment capabilities.
7. **Multi-product scenarios:** separate products, shared wallet, separate
   product subscriptions, one external bundle and independent organizations.

8. **Failure and concurrency tests:** duplicate events, out-of-order delivery,
   lost responses, retries, stale balances, failed renewals and partial refunds.

9. **Cutover rehearsal:** import customers, active subscriptions, purchased
   balances and credit grants; reconcile exact balances and histories.

10. **Single-authority cutover:** freeze legacy commercial writes for migrated
    scopes, reconcile final state, activate Commerce authority and its qualified provider capabilities, and verify no legacy fallback.

11. **Remove only superseded commercial code:** preserve GetTok execution
    settlement, provider cost, technical limits, audit and operational metrics.

12. **Post-cutover reconciliation:** compare execution evidence/outbox, provider usage/invoices, Paddle observations and the canonical Commerce ledger; investigate every unexplained difference.

Since external users have not launched, avoid carrying a long-lived dual-write
architecture into production. Shadow comparison is temporary and must have an
explicit end condition.

## 12. Qualification test matrix

These research scenarios feed the detailed phase acceptance matrices. Select
the exact enabled capability profile: usage-only qualification does not require
unused payment/subscription flows, while paid enablement requires its complete
lifecycle. Passing source checks alone does not qualify the pinned runtime.

### License and build

- clean Community build with all selected features;
- prove the required service packages and any enabled projection evaluator are included;
- prove no Enterprise-only files or tags are required;
- record license inventory and notices.

### Customer and product isolation

- two independent billing customers cannot read or spend each other's funds;
- one customer may have two product subscriptions with independent included
  allowances;

- shared purchased wallet is consumed only under explicit shared-wallet policy;
- one usage event is attributed to exactly one intended product/subscription;
- same email or principal across organizations does not merge wallets.

### Commercial lifecycle

- monthly and annual plans;
- one-time top-up;
- recurring renewal;
- cancellation at period end and immediate cancellation;
- failed payment, grace period and access cutoff;
- upgrade/downgrade and proration policy;
- promotional credit, paid credit and expiry;
- partial and full refund, chargeback/dispute;
- invoice and credit note reconciliation.

### Paddle

- checkout prepared vs payment confirmed remain distinct;
- verified webhook signature;
- duplicate and out-of-order webhook;
- lost response after Paddle mutation;
- reconciliation after process restart;
- provider-side cancellation/payment-method changes;
- refund and dispute events;
- no duplicate Paddle subscription or duplicate charge;
- Flexprice and Payments SDK never mutate the same provider object.

### Usage and execution

- token counts and provider cost are preserved;
- provider retries/fallback do not duplicate customer usage;
- stream interruption and unknown provider outcome have defined billing policy;
- durable outbox survives process crash;
- duplicate delivery preserves one commercial usage effect;
- delayed/out-of-order events follow a documented period policy;
- GetTok and Flexprice pricing cannot both rate the same usage.

### Parallel consumption and recovery

- 1, 100, 1,000 and higher controlled concurrent requests;
- many requests concentrated on one customer and distributed customers;
- stale/lagging metering state;
- Flexprice API unavailable;
- Kafka unavailable/lagging;
- Temporal worker restart;
- PostgreSQL failover/restore;
- reservation expiry/recovery if selected;
- bounded exposure is within the owner-approved maximum.

### Performance and operations

Measure p50/p95/p99 for entitlement lookup, admission, usage ingest and
balance reads; event-to-meter and event-to-invoice lag; worker backlog; database
contention; recovery time; and cost per million usage events. Do not claim a
throughput target without a reproducible test profile and hardware/topology.

## 13. Delivery plan and LOC estimate

The [implementation plan](shared-billing-flexprice-implementation-plan.md)
owns the current work breakdown, dependency gates and scoped production/test LOC,
complexity, expected reliability and confidence estimates. Its phase documents
name expected files, invariant checks, recovery states and acceptance cases.
The original P1/P2 research ranges have been superseded by that selected-slice
estimate; do not add mutually exclusive alternatives or quote an early aggregate
as a delivery commitment. The [decision comparison](shared-billing-review-and-decisions.md)
retains only meaningful open capability alternatives and their tradeoffs.

## 14. Current decisions and staged qualification

The owner delegated routine engineering choices; do not return settled repository,
review, mapping or host-transaction choices as new approval prerequisites.

| Area | Current direction | Remaining evidence / stage |
| --- | --- | --- |
| Paddle ownership | Controlled Flexprice for one delegated connection | Provider-only lifecycle and real sandbox for enabled payment capability |
| Host mapping and transaction | Explicit key/payer binding; durable intake and atomic legacy settlement/outbox/receipt | Real DB and composed-host recovery tests |
| Parallel spend | Commerce PostgreSQL for strict profile; legacy shadow unchanged | Measured bounds, concurrency and managed-cutover tests |
| Rating | Commerce terms remain canonical | Provider projection parity or capability exclusion |
| Initial product/account scope | Explicit Application scope, no inferred sharing | Broader bundle/sharing only for a concrete contract |
| Outage | Hard evidence expiry, no stale-wallet fallback | Configured numerical limits and operational drills |
| Refund/dispute | Commerce-owned adverse transition, preserve spent-credit debt/hold | Tested lifecycle for enabled payment profile |
| Migration | Explicit cohort and reconciled obligations | Dry run, one-writer switch and rollback/restore evidence |
| Tax | Commerce product policy, explicit provider quote/collection contract | Exact quote/category/currency reconciliation before paid enablement |

The phased plan records details once. Optional payments do not block usage-only
qualification, and a capability requiring dual commercial authority is excluded
rather than made acceptable by another approval.

## 15. Explicit acceptance criteria for this proposal

This proposal can move from proposed architecture to an accepted decision only
when:

- ADR-0011 is accepted in the immutable baseline; this provider proposal does not reopen or replace that commercial ownership decision;
- the exact Flexprice Community build and applicable licenses are qualified;
- any provider-side subscription/grant projection is proven to remain non-authoritative and reconcilable;
- the selected provider adapter and supported payment lifecycle are qualified when payments are enabled;
- the strict GetTok Commerce/Flexprice/Paddle responsibility matrix is qualified;
- the selected Merchant/Application/account isolation rules pass the applicable tests;
- provider invoice/rating parity is proven against GetTok-owned price terms;
- the applicable parallel-spend profile has concrete limits and passing evidence;
- Commerce tax policy and the enabled collection profile have explicit quote/category/currency behavior and reconciliation evidence;
- failure, replay, refund and reconciliation contracts are defined;
- deployment/backup/restore and operational ownership are accepted.

ADR-0011 already accepts the cross-product commercial ownership boundary.
The owner has authorized engineering work and created the controlled fork.
This document does not itself certify the resulting runtime or authorize live
customer-fund cutover; those require the applicable implementation and release evidence.

## 16. Research references

Primary implementation and design sources:

- [Flexprice repository](https://github.com/flexprice/flexprice)
- [Flexprice PR #2787 — CE/EE build boundary](https://github.com/flexprice/flexprice/pull/2787)
- [Flexprice root license](https://github.com/flexprice/flexprice/blob/main/LICENSE)
- [Flexprice historical internal/ee license](https://github.com/flexprice/flexprice/blob/main/internal/ee/LICENSE)
- [Flexprice subscription entitlement grants PRD](https://github.com/flexprice/flexprice/blob/main/docs/prds/subscription_entitlement_grants.md)
- [Flexprice Paddle sync service](https://github.com/flexprice/flexprice/blob/main/internal/integration/paddle/sync_service.go)
- [Flexprice Paddle webhook handler](https://github.com/flexprice/flexprice/blob/main/internal/integration/paddle/webhook/handler.go)
- [Flexprice wallet service](https://github.com/flexprice/flexprice/blob/main/internal/ee/service/wallet.go)
- [Flexprice usage billing calculation](https://github.com/flexprice/flexprice/blob/main/internal/ee/service/billing_meter_usage.go)
- [Flexprice frontend](https://github.com/flexprice/flexprice-front)
- [Agent Teams Payments SDK](https://github.com/agent-teams-ai/payments-sdk)
- [GetTok](https://github.com/get-tok/get-tok)
- [OpenMeter](https://github.com/openmeterio/openmeter)
- [Formance Ledger](https://github.com/formancehq/ledger)
- [TigerBeetle](https://github.com/tigerbeetle/tigerbeetle)
- [Lago](https://github.com/getlago/lago)

These links are research entry points, not a claim that each source was
qualified at the same commit. The qualification record must pin exact SHAs and
artifact digests.
