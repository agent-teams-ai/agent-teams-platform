---
id: architecture.shared-billing-flexprice-critical-review
type: architecture
status: proposed
owner: architecture/integration
summary: Deep review of unresolved Flexprice adoption risks, Paddle lifecycle, subscription grant limits, GetTok financial overlap, event durability and the decisions required before selecting an integration.
related:

  - architecture.shared-billing-platform-flexprice-adoption
  - architecture.platform-orchestrator-boundary

---

# Flexprice Adoption — Critical Technical Review

**Status: proposed research companion.** This document sharpens the highest-risk and least-understood parts of the Shared Billing Platform proposal. It records source evidence and required corrections; accepted ADR-0011 and the current implementation plan own authority and execution direction.

**Accepted ownership decision (2026-12-05):** [ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md)
assigns GetTok Commerce as the canonical commercial authority. Flexprice is a
replaceable provider candidate, not the owner of subscriptions, entitlements,
spendable balances, pricing, or the commercial ledger. The technical findings
below remain provider-qualification evidence; recommendations that assign
canonical commercial ownership to Flexprice are superseded.

**Delivery supersession (2026-12-04):** the owner has since instructed that no pull requests or branches be created in Flexprice upstream. The technical findings and patch requirements below remain the basis for our own controlled Flexprice build. The delivery mechanism is the bounded source diff in the owner-created compatibility fork described in [the internal delivery plan](shared-billing-flexprice-internal-delivery.md). Build from the reviewed fork commit; upstream remains a read-only reference.

Current implementation is organized by the [phased plan](shared-billing-flexprice-implementation-plan.md).
This review preserves pinned source counterexamples. Provider-local steps now
belong to the owner-created fork; historic access failures are not current
prerequisites. Every required scenario below remains a qualification requirement
until its exact environment and observed result are recorded.

## 1. Executive findings

The Flexprice direction remains promising, but the first proposal understated several important integration questions.

1. **Paddle is not a conventional recurring-price integration in the inspected Flexprice implementation.** Flexprice bootstraps a Paddle subscription using zero-value recurring catalog prices, then creates subscription charges from Flexprice invoices. This is a material architectural choice, not a minor provider adapter detail.
2. **The inspected Paddle webhook handler has incomplete and potentially unsafe acknowledgement semantics.** Its comment says errors are never returned so Paddle always receives 200, but the transaction-completed branch does return processing errors, while customer/address/subscription branches log errors and return nil. Unknown event types are ignored. This inconsistency requires an ingress/worker redesign or upstream fix before relying on it for financial fulfillment.
3. **Subscription monetary grants are not general-purpose per-product sub-wallets.** One grant covers every compatible usage line on a subscription. The implementation rejects mixed feature grants, commitments, incompatible cadence, never-reset meters and some price configurations. It also requires entitlement alerts to be enabled and may direct users to contact Flexprice support. CE availability and operability must be proven.
4. **A balance read is not a request reservation.** Flexprice wallet balance APIs, realtime calculation and cache do not by themselves provide an atomic admission guarantee across concurrent GetTok requests.
5. **GetTok's current settlement is more sophisticated than a simple wallet debit.** It contains transaction-scoped reservation/capture/release, payer locks, replay handling and subscription allocation. Some mechanisms are task-oriented and must not be assumed to be a generic external-billing integration, but neither should they be discarded wholesale.
6. **Payments SDK is not a commercial billing engine and does not currently provide a shared transaction with canonical Commerce credit fulfillment.** Its durable consumer protocol is useful, but P2 requires an independent consumer receipt/effect and reconciliation.
7. **Usage delivery is the critical bridge.** GetTok must persist execution/settlement facts and an outbox durably. Best-effort logs or in-memory completion queues are not enough for commercial usage.

The preferred candidate remains Flexprice, but the integration must be qualified against these exact behaviors rather than feature lists.

## 2. Paddle: what the code actually does

Pinned inspected source: Flexprice commit `bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`.

Primary files:

- [Paddle sync service](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/integration/paddle/sync_service.go)
- [Paddle webhook handler](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/integration/paddle/webhook/handler.go)
- [Paddle invoice sync workflow](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/temporal/workflows/paddle_invoice_sync_workflow.go)

### 2.1 Bootstrap subscription

`EnsureSubscriptionSynced`:

- returns the existing Paddle subscription mapping if already activated;
- if a bootstrap transaction ID is stored, returns the saved checkout URL;
- otherwise creates zero-value Paddle recurring catalog prices with a billing cycle;
- creates a $0 transaction with automatic collection mode;
- stores the Paddle transaction ID and checkout URL in Flexprice subscription metadata;
- expects the `subscription.activated` webhook to create the provider mapping.

This means Paddle is used to establish/retain a recurring subscription/payment-method relationship. The recurring subscription price itself is zero. It is not simply a normal Paddle recurring price equal to the plan amount.

### 2.2 Invoice collection

`SyncInvoice`:

- requires the Flexprice invoice to reference a subscription;
- returns early if an invoice-to-Paddle transaction mapping already exists;
- skips collection if AmountDue is nonpositive;
- syncs products to Paddle;
- ensures the underlying Paddle subscription is activated;
- creates a Paddle subscription charge using the positive invoice lines (or collapsed net amount for certain adjustments);
- then lists subscription transactions to find the resulting transaction and persists the integration mapping.

Consequences:

- the Flexprice invoice is the commercial calculation; Paddle collects the amount due;
- top-ups without a Flexprice subscription are not proven by this invoice-sync path;
- after `CreateSubscriptionCharge`, the code queries transactions only by Paddle subscription and `origin=subscription_charge`, ordered newest-first, then persists the invoice mapping. It does not correlate the returned transaction to an invoice-specific operation ID. Concurrent charges on one subscription can select the wrong transaction; a lost response before mapping can cause a retry to issue another charge;
- retrying after an unknown outcome must not create another charge;
- discounts, credits, taxes, proration and negative adjustment lines need explicit end-to-end reconciliation;
- this is not equivalent to Paddle owning the product's recurring plan price.

### 2.3 Standalone one-off collection is not currently demonstrated

The pinned source exposes `PaddleClient.CreateTransaction` and
`PreviewTransaction`, but that interface alone is not proof of a supported
Commerce-owned one-off payment flow.

The current `PaymentService.ProcessExternalPaddleTransaction` is explicitly
documented as transaction-completed webhook reconciliation (no
`CreatePaymentLink`). It requires a Flexprice invoice ID, creates a payment
with `DestinationTypeInvoice` and `ProcessPayment: false`, then reconciles
that invoice. The existing Checkout Session path is built around subscription
creation/modification, add-on changes, and wallet top-up cleanup; it does not
demonstrate a standalone provider payment that avoids Flexprice wallet,
subscription, and entitlement ownership.

Therefore, do not infer that calling the raw Paddle `CreateTransaction`
method is a qualified integration. The controlled build must either prove a
provider-only one-off operation with GetTok Commerce-supplied amount, currency,
payer, product/tax classification and durable transaction mapping, or defer
this capability. No live top-up or customer credit path is enabled by the
current GetTok module.

### 2.4 Webhook acknowledgement inconsistency

In the inspected handler:

- the top-level comment says it never returns errors so the webhook always receives 200;
- `transaction.completed` returns processing errors;
- malformed transaction payload returns nil after logging;
- customer-created and address-created errors are logged but swallowed;
- subscription-activated errors are logged but swallowed;
- unknown event types are ignored.

The exact HTTP route was also traced at the same pinned source revision: `internal/api/v1/webhook.go` reads the request body, verifies `Paddle-Signature`, extracts `event_type`, and invokes `WebhookHandler.HandleWebhookEvent` inline. The route does not persist a durable incoming-webhook receipt before dispatch. Its deferred default response is HTTP 200 for early returns; it switches to HTTP 400 for signature rejection and HTTP 500 only when the provider handler returns an error. Because the Paddle handler swallows customer-created, address-created, and subscription-activated processing errors and returns nil, those failures receive HTTP 200 and are not retried by Paddle. Transaction-completed processing errors propagate and receive HTTP 500. This confirms there is no durable inbox/retry boundary in this route/handler path; request logging is not a durable receipt.

Required correction in the controlled build: persist a tenant/environment/connection-scoped webhook inbox receipt keyed by Paddle notification identity before acknowledging delivery; process it asynchronously with idempotent state transitions, bounded retries, and held/reconciliation outcomes. Do not acknowledge an event as durably accepted until its receipt is committed. Keep signature rejection as a 4xx response. The exact event identity, uniqueness scope, retention, and duplicate/out-of-order behavior must be verified against Paddle's delivery contract.

**Provider idempotency constraint (revalidated against the official Paddle documentation):** Paddle Billing does not support client-supplied idempotency keys for arbitrary API operations. Its SDK guidance says a create request that times out may already have succeeded and must be reconciled by reading/listing the entity before another create attempt. Do not rely on an `Idempotency-Key` header, even if a custom HTTP client can attach one; the server does not promise to honor it. Flexprice `CustomData` is correlation metadata only, not provider idempotency. The charge operation record and one-shot `dispatch_started`/`outcome_unknown` state machine are therefore mandatory; unknown outcomes must be reconciled or held, never blindly resent. Source: [Paddle SDK libraries and idempotency guidance](https://developer.paddle.com/sdks/libraries/).

Required Paddle scenarios:

- webhook received, process crashes before DB commit;
- DB commit succeeds, HTTP response is lost;
- Paddle charge succeeds, Flexprice mapping persistence fails;
- duplicate webhook delivery;
- events arrive out of order;
- Paddle transaction is completed but invoice remains pending;
- subscription is paused/cancelled/past due externally;
- refund and adjustment/chargeback events arrive;
- Paddle API times out after accepting a mutation;
- customer has no valid address or changes billing country;
- invoice contains only credits/discounts or net zero;
- one-time top-up with no subscription.

**The selected adapter must not enable a payment capability until its applicable scenarios have deterministic durable outcomes.**

### 2.5 Existing payment replay can skip invoice reconciliation

The same pinned `internal/integration/paddle/payment.go` contains a second
recovery gap. `ProcessExternalPaddleTransaction` checks
`PaymentExistsByGatewayPaymentID` and returns nil immediately when a payment
record already exists. The invoice reconciliation step runs only after the
new-payment path. Therefore, if a prior delivery created the payment record but
failed before `ReconcilePaymentStatus` completed, a retry through this method
does not resume invoice reconciliation. The method itself has no durable
reconciliation-complete marker or retryable invoice-reconciliation state.

The controlled build must treat an existing payment as an idempotent receipt,
not as proof that the invoice transition completed. On replay it must verify the
invoice's payment state and resume idempotent reconciliation when needed. Tests
must inject failure after payment persistence and before invoice reconciliation,
then prove that the same transaction replay converges the invoice exactly once.
If another independent worker is intended to repair this state, its durable
ownership, retry policy, and end-to-end evidence must be traced before this
method is considered safe.

## 3. Paddle ownership options — sharper comparison

P1–P4 are source-research labels, not unresolved approval requests. The selected
delivery hardens the existing Flexprice adapter in the controlled fork (P4),
subject to capability qualification. Current alternatives and estimates are in
[the decision comparison](shared-billing-review-and-decisions.md#q2-provider-only-one-off-payment).

### P1 — Flexprice native Paddle

Best when Flexprice's own invoice-driven subscription-charge workflow supports all required lifecycle events and its webhook delivery can be made durable/retryable.

Advantages:

- one Paddle mutation owner;
- invoice, subscription and payment projection remain close to Flexprice;
- no duplicate payment evidence consumer;
- likely least integration code if it passes.

Weaknesses:

- current Paddle model is zero-value bootstrap plus invoice-driven charges;
- one-time wallet top-ups are not proven by the inspected subscription-linked invoice flow;
- webhook handler acknowledgement behavior needs qualification;
- provider mutation uncertainty and post-charge mapping need proof;
- refund/dispute/cancellation completeness is not established.

### P2 — Payments SDK owns Paddle; Flexprice performs provider fulfillment

The SDK can durably capture verified Paddle evidence and deliver it to Flexprice. But the SDK's own docs state that consumer delivery and credit fulfillment are separate local commit boundaries. It does not expose a distributed transaction between payment evidence and the commercial owner. Under ADR-0011 that owner is Commerce, not a Flexprice wallet.

The SDK currently documents:

- one monthly recurring price, quantity 1, no trial;
- independent one-time top-ups;
- checkout, webhook verification, provider reads/reconciliation, cancellation and payment-method updates;
- durable inbox, evidence revisions, replay protection and unknown outcomes;
- no trial, mixed basket/seats, plan-change/proration commands, pause/resume, manual invoices, off-session charging, provider usage billing or refund initiation.

This is not a drop-in replacement for Flexprice Paddle. Before P2:

- prove Flexprice can accept externally collected payment evidence without invoking its own Paddle mutations;
- define how invoice payment state is updated;
- define subscription creation/renewal and credit grant identities;
- make the SDK's required consumers commit durable receipts and effects;
- reconcile SDK evidence, Flexprice invoice state and Paddle provider state.

### P3 — new Go Paddle adapter

A Go adapter is not justified merely because Flexprice is Go. It duplicates webhook verification, durable inbox, mutation uncertainty, provider reads, reconciliation and operational support already addressed by the Payments SDK.

Consider a new provider adapter only if the existing Flexprice integration cannot safely meet a concrete requirement and the Payments SDK path is materially safer. Do not create a third payment state machine.

### P4 — modify the controlled Flexprice build

The current delivery path is a narrowly scoped maintained diff in the owner-created `agent-teams-ai/flexprice-compat` fork, based on an immutable official Flexprice revision. It changes the existing Paddle implementation and tests in place, without a full divergent billing-engine fork. The maintained diff must be pinned, reproducibly built and qualified against the exact image; those are requirements, not observed completion. Build directly from the reviewed fork commit; any exported patch is derived from that same source, not maintained as a parallel copy. No upstream PR is planned.

### Selected qualification ordering

1. Qualify the Flexprice-owned Paddle lifecycle against the exact patched image.
2. If a required native flow cannot be made safe within the bounded patch set, stop that flow rather than silently introduce a second Paddle owner.
3. Keep the Payments SDK as a separate product path; do not insert it into this Flexprice flow.
4. Reconsider a standalone adapter only for a demonstrated capability gap with a new scoped design; it is not part of this implementation.

GetTok Commerce remains the sole canonical commercial authority. Flexprice may be the sole Paddle mutation adapter for a delegated connection after qualification, but it must not become a second commercial record owner.

## 4. Subscription-scoped monetary grants: exact limitations

Inspected source:

- [subscription entitlement grant implementation](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/ee/service/entitlement_grant_subscriptions.go)
- [usage charge calculation](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/ee/service/billing_meter_usage.go)
- [subscription entitlement DTO](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/api/dto/subscription_entitlement.go)

A subscription-scoped monetary grant is a dollar allowance shared by every usage line on one subscription. It is not a separate wallet per product or per line.

The implementation rejects or constrains:

- subscription with minimum spend/commitment;
- coexistence with feature entitlement grants on the same subscription;
- usage line with cadence different from subscription cadence;
- meter configured never to reset;
- unsupported grant pricing configurations;
- some incompatible windows/aggregation combinations.

Creation checks whether entitlement alerts are enabled. If not, it returns an error instructing the operator to contact Flexprice support. This makes the CE feature flag and its evaluator/worker availability a hard qualification gate.

### Consequence for multi-product plans

Safest initial model:

- one GetTok Commerce billing account and shared purchased wallet only where explicitly authorized;
- separate canonical GetTok Commerce subscriptions per product when each product has its own included monetary allowance; Flexprice may hold only provider projections needed for invoice execution;
- one external commercial purchase may create/renew those product subscriptions only if the selected payment orchestrator can coordinate them without double charging;
- distinct meter/product dimensions ensure one usage event is attributed to exactly one product subscription.

Do not assume that a single plan with two subscription monetary grants gives two isolated per-product pools. The grant applies across all compatible usage lines of that subscription.

If the commercial UX must present one bundle with separate product allowances, qualify:

1. one external package -> multiple internal subscriptions, one Paddle collection;
2. one subscription -> multiple feature meters/grants with product-specific filters;
3. a small explicit allowance allocator outside Flexprice, while GetTok Commerce remains sole spendable-wallet and commercial-ledger authority; Flexprice may produce derived invoice artifacts.

Option 1 is the clearest semantic boundary but requires lifecycle orchestration. Option 2 is smaller only if the feature grant semantics really enforce the desired product separation. Option 3 risks rebuilding part of the billing engine and should be avoided unless required.

## 5. GetTok boundary: exact distinction between financial and execution facts

The phrase "GetTok keeps usage" is ambiguous unless the facts are separated.

### GetTok must retain

- raw provider usage (input/output/cached/reasoning tokens where available);
- actual provider cost and provider billing metadata;
- model, provider, fallback and attempt identity;
- execution/request lifecycle, stream termination and retry outcomes;
- technical RPM, concurrency, payload and safety limits;
- durable execution result and an outbox for commercial usage delivery;
- audit evidence needed to explain why a request was executed.

### GetTok Commerce must own canonical commercial state

- customer purchased-credit balance and credit grants;
- customer commercial wallet and credit ledger;
- subscription and plan state;
- included commercial allowances;
- customer-facing usage rating and effective price terms;
- commercial debit, credit, expiry, refund and settlement effects.

Flexprice may retain only provider-side invoice/payment/rating projections
derived from Commerce-owned terms. It must not independently own or mutate any
of the above commercial facts. Its wallet and subscription-grant code remains
useful for understanding provider capabilities and incompatibilities, not as
the target system of record.

### Important: do not conflate provider cost with customer price

Example:

- provider cost for an execution: $0.012;
- customer-facing rated usage: $0.025;
- gross contribution: $0.013 before other costs.

GetTok must preserve provider cost as an operational fact. GetTok Commerce owns the customer-facing price terms and the canonical commercial amount. Flexprice may calculate or emit an invoice only as a provider operation derived from those terms; it must not apply an independent competing price. Provider cost and customer commercial price are separate measures and must never be netted into one field or debited twice.

### What to do with GetTok's existing wallet and settlement code

Do not delete all billing/settlement code. Classify by actual responsibility:

- customer commercial funding, wallet, subscription, and settlement authority: retain in GetTok Commerce; expose only narrow provider operations where qualified;
- execution settlement and provider cost: retain in GetTok;
- reservation used for a particular task execution: inspect whether it is an operational concurrency/task budget or a customer commercial hold;
- API-key quota: retain only if it is a technical safety cap or a clearly defined local admission cache, not a second commercial balance;
- subscription allocation and wallet debit: disable for migrated commercial customers after Flexprice cutover;
- reporting: retain technical projections, but mark commercial projections as read-only and source-versioned.

GetTok's existing settlement code includes transaction-scoped payer locks, replay identities, reservation/capture/release and subscription allocation. Some paths are task-specific; they do not prove that generic API requests can be authorized against Flexprice. However, they show that replacing GetTok's entire settlement layer would be an architectural mistake.

The migration must preserve request idempotency and provider-cost accounting while removing duplicate customer financial authority.

## 6. Usage event contract and delivery

A robust event should include:

- stable event ID and schema version;
- Flexprice tenant/environment mapping;
- billing customer ID and product ID;
- product tenant/organization reference (opaque);
- resource/meter ID;
- execution ID, request ID and provider attempt IDs;
- original event timestamp (preserved on retries);
- model/provider and token dimensions;
- raw usage facts;
- billable amount and currency only if GetTok owns pricing;
- provider cost and cost currency as separate fields;
- outcome and correction/reversal reference if required.

Persist execution result and outbox atomically in GetTok's own database. Deliver at least once. Do not assume a Kafka publish acknowledgement means Flexprice has durably applied usage.

The receiver must persist event identity and body digest, return/record a durable accepted result, and reconcile:

- produced events;
- accepted events;
- aggregated meter usage;
- evaluated entitlements;
- invoice lines;
- provider costs.

Define correction events rather than mutating a previously delivered event. Late usage and period closure must have an explicit policy.

### 6.1 Flexprice acceptance and deduplication are separate boundaries

The audited Flexprice source baseline (`bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`) was revalidated against current public `main` merge commit `409ade1266dffecf172dcf47654554fb3b8dadad` (first parent `15cafec67952f6e8ea1eb9f31c77c71cd7705e9`). The event API and meter-usage implementation blobs remain unchanged; current config and deployment artifacts were also read separately.

- POST /v1/events calls EventService.CreateEvent, publishes the event, and returns HTTP 202 with the event ID. This proves publisher acceptance only; it does not prove that the meter-usage consumer inserted, rated, or invoiced the event.
- The public ingestion path does not itself persist an idempotency receipt keyed by event_id. The event ID is carried into the event pipeline, but the API's 202 is not a durable processing receipt.
- The meter-usage consumer optionally acquires a Redis lock keyed by event ID. The TTL is 24 hours. The Go struct default and internal/config/config.yaml set single-event RedisDeduplicationEnabled=false; bulk meter usage defaults it to true. The Helm chart's values.yaml sets meterUsageTracking.redisDeduplicationEnabled=true, while the meter-usage consumer itself is disabled by default in that chart. A Helm deployment that enables the consumer may inherit true unless overridden. The effective setting must therefore be read from the rendered ConfigMap and actual running configuration for the exact controlled deployment; do not infer production behavior from the Go default or Helm value alone.
- Both single-event and bulk consumers fail open when Redis lock acquisition errors: the error is logged and processing continues. Even when enabled, Redis deduplication is not a hard exactly-once fence during Redis outages or lock failures. When a lock is acquired, successful processing leaves it to expire; a processing failure releases it for retry.
- The raw events and derived meter_usage ClickHouse tables use ReplacingMergeTree(ingested_at). The meter-usage sort key includes tenant, environment, external customer, meter, original timestamp and event ID. Invoice-creation billing sets UseFinal=true; analytics/other reads may not. Invoice aggregation can logically collapse same-key replays with FINAL, while non-FINAL projections remain merge/eventually consistent. This is not a provider-side transactional idempotency key or an API receipt, and behavior depends on identical event identity/timestamp and the billing query's UseFinal setting.

**Required qualification:** inject a known event ID, lose the HTTP response, replay it within and beyond the 24-hour lock horizon, and reconcile raw events, meter-usage rows, FINAL billing aggregates, entitlements and invoice lines. Repeat with single-event Redis dedup disabled, enabled, and with Redis unavailable/lock acquisition failing; also inject a processing failure that releases the lock. Verify invoice-creation FINAL queries retain one logical contribution and separately record any repeated non-FINAL projections or post-insert side effects. Do not claim exactly-once ingestion or a fixed effective deployment setting from the 202 response alone.

Pinned source references: [events API handler at baseline](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/api/v1/events.go), [event service at baseline](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/ee/service/event.go), [meter-usage tracking at baseline](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/ee/service/meter_usage_tracking.go), [current config struct](https://github.com/flexprice/flexprice/blob/409ade1266dffecf172dcf47654554fb3b8dadad/internal/config/config.go), [current config.yaml](https://github.com/flexprice/flexprice/blob/409ade1266dffecf172dcf47654554fb3b8dadad/internal/config/config.yaml), [current Helm values](https://github.com/flexprice/flexprice/blob/409ade1266dffecf172dcf47654554fb3b8dadad/internal/ee/infrastructure/helm/flexprice/values.yaml), [current Helm ConfigMap template](https://github.com/flexprice/flexprice/blob/409ade1266dffecf172dcf47654554fb3b8dadad/internal/ee/infrastructure/helm/flexprice/templates/app/configmap.yaml), [UseFinal source semantics](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/internal/types/subscription.go), [raw events schema](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/migrations/clickhouse/000001_create_events_table.up.sql), [meter-usage schema](https://github.com/flexprice/flexprice/blob/bfd81d7bc373b6b4fb25681df0a2b3b1973662e8/migrations/clickhouse/000007_create_meter_usage.sql).

## 7. Parallel spend: distinguish three different controls

1. **Concurrency cap:** limits how many requests are in flight. It reduces maximum exposure but is not a financial reservation.
2. **Bounded overage budget:** explicitly accepts a maximum operator-funded loss per customer/time window. It can be a practical initial policy.
3. **Atomic reservation:** deducts or holds a budget before execution and captures/releases after completion. It provides stronger financial admission but adds state transitions and recovery obligations.

A balance cache, Redis lock or asynchronous metering event is not atomic financial reservation.

### Selected direction and bounded alternatives

The owner delegated the remaining engineering choices. The current selection is
legacy observation-only shadow first, with Commerce-owned PostgreSQL reservation
for a later strict-bounds profile. Flexprice never owns the canonical available
or held funds. Bounded overage is an alternative only with a numerical exposure
ceiling; a specialized ledger requires a demonstrated unmet requirement.

The [current comparison](shared-billing-review-and-decisions.md#q1-parallel-spend-and-reservation-authority)
records production/test estimates and C/N/U. The managed profile must quantify
maximum exposure, commercial evidence expiry, concurrency and expensive-task
limits before enablement. This requirement does not defer routine implementation
to a new owner-approval round or turn provider outage into commercial authority.

## 8. Capability qualification questions

|Question|Why it matters|Evidence needed|
|---|---|---|
|Are optional provider grant projections usable in the selected build?|They cannot become canonical allowances or admission authority|Exact source/build and projection-only lifecycle evidence if this capability is used|
|Does Paddle native integration support one-time top-ups?|Existing invoice path requires subscription|standalone top-up sandbox E2E|
|How are Paddle webhooks durably acknowledged?|Avoid lost payment/credit fulfillment|trace HTTP ingress, signature verification, inbox, retry worker|
|How are refunds/disputes handled?|Avoid retaining credits after chargeback|provider event matrix + E2E|
|Can one paid package create multiple product subscriptions?|Avoid duplicate Paddle charges|orchestration E2E|
|Are product meters mutually exclusive?|Avoid duplicate usage rating|cross-subscription event attribution test|
|Can the consumer obtain versioned Commerce evidence within its operating limits?|Commercial evidence has a hard expiry; Flexprice does not authorize admission|Producer/consumer latency, revision, expiry and outage tests|
|Can GetTok preserve a durable usage outbox?|Avoid lost commercial charges|crash/replay E2E|
|Can Flexprice consume GetTok-owned price terms without repricing?|Avoid dual pricing authority|provider contract and invoice parity E2E|
|What does GetTok's existing reservation actually reserve?|Avoid deleting useful execution protection or mistaking it for wallet hold|trace callers, transaction boundaries and failure recovery|

## 9. Qualification sequence and parallel work

Follow the [phased implementation plan](shared-billing-flexprice-implementation-plan.md).

1. Pin controlled fork source and qualify its build/configuration for the chosen profile.
2. Implement explicit host enrollment and durable completion intake; commit native legacy settlement, outbox and retained receipt atomically.
3. Exercise local recovery, numerical precision, connection fencing and legacy compatibility without waiting for optional payments.
4. Qualify provider usage receipt, logical aggregation, dedup failure and held ambiguous outcomes on the actual stack.
5. In parallel, design/test Commerce evidence and strict-bounds reservation/capture under its own authority.
6. For a payment-enabled profile, qualify the existing controlled Paddle adapter, durable operations/inbox and partial payment/invoice recovery, with one canonical Commerce grant.
7. Test relevant refunds, disputes, cancellations, tax/currency/quote mismatches and unknown effects before enabling that capability.
8. Perform scoped migration, one-writer, restore and operating-limit tests. Usage-only scope does not depend on unused payment capabilities.

These are acceptance requirements, not completed E2E. Preserve source evidence
for each actual test and do not replace a missing sandbox with a mock claim.

## 10. Recommendation after this review

GetTok Commerce is the canonical commercial authority. Flexprice remains only a replaceable billing-provider candidate. Do not add TigerBeetle or Formance now. Do not create a new Go Paddle adapter if the existing provider adapter can be qualified. Do not delete GetTok billing or settlement code.

First qualify whether Flexprice can execute the required billing and Paddle provider workflows without independently owning GetTok subscriptions, entitlements, spendable balances, or pricing. Flexprice may own Paddle mutations for one delegated connection; Payments SDK remains an alternative only for a different flow where it is the sole Paddle writer. Reject any design that introduces two payment or commercial-state writers.

For parallel spend, preserve legacy behavior during shadow and use Commerce-owned reservation for the selected strict-bounds profile. Bounded overage needs a numerical risk ceiling. A specialized ledger is not justified by speculative scale claims; retain the smallest qualified authority.

The final GetTok boundary is strict:

- GetTok Commerce owns canonical commercial money, plans, pricing, subscriptions, entitlements, credits, balances, ledger, quotas, reservations and settlement.
- Flexprice is a replaceable billing-provider candidate and may hold only provider-owned operational records or read-only versioned projections.
- GetTok runtime owners retain execution, provider cost, technical limits and durable raw usage evidence.
- Paddle owns external payment facts; exactly one selected adapter mutates each delegated Paddle account.
- No second customer wallet, no double rating, no dual writer, and no silent fallback between managed and independent TokenRouter billing modes.

The owner has authorized engineering and selected the controlled provider direction. This research supplies evidence; it does not certify a runtime or replace the applicable release and customer-fund cutover gates.

## 11. Additional deep findings from the full Paddle execution path

This section was added after tracing the Temporal workflow, integration dispatcher,
HTTP route, webhook handler, invoice sync and the relevant tests together. It
supersedes any earlier shorthand that described Paddle as merely "zero-dollar
bootstrap plus invoice charge."

### 11.1 Temporal prevents some duplicate workflow starts, not duplicate provider effects

The current Temporal service generates a deterministic workflow ID from the
invoice ID for `TemporalPaddleInvoiceSyncWorkflow`. This prevents two open
workflows for the same invoice from starting concurrently. The Paddle invoice
workflow also retries its activity up to three attempts.

That is useful, but it is not an external mutation idempotency guarantee. An
activity can:

1. successfully create a Paddle subscription charge;
2. fail while listing the resulting transaction, reading it, or persisting its
   Flexprice mapping;
3. return an error to Temporal;
4. be retried while the invoice mapping is still absent;
5. create another Paddle charge.

The invoice mapping is the first guard in `SyncInvoice`, but it is written
only after the Paddle mutation and follow-up reads. The invoice metadata update
failure is logged and ignored; mapping persistence failure is returned. Neither
case proves the provider mutation did not happen.

**Required correction/evidence:** persist an explicit local charge-attempt record
before the external mutation, with invoice ID, deterministic operation key,
payload digest, status (prepared/submitted/outcome_unknown/confirmed/failed),
and a durable Paddle transaction/charge identity. After an unknown outcome,
reconcile the exact operation before another mutation. A local lock alone does
not solve a crash after Paddle accepted the charge. Prefer a provider-supported
idempotency key or a durable mapping returned directly by the mutation. If
Paddle's subscription-charge API cannot provide that, a safe reconciliation
strategy is mandatory.

### 11.2 Transaction lookup by "latest subscription charge" is unsafe under concurrency

The Paddle API contract is important here: `CreateSubscriptionCharge`
returns the updated subscription entity, not the transaction created by the
charge. Paddle explicitly says immediate one-time charges are not held on the
subscription response and must be discovered by listing transactions for that
subscription. Flexprice therefore has to perform a follow-up lookup; discarding
the subscription response is not, by itself, the root defect.

The current `SyncInvoice` lists the newest `subscription_charge` transaction
for the subscription with `per_page=1` and assumes it belongs to the invoice
just charged.

Different invoices on the same Paddle subscription have different deterministic
Temporal workflow IDs and can run concurrently. Therefore two charges can
interleave:

- invoice A creates charge A;
- invoice B creates charge B;
- A lists the newest transaction and receives B;
- both invoice mappings can be associated with the wrong transaction, or one
  may fail to find its expected state.

This is a code-derived race, not a reproduced live Paddle incident. The current
unit tests exercise ordinary sync and already-synced cases but do not include
concurrent invoice charges on one Paddle subscription.

Paddle's list-transactions API supports `subscription_id`, `origin` and
`created_at[GT]` filters; transaction and price objects support
`custom_data`. A durable local operation ID can therefore be carried through
the charge-item metadata if the exact subscription-charge endpoint preserves
it. That round-trip must be verified in sandbox, not assumed from the generic
custom-data docs.

**Required correction/evidence:** persist the local operation before the
mutation; fence unresolved charges per subscription; capture a pre-call
watermark; list by subscription + `subscription_charge` origin + creation-time
lower bound; and match the exact operation correlation plus the full item,
currency and amount fingerprint. If exactly one candidate cannot be proven,
leave the operation unknown/held for reconciliation. Never select by newest
transaction alone. Add a concurrent two-invoice test with deliberately
interleaved create/list responses and assert that each invoice maps only to its
own Paddle transaction.

### 11.3 The current Paddle path is subscription-dependent; standalone wallet top-up is not proven

The inspected `SyncInvoice` explicitly rejects an invoice without
`subscription_id`. Flexprice's wallet purchased-credit path creates a
`ONE_OFF` invoice with `wallet_transaction_id` metadata and can leave the
wallet transaction pending until payment succeeds.

The inspected Paddle subscription invoice sync requires a subscription. I did
not find a corresponding Paddle-specific standalone top-up checkout/charge
path in the inspected integration files. The presence of a generic
`/wallets/:id/top-up` endpoint does not prove that a standalone top-up can be
paid through Paddle.

This is particularly important because our product explicitly needs users to
buy additional token packs without necessarily buying a recurring subscription.

**Required correction/evidence:** run a real sandbox scenario creating a
purchased-credit invoice with no subscription and pay it through the proposed
Paddle integration. Verify that:

- checkout/collection is created;
- a completed Paddle transaction is correlated to the exact top-up invoice;
- the external payment record is created idempotently;
- one idempotent Commerce purchased-credit transition completes; no Flexprice spendable wallet is created or credited;
- duplicate and out-of-order webhooks do not double-credit;
- failed/abandoned checkout retains a classified payment operation and does not grant credits;
- refund/chargeback has a defined credit-reversal policy.

If native Flexprice Paddle does not support this, the gap is concrete and must
be resolved before enabling this payment capability. Do not assume that adding a subscription ID to
every top-up is a valid workaround: it can change the commercial contract and
create artificial subscriptions.

### 11.4 Paddle webhook ingress and handler have two separate acknowledgement layers

The HTTP route verifies the Paddle signature and then calls the integration
handler. It returns HTTP 500 when that handler returns an error. The integration
handler itself, however, has inconsistent behavior:

- `transaction.completed` returns payment-processing errors;
- `subscription.activated` logs processing errors and returns nil;
- customer/address events log errors and return nil;
- malformed event payloads are logged and swallowed;
- unknown event types are ignored.

Thus a failed subscription activation may receive HTTP 200 and will not trigger
Paddle retry. The subscription mapping/activation may remain incomplete until
manual or other reconciliation. This is different from a durable inbox that
accepts the event first and processes it asynchronously.

The route's tests currently cover only no-connection and connection-lookup
failure. They do not demonstrate crash-safe event persistence, duplicate event
handling, retry after failed subscription activation, or an end-to-end recovery
path.

**Required correction/evidence:** prove the route stores verified raw webhook
bytes and provider event identity durably before returning 2xx, or change the
handler to return retryable failures consistently. For events intentionally
ignored, persist an explicit ignored/unsupported disposition. Add tests for
subscription activation mapping failure, customer mapping failure, malformed
payload, duplicate event, out-of-order event, worker crash and replay. Verify
signature verification happens on unchanged raw bytes (the route currently
reads raw body before verification, which is correct).

### 11.5 Payment record idempotency is useful but not a full transaction

For `transaction.completed`, Flexprice resolves the invoice mapping, retrieves
the Paddle transaction and checks whether a payment already exists by
gateway-payment ID. It then creates an external payment, marks it succeeded,
and reconciles the invoice.

This protects ordinary duplicate delivery after the payment record exists.
However, the payment record creation, succeeded update and invoice reconciliation
are separate operations. If payment creation succeeds but updating its status
fails, the code attempts to delete the payment record. If cleanup also fails,
a partial record may remain. If reconciliation fails after payment succeeds,
retry relies on payment existence and the payment/invoice reconciliation state
being correctly repairable.

**Required correction/evidence:** fault-inject failures after each local step.
Prove a retry can finish reconciliation when a succeeded payment already
exists, and that a partially created payment cannot permanently block recovery.
Verify uniqueness at the database level for provider/account/environment +
gateway transaction ID, not only with a read-before-write check.

### 11.6 Refund and lifecycle event coverage is not established

The inspected Paddle handler currently dispatches only:

- `transaction.completed`;
- `customer.created`;
- `address.created`;
- `subscription.activated`.

It does not dispatch Paddle subscription cancellation, pause, resume, past-due,
payment-failed, adjustment/refund or dispute events in this handler. This does
not prove that no other reconciliation job or API path exists, but the current
webhook path is insufficient evidence for a complete lifecycle.

**Required correction/evidence:** create a provider event matrix from the
actual Paddle events enabled in the account. For every event define whether it
changes Flexprice payment, invoice, subscription, wallet or entitlement state;
whether it is accepted, ignored or held; and how it is replayed/reconciled.
Include provider-side cancellation and dispute/refund. A product must not keep
spendable credits after a confirmed chargeback without an explicit risk policy.

### 11.7 Test coverage is much narrower than the financial risk surface

At the inspected commit, Paddle sync tests include:

- already-mapped customer;
- already-mapped subscription;
- bootstrap transaction already stored;
- subscription bootstrap creation;
- already-synced invoice;
- non-catalog charge items;
- netted proration charge;
- nothing owed;
- invoice with amount due but no chargeable line.

The inspected Paddle HTTP route tests include only no connection and
connection lookup failure. I found no tests in these files for:

- concurrent invoices on the same subscription;
- provider mutation accepted but response lost;
- transaction created but mapping persistence failed;
- exact invoice-to-transaction correlation under interleaving;
- standalone purchased-credit top-up;
- webhook activation failure/replay;
- refunds, disputes and subscription cancellation;
- full provider-payment-to-Commerce-credit E2E for the selected integration; native Flexprice wallet tests do not prove this boundary.

This does not mean the entire repository has no related tests elsewhere. It
means these specific high-risk cases are not covered by the inspected Paddle
test suites and must be searched/qualified before claiming completeness.

## 12. Revised Paddle decision guidance

The controlled fork must correct and qualify the selected adapter's actual
capabilities. Provider source availability does not prove safe delivery:

- correlate the exact transaction, without newest-transaction fallback;
- preserve unknown mutation outcomes and never blindly create a second charge;
- prove provider-only standalone collection before enabling paid top-ups;
- durably capture verified webhooks and resume partial invoice reconciliation;
- cover refund/dispute/cancellation for the enabled payment profile.

Payments SDK remains an alternative for an independently delegated flow. Its
durable evidence protocol does not create a distributed transaction with
Flexprice or Commerce, and it does not justify two writers for one connection.
Fix the generic defects in the owned fork with regression tests; no upstream PR
or upstream acceptance is a prerequisite. A new adapter is not justified by
language preference or a lower initial LOC count.

Optional payments do not block provider usage qualification or local Commerce
contract work. Every enabled financial capability needs durable custody,
unknown-outcome handling and idempotent Commerce fulfillment before launch.

## 13. Important CE nuance: subscription grants can be invoice-correct without being realtime admission authority

A deeper trace of the grant evaluator and the PR #2787 build split reveals a
distinction that must be explicit in our architecture.

The subscription grant PRD says grant windows are opened/evaluated by two
triggers: scheduled usage-alert evaluation and invoice creation. It explicitly
states that an ordinary API read does not open a window.

The implementation confirms:

- `CreateSubscriptionEntitlementGrant` refuses creation unless both
  deployment-level `UsageAlerts.Enabled` and
  `UsageAlerts.EntitlementAlertsEnabled` are enabled, and the tenant's
  `entitlement_alert_config` is enabled.
- Meter-usage post-insert dispatch schedules the usage-alert Temporal workflow
  when `UsageAlerts.Enabled` is true.
- PR #2787 proposes moving the usage-alert Temporal workflow/activities into
  the EE build and disabling `usage_alerts.enabled` by default in Community.
- Invoice calculation independently calls
  `refreshEntitlementGrantsForInvoice`, which invokes
  `EvaluateAndAlertEntitlementGrants` before it bills the invoice.

Therefore the precise conclusion is:

1. The grant evaluator and invoice-time refresh may still be available in CE;
   this must be proven in the exact CE build.
2. If the CE deployment has no usage-alert workflow worker, the scheduled
   realtime grant-window refresh is not available through that workflow.
3. Invoice-time refresh can still measure grants before invoicing, so
   invoice correctness may be preserved even when runtime grant snapshots are
   stale or windows have not yet opened.
4. This does **not** prove that Flexprice's entitlement read API is a
   sufficiently fresh per-request AI admission authority in Community.
5. Enabling `usage_alerts.enabled` in CE without the corresponding worker may
   schedule workflows that no worker executes; do not assume setting the flag
   restores the Enterprise workflow.

For our use case this changes the provider qualification: Flexprice
entitlement/grant freshness is not an admission concern because GetTok Commerce
owns canonical entitlements and allowance state. Flexprice grant evaluation
may be studied only to qualify provider-side invoice/rating projections; it
must not authorize requests, own spendable balances or independently debit
credits.

Required CE experiment:

- start with the official Community image and default config;
- create a subscription with a subscription-scoped monetary grant;
- determine the exact config and tenant setting required to create it;
- ingest usage and observe whether a grant window opens before invoice time;
- read the subscription entitlement/remaining amount immediately and after
  delayed usage;
- disable Temporal usage-alert workers and repeat;
- create/compute/finalize an invoice and verify invoice-time refresh measures
  the correct windows and reduces the correct lines;
- verify API reads after invoice calculation and after a late event;
- repeat for hour/day/week and subscription-period windows.

Do not label subscription monetary grants "realtime" or use them as strict
request authorization until this test proves freshness in the selected CE
deployment. The runtime gate must define its own freshness and fail-closed
policy.

## 14. Revised launch-critical Flexprice gaps

After the deeper trace, the first qualification gate should prioritize these
items in order:

1. **Standalone purchased-credit top-up through Paddle** — the inspected
   invoice-sync path requires `subscription_id`, while wallet top-up creates
   a one-off invoice. Prove the exact top-up path.
2. **Paddle charge idempotency and transaction correlation** — the current
   service creates a subscription charge, then selects the newest transaction
   on the subscription. Prove exact matching and safe retry after an unknown
   mutation result.
3. **CE subscription-grant freshness** — invoice-time evaluation and scheduled
   realtime evaluation are distinct; qualify the Community deployment.
4. **Webhook durability and full lifecycle** — especially activation errors,
   refunds, disputes, failed renewals and cancellation.
5. **GetTok durable usage outbox and one pricing owner** — avoid missing or
   double-rated usage.
6. **Only then** optimize the admission policy or consider an external ledger.

This ordering is more useful than beginning with a generic load test: it first
proves that the selected platform can correctly sell the product and deliver
the promised credits/quota.

## 15. License/build status — owner confirmation received

The owner confirms that Flexprice maintainers explicitly confirmed in private
messages that the required billing modules may be used under the agreed
Community licensing terms. Treat this as the owner's current upstream
confirmation; do not keep licensing as an unresolved technical blocker or
repeat the request for the same permission.

The source/build distinction remains relevant for reproducibility, not as a
reason to reopen the confirmed rights question:

- PR #2787 proposes a default Community build with no `ee` build tag and an
  Enterprise build using `-tags ee`.
- It moves SAML and the usage-alert Temporal workflow into a new top-level
  tagged `ee/` package.
- It explicitly keeps the historical `internal/ee/service` billing,
  invoicing and subscription service layer untagged and present in both builds.
- PR #2787 was unmerged and substantially stale relative to main at the
  inspected snapshot. Current main still defaults its Dockerfile to
  `BUILD_VARIANT=Enterprise`.

**Decision:** accept the owner's reported private upstream confirmation for
project planning. Still qualify the exact current/rebased Community build,
source commit and release artifact before deployment. This is a build
reproducibility/release task, not a request to obtain permission again. Do not
derive self-hosted cost from Cloud Basic/Build/Scale pricing.

## 16. Paddle ownership decision — recommended path

**Selected boundary: GetTok Commerce is the sole commercial authority.
Flexprice is the delegated Paddle provider for a qualified connection. Repair
its existing Go adapter in the controlled fork and build the reviewed source
commit. No upstream PR, second payment service, parallel SDK writer or full
commercial-engine divergence is part of this task.**

This recommendation follows the actual source layout:

- Flexprice already has a Go `PaddleClient` interface and concrete client
  wrapping the official Paddle Go SDK.
- Its `PaddleSyncService` owns customer/product/subscription/invoice sync.
- Its Paddle webhook handler and payment service already reconcile external
  Paddle transactions into Flexprice payments and invoices.
- `PaddleClient` already exposes `CreateTransaction`; the missing standalone
  top-up path is a gap in orchestration, not evidence that we need another
  provider client.

### 16.1 Why not the existing TypeScript Payments SDK here

The SDK is a strong, separately useful payment-evidence product, but its
current contract is not a drop-in provider implementation for Flexprice:

- it is TypeScript/Node, while Flexprice's billing and integration runtime is
  Go;
- the 0.5.0 packages are source-workspace packages, not published npm releases;
- its first Paddle profile is one monthly recurring price, quantity one, no
  trial, plus independent one-time purchases;
- manual invoices, off-session charges, proration plan-change commands,
  provider usage billing and the wider invoice lifecycle are explicitly
  outside its command profile;
- it owns durable payment facts and delivery, whereas Flexprice already owns
  invoice/payment/subscription reconciliation.

Putting it in front of Flexprice would require a separately deployed Node
runtime, a durable SDK-to-Flexprice evidence consumer, mapping and repair
protocol, and a single clear owner for provider subscriptions and payment
state. If Flexprice still calls Paddle, we have two writers. If Flexprice no
longer calls Paddle, we must build and qualify the missing evidence-to-invoice
bridge. Neither is the smallest reliable change for this integration.

Keep the SDK independent for applications where it is deliberately the
payment owner. Do not make it a second Paddle owner for the same Flexprice
merchant account and commercial flow.

### 16.2 Why not write another Go adapter or a standalone service

The existing `internal/integration/paddle` package already is the Go adapter.
It uses Paddle's official Go SDK (Flexprice main currently pins v4.2.0).
Rewriting the HTTP client would duplicate the official SDK's typed requests,
pagination, error and webhook-verification code. The official SDK does not
supply financial idempotency or exactly-once semantics; custom code would
still need the same local operation journal and recovery protocol.

A new Go microservice would add network failure modes, another durable store,
another deployment, and an evidence-delivery bridge into Flexprice. It would
not remove the Paddle API's unknown-outcome problem. If upstream refuses a
necessary fix, a narrow Go adapter change inside a pinned Flexprice fork is
the fallback—not a new standalone service.

### 16.3 Paddle API facts that constrain the fix

Paddle documents that arbitrary API operations do not accept client-supplied
idempotency keys. Therefore no language SDK can make a create operation
exactly-once by itself. A network timeout after the provider accepted a
mutation must become a durable `outcome_unknown`, not an automatic retry.

Paddle's `POST /subscriptions/{id}/charge` intentionally returns the updated
subscription, not the transaction. Paddle says immediate one-time charges are
not held on the subscription response and must be discovered by listing
transactions with the `subscription_id` filter. This means the current list
step is required by the API; the defect is selecting the newest transaction
without proving that it belongs to this Flexprice invoice.

The list-transactions API supports filtering by `subscription_id`, `origin`
and `created_at` (including greater-than bounds), and transaction/price
objects support `custom_data`. Use a durable local operation ID in the
charge-item correlation metadata where Paddle returns it, then verify that
the discovered transaction matches the exact operation, subscription,
currency, amount and item fingerprint. Confirm the metadata round-trip in a
Paddle sandbox before depending on it. Never select solely by newest timestamp.

### 16.4 Required bounded changes to the existing adapter

1. **Durable pre-mutation operation.** Before calling Paddle, persist a local
   operation keyed by provider account, environment and Flexprice invoice,
   with immutable request fingerprint, subscription ID, amount/currency,
   item identities and state. Use a unique constraint so duplicate workflow
   attempts resolve to the same operation.
2. **Dispatch fence.** Persist `dispatch_started` and an attempt identity
   before the external request. If the process crashes or the response is
   lost, preserve `outcome_unknown`; never automatically issue a second
   charge from a new Temporal activity attempt.
3. **Subscription charge serialization.** Allow only one unresolved immediate
   charge operation per Paddle subscription. Use a durable lease/CAS or
   partial-unique active-operation constraint; do not hold a database
   transaction open across the Paddle network call. An unknown operation
   blocks another charge until reconciled or explicitly resolved.
4. **Exact transaction correlation.** Record the pre-call transaction
   watermark/time, query by subscription + `subscription_charge` origin +
   creation-time lower bound, and match the operation correlation plus full
   transaction fingerprint. Zero candidates means continue reconciliation;
   multiple candidates or a mismatch means durable review. Do not bind the
   latest transaction by default.
5. **Standalone wallet top-ups.** Add an explicit no-subscription path using
   Paddle `CreateTransaction`, which returns the transaction ID directly.
   Put the local operation/invoice reference in transaction `custom_data`,
   persist the returned transaction mapping, and reconcile provider invoice
   evidence into the Commerce-owned fulfillment contract without a Flexprice wallet mutation. A one-off top-up must not create an
   artificial subscription merely to fit the existing subscription-charge
   path.
6. **Webhook custody and recovery.** Verify the unchanged raw body, durably
   deduplicate by Paddle event ID, persist the event before HTTP 200, and
   process asynchronously. Do not swallow failed `subscription.activated`,
   customer/address mapping or malformed supported events after acknowledging
   them. Preserve unknown events as classified observations.
7. **Idempotent local settlement.** Enforce provider/account/environment +
   transaction ID uniqueness at the database boundary. Make payment creation,
   success transition, provider invoice reconciliation and Commerce fulfillment
   observation independently repairable after failure; a payment-exists check alone is
   not the invariant.
8. **Lifecycle completeness.** Qualify transaction completion/failure,
   subscription activation/update/cancellation, refunds/adjustments and
   disputes. Explicitly state which events are unsupported and how they are
   reconciled; do not silently discard adverse financial evidence.

### 16.5 E2E gates before production

- Two invoices on the same Paddle subscription with interleaved create/list
  responses; each invoice must map to its own transaction.
- Paddle accepts a charge but the HTTP response is lost; no duplicate charge
  is created on retry.
- Paddle accepts a charge but local mapping persistence fails; recovery finds
  and binds the original transaction.
- Two workers race the same invoice; only one provider mutation occurs.
- Two different invoices attempt immediate charges for the same subscription;
  the durable per-subscription operation fence is respected.
- Standalone collection without a subscription results in one Commerce grant
  and no Flexprice spendable credit.
- Duplicate, delayed and out-of-order webhooks do not double-create payment
  records or wallet credits.
- Failures between payment creation, succeeded status, invoice reconciliation
  and Commerce fulfillment observation are recoverable.
- Refund/adjustment/dispute events cannot leave purchased credits spendable
  without an explicit owner policy.

### 16.6 Fork policy and estimated scope

The selected delivery maintains a narrow source diff in the controlled Flexprice
fork against an immutable official source revision. The owner ruled out upstream
PRs. Record the reviewed fork commit, allowlisted diff and exact image digest;
requalify deliberate base upgrades. Any exported patch derives from that commit,
without a second maintained series. See [the internal delivery plan](shared-billing-flexprice-internal-delivery.md).

The [implementation plan](shared-billing-flexprice-implementation-plan.md) and
[provider-local plan](https://github.com/agent-teams-ai/flexprice-compat/blob/main/compat/plan.md)
own the current production/test LOC estimates, scope and file-level breakdown.
Earlier research ranges are superseded by those selected-slice estimates. Prefer
existing stores and workflows over another general-purpose framework.

### 16.7 Comparative decision

The [current three-option comparison](shared-billing-review-and-decisions.md#q2-provider-only-one-off-payment)
records scoped LOC, complexity, expected reliability, confidence and the falsifying
test for the selected approach. The engineering direction is to harden the
existing provider adapter in the controlled fork; an unsupported capability stays
disabled until qualification passes. Keep the existing independent payment
product as a separately delegated alternative. A new standalone Go payment
service and broad divergent Flexprice engine have no demonstrated requirement.

The owner authorized this work. Unknown effects are held/reconciled; that rule
does not require another ownership approval. Real sandbox, supported-profile
and live-release evidence remain separate gates.

## 17. Source revalidation — 2026-12-05

The public Flexprice `main` branch was re-read at merge commit
`409ade1266dffecf172dcf47654554fb3b8dadad`; its first parent is
`15cafec67952f6e8ea1eb9f31c77c71cd7705e9`. The five implementation-critical
Paddle/webhook/payment files retain the same Git blob SHAs as the audited
baseline `bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`:

- `internal/integration/paddle/sync_service.go` — `87a708f452f97a1b34407b74980ee013445bd191`;
- `internal/integration/paddle/webhook/handler.go` — `322f519ef486fd34679a0155abc7e6e3e3f8a825`;
- `internal/api/v1/webhook.go` — `1459ffbc8115d3e1834877c1f4469f7c2dac28bf`;
- `internal/integration/paddle/payment.go` — `58f5b6e1a89ace752462f570153fef5d087700a4`;
- `internal/temporal/workflows/paddle_invoice_sync_workflow.go` — `6d00caea21b3da5f028d16822d83e5b04c384431`.

The event-ingestion and meter-usage path was also fetched at current
`main`; the six relevant file blobs are:

- `internal/api/v1/events.go` — `70b84412b51f10ea9f174b0c62555e293d3dbac9`;
- `internal/ee/service/event.go` — `310b2b57ec849d6e8d21f262d0170cde2dda7a61`;
- `internal/ee/service/meter_usage_tracking.go` — `26a35e605caa68fadcdf69e3506fd0fbea12fae1`;
- `internal/config/config.go` — `32a6f6a981d3b51d023906ab991620cbf9658da1`;
- `migrations/clickhouse/000001_create_events_table.up.sql` — `b583cf4fbef771415aa700fd9b481e476cb84385`;
- `migrations/clickhouse/000007_create_meter_usage.sql` — `5af6e0fd590cbac07bcfaf77f6b79718c6b02478`.

The effective single-event Redis dedup setting is deployment-specific. The Go
struct default and `internal/config/config.yaml` set
`MeterUsageTracking.RedisDeduplicationEnabled=false`; bulk meter usage defaults
it to true. The Helm chart's `values.yaml` sets
`meterUsageTracking.redisDeduplicationEnabled=true`, while its meter-usage
consumer is disabled by default. A Helm deployment that enables the consumer
may therefore inherit true unless overridden. The relevant config artifacts
are also pinned at current main:
`internal/config/config.yaml` (`a3e09eda4682e05b7e815a71a3c82b8fa406002a`),
`internal/ee/infrastructure/helm/flexprice/values.yaml`
(`c7b86718a697be54b68009ed7831a260ff7de68b`), and the corresponding
ConfigMap template
(`1d7157e5ddbd87b552542df8bb6f8e140db2c389`). Qualify the rendered ConfigMap
and actual service configuration for the exact controlled deployment; neither
Go defaults nor Helm values alone establish the production setting. Both
single-event and bulk consumers fail open on Redis lock acquisition errors.

Therefore the documented charge-correlation, webhook-acknowledgement,
payment-replay and ambiguous local payment-update findings remain present in
current public main. The Redis dedup enablement finding is a deployment
qualification requirement, not a universal claim that every Helm deployment
has it disabled. The 24-hour TTL is not a universal provider idempotency
guarantee. This is a targeted source revalidation, not a full-repository diff
audit or controlled-build qualification. The detailed findings below remain
pinned to the immutable defect baseline; any controlled build must deliberately
select and record one immutable base and fully audit its patch allowlist.

### 17.1 Subscription-charge correlation is still unsafe

Current `internal/integration/paddle/sync_service.go`:

- checks for an existing invoice mapping before any provider mutation;
- calls `CreateSubscriptionCharge`, which returns an updated Paddle
  `Subscription`, not a transaction;
- then lists transactions filtered by subscription ID and
  `origin=subscription_charge`;
- sorts by `created_at[DESC]`, requests only one row (`per_page=1`), and
  binds that row's ID;
- fetches the full transaction and only afterwards writes invoice metadata
  and creates the Flexprice invoice-to-provider mapping.

The origin filter is an improvement over selecting the latest transaction of
any origin (it avoids the zero-dollar `origin=api` bootstrap transaction), but
it does **not** correlate the returned transaction to the invoice that just
initiated the charge. Two concurrent invoice syncs for the same Paddle
subscription can still select the same newest transaction or bind the other
invoice's charge. A retry can also see a prior charge whose mapping was not
committed.

The invoice mapping remains the only early idempotency guard. There is no
durable pre-mutation charge-operation record in this path. Therefore:

- crash/timeout after Paddle accepted the charge but before mapping persistence;
- invoice metadata update failure (currently logged and continued);
- mapping creation failure after the charge;
- Temporal activity retry (the inspected workflow has a three-attempt retry
  policy);

can leave a provider charge with no local invoice mapping. A retry can create
another charge. This is a financial correctness defect, not merely a missing
log.

### 17.1.1 Mapping uniqueness must remain connection-aware

The current `getExistingInvoiceMapping` query already scopes the lookup by
Paddle connection ID. This is important: upstream PR
[#3365](https://github.com/flexprice/flexprice/pull/3365) removed the older
published mapping unique index that omitted `connection_id`, because the
same Flexprice entity may legitimately map to multiple provider connections.
The replacement uniqueness contract is connection-aware.

Any new charge-operation or Paddle-transaction uniqueness must therefore
include the owning connection/account (and tenant/environment scope), not
reintroduce the retired entity/provider-only uniqueness. Suggested keys are:

- charge operation: tenant + environment + connection + invoice;
- provider transaction mapping: tenant + environment + connection + Paddle
  transaction ID;
- optional unresolved-charge fence: tenant + environment + connection +
  Paddle subscription ID.

The existing invoice lookup's connection scoping is correct and should be
preserved. The new operation record must use the same scope so a second
independent Paddle connection does not collide with the first.

### 17.1.2 Customer reuse by email is not an identity mapping

Pinned source revalidation of
`flexprice/flexprice@bfd81d7b` found that
`internal/integration/paddle/sync_service.go` may call
`lookupPaddleCustomerByEmail` when no entity mapping exists and reuse the
first matching Paddle customer. That lookup does not prove the returned
customer's `custom_data.flexprice_customer_id`, tenant or environment belong
to the current Flexprice customer. This is incompatible with the multi-product
identity boundary and can link the wrong payer when email addresses are shared.

Required controlled-build correction:

- never auto-link solely by email;
- validate exact Paddle connection plus tenant/environment and the
  server-resolved Commerce billing-account reference on existing mappings;
- reject an email collision without an exact mapping and require an explicit
  operator link/reconciliation;
- include tenant and environment in provider custom data on new customer
  creation and verify those values on replay;
- test same email across two tenants/environments, mismatched custom data,
  mapping-write failure and webhook replay.

This is a provider-compatibility patch/test gate. It does not authorize using a
Flexprice customer record as canonical Commerce identity.

### 17.2 SDK capability verified

Flexprice pins `github.com/PaddleHQ/paddle-go-sdk/v4 v4.2.0`.
The Paddle Go SDK exposes `CustomData` on
`SubscriptionChargeCreateWithPrice` and on the returned `Price` model, as
well as transaction-level `CustomData`. The current Flexprice charge builder
does not populate an operation or invoice reference in that field.

This makes line-item custom data a plausible correlation carrier, not an idempotency mechanism. Paddle's official API guidance says arbitrary operations do not support client-supplied idempotency keys; do not treat a custom header as a retry guarantee. Source types alone do not prove that Paddle returns line-item metadata in the exact subscription-charge transaction representation. The upstream change must:

1. add an immutable operation ID and invoice reference to every charge item's
   `Price.CustomData`;
1. add a sandbox contract test that performs a real subscription charge and
   reads the resulting transaction back;
1. verify where Paddle returns the value (transaction custom_data or each
   transaction item's price custom_data);
1. refuse automatic matching if the value is absent, changed or ambiguous.

Do not ship the metadata carrier as proven until the sandbox round-trip passes.

### 17.3 Webhook handler is not a durable inbox

Current `internal/integration/paddle/webhook/handler.go` dispatches event
payloads directly to handlers. The malformed `transaction.completed` JSON
path logs and returns nil; unknown event types are debug-logged and return nil.
The transaction-completed processing error is returned, while other handler
paths have swallowed-error behavior. This handler does not itself persist a
durable event inbox before acknowledgement.

The HTTP ingress and any surrounding persistence must still be traced in a
separate review before claiming the complete route acknowledges incorrectly.
The confirmed statement is narrower: the handler's contract is inconsistent
and is not evidence of durable custody/replay.

### 17.3.1 HTTP ingress behavior confirmed

The current `internal/api/v1/webhook.go` implementation was also traced:

- reads the raw request body;
- resolves the Paddle integration and verifies the Paddle signature against
  the raw body;
- parses only the outer `event_type`;
- immediately calls `HandleWebhookEvent`;
- does not persist a Paddle notification/event inbox before invoking the
  business handler;
- if the handler returns an error, responds with HTTP 500;
- if the handler returns nil, the deferred response writes HTTP 200.

This means the observed behavior is not simply "always 200". A propagated
`transaction.completed` processing error causes a 500 and can invite Paddle
redelivery. In contrast, malformed outer JSON, missing connection handling,
unknown event types and handler branches that log-and-return-nil can receive a
200 without a durable retry record.

For `customer.created`, `address.created` and `subscription.activated`,
the current handler logs downstream processing errors and returns nil. Their
malformed payloads also return nil. The `transaction.completed` inner payload
parse failure returns nil, while a valid event's payment/invoice processing
error is propagated. The top-level comment in the handler therefore does not
describe the actual ingress contract.

The correct fix is not to change every branch to return 500 and hope Paddle
retries forever. Persist a verified notification under its provider event ID
and tenant/environment/connection scope, then acknowledge only after durable
custody. A worker can retry reducers, track attempts and held states, and
reconcile after crashes. This also preserves unsupported event evidence
instead of silently forgetting it.

### 17.4 Controlled provider change decomposition

Keep each change group reviewable and independently testable in the controlled fork:

|Change group|Scope|Required evidence|
|---|---|---|
|A. Charge operation safety|Durable invoice charge intent, unique invoice/connection key, state transitions, same-subscription unresolved-operation fence, operation correlation and reconciliation|DB migration tests, concurrent invoice scenario, sandbox custom_data round-trip, unknown-outcome fault injection|
|B. Standalone collection|Commerce invoice/operation -> Paddle `CreateTransaction` -> exact provider payment mapping -> idempotent Commerce fulfillment observation; no Flexprice wallet grant|No-subscription sandbox purchase, duplicate webhook, one canonical grant and recovery tests|
|C. Webhook custody|Durable inbox, provider event uniqueness, signature/correlation preservation, retry/held/unsupported states, repairable reducers|Duplicate/out-of-order event E2E, crash before/after commit, malformed/unknown event handling|

Change group A must not be implemented as a timestamp-only filter. A timestamp
watermark is a fallback correlation constraint, not an idempotency mechanism.
If the custom-data round-trip fails, the charge operation must stay
`outcome_unknown` until an exact candidate can be proved. It must never pick
the newest candidate merely to make the workflow green.

### 17.4.1 Historical upstream fixes that must not regress

The prior Paddle PR history was inspected before proposing new changes:

- [PR #1894](https://github.com/flexprice/flexprice/pull/1894) changed the
  webhook ingress to return HTTP 500 when transaction processing fails and
  changed missing invoice mapping from a swallowed warning into a propagated
  error. Preserve this retry signal until durable inbox custody replaces the
  request/response retry dependency.
- [PR #1948](https://github.com/flexprice/flexprice/pull/1948) made the
  **inbound** `PullAndUpdatePaddleInvoice` activity failure non-retryable.
  This is a different direction/path from outbound Flexprice-invoice-to-Paddle
  charge creation. Do not cite it as proof that outbound
  `PaddleInvoiceSyncWorkflow` cannot retry; the inspected outbound workflow
  still configures three activity attempts.
- [PR #2153](https://github.com/flexprice/flexprice/pull/2153) initially
  skipped completed transactions when `flexprice_subscription_id` existed
  in custom data. That was too broad.
- [PR #2339](https://github.com/flexprice/flexprice/pull/2339) refined the
  behavior to skip only the exact Paddle bootstrap transaction ID stored on
  the referenced Flexprice subscription. Current
  `isSubscriptionBootstrapTransaction` follows that narrower rule.

Therefore PR A/B/C must preserve the exact bootstrap-transaction exception.
Do not reintroduce the broad "any transaction carrying a Flexprice
subscription ID is a bootstrap transaction" check: real invoice subscription
charges can also carry subscription references and must be processed.

These historical changes also show why the new webhook inbox must replace the
retry dependency deliberately. Do not remove the 500-on-processing-error
behavior until durable custody and worker retries are deployed and tested.

### 17.4.2 Payment webhook idempotency must use the Paddle transaction identity

The current `PaymentService.createExternalPaymentRecord` constructs a
`CreatePaymentRequest` without setting `IdempotencyKey`. The generic
`CreatePayment` service then generates its fallback key from invoice ID,
amount, currency, payment-method type/ID and gateway. It does not include the
Paddle transaction ID.

This is insufficient for external payment webhook custody:

- two webhook deliveries for the same Paddle transaction happen to generate
  the same key, which helps replay;
- **two distinct Paddle transactions for the same invoice and amount also
  generate the same key**, even though they are two different provider
  payment facts;
- the generic payment service handles an idempotency-key conflict by returning
  the existing payment row;
- the Paddle adapter then updates that row with the current webhook's
  `GatewayPaymentID`.

That can collapse two distinct provider transactions into one Flexprice
payment record and overwrite the first transaction reference. The
read-before-create `PaymentExistsByGatewayPaymentID` query is not a substitute
for a database-enforced operation identity and is race-prone by itself.

Required fix in webhook/payment PR C:

1. Set an explicit deterministic idempotency key derived from the Paddle
   transaction ID for every external Paddle payment record (within the
   tenant/environment unique-key scope).
2. Keep the key within Flexprice's payment idempotency-key length/character
   constraints and add tests for the exact format.
3. Preserve the unique
   `(tenant_id, environment_id, idempotency_key)` constraint as the
   concurrency arbiter; same transaction replay must return the same payment.
4. Verify a different Paddle transaction ID for the same invoice and amount
   does not resolve to the first payment row.
5. Verify the existing payment is not overwritten with another provider
   transaction ID on conflict.
6. Retain the gateway-payment lookup as a fast-path only, not as the sole
   correctness mechanism.

There is a second, independent recovery defect in the same function:
`ProcessExternalPaddleTransaction` returns nil immediately when
`PaymentExistsByGatewayPaymentID` is true, before calling
`reconcileInvoice`. If payment creation/status update committed but
`ReconcilePaymentStatus` failed, a redelivered webhook sees the existing
payment and exits successfully. The invoice reconciliation is then never
retried. The payment record and invoice are separate local writes, so this
partial-failure window is real.

The update-failure cleanup path also matters: `createExternalPaymentRecord`
tries to delete a newly created payment if marking it succeeded fails. If that
cleanup itself fails, a partial payment row remains. A retry must resume that
row for the same Paddle transaction, not reuse a generic invoice/amount key
for a different provider transaction.

The reducer must therefore be stage-resumable:

- resolve the Paddle transaction to exactly one Flexprice invoice;
- locate or create the payment by the deterministic Paddle transaction key;
- verify that an existing payment has the expected invoice, amount, currency,
  gateway and transaction identity;
- ensure the payment is in the succeeded state idempotently;
- reconcile invoice status even when the payment record already exists;
- return success only after every local stage is confirmed;
- hold mismatches for operator repair rather than overwrite another payment.

Add fault-injection tests for payment-row creation followed by status-update
failure, cleanup failure, successful payment followed by invoice-reconcile
failure, and webhook replay after each boundary. A replay of the same event
must finish the missing stage without a second payment; a different Paddle
transaction for the same invoice/amount must remain a distinct payment.

Do not add a unique index on `gateway_payment_id` without considering
tenant/environment and legacy/null data. A deterministic provider-scoped
idempotency key uses the existing supported uniqueness boundary and is the
smaller first fix. A separate gateway-payment unique index may be considered
only if the generic payment model's cross-provider semantics are fully
qualified.

### 17.4.3 Top-up line item and tax semantics are not a trivial reuse

The current purchased-credit invoice is a one-off invoice whose single line item
contains an amount and display name but no Flexprice `PriceID`. It therefore
cannot use the current `EnsureBulkProductSynced` path, which maps Flexprice
price IDs to Paddle product IDs.

The pinned Paddle SDK v4.2.0 supports both transaction non-catalog forms:

- a non-catalog price attached to an existing Paddle product; or
- a non-catalog product and price supplied inline for this transaction.

Paddle's official docs state that inline non-catalog products/prices are
transaction-specific and are not added to the Paddle product catalog. They
also require an explicit product tax category, and the price tax mode controls
how Paddle calculates tax. See [Paddle non-catalog transaction items](https://developer.paddle.com/build/transactions/bill-create-custom-items-prices-products/).

For a qualified provider-only one-off collection, an inline non-catalog product
and price can avoid creating a permanent item per purchase. Use the immutable
Commerce offer/invoice description and terms; its tax category must come from an
explicitly qualified configuration/mapping, not an assumed hard-coded
`standard` value.

There is a financial correctness gate: Flexprice has already computed
`AmountDue` and may have applied customer tax associations, while Paddle
applies its own account tax settings to the transaction price. Sending the
Flexprice gross amount as Paddle's unit price with Paddle tax enabled can
double-tax; sending the pre-tax amount can produce a different customer
checkout total if tax rules differ. Before creating the transaction:

1. define which system is the tax authority for this collection flow;
2. use Paddle transaction preview with the exact customer/address/product
   tax category and tax mode;
3. compare Paddle's `details.totals.total` with the Commerce-authorized quote
   and its matching provider invoice projection, in the same currency/precision;
4. reject/hold a mismatch; never silently charge a different amount;
5. sandbox-test tax-exclusive, tax-inclusive, zero-tax and multi-rate
   customer cases, plus refunds/credit notes.

Commerce owns tax/product policy. The enabled collection profile must explicitly
bind quote, category, tax mode, currency and customer acceptance. A Flexprice
invoice is a projection, not permission to choose tax authority from an incidental
calculation. Qualify the selected preview/collection behavior and hold mismatches;
no double taxation or silent total change is acceptable.

### 17.4.4 Existing Flexprice wallet top-up is not a valid Commerce integration

The current Flexprice code has a pay-first purchased-credit flow:
`POST /wallets/{id}/top-up` with `PURCHASED_CREDIT_INVOICED` and a
`checkout` object creates a pending Flexprice wallet purchase, a DRAFT
one-off invoice with `wallet_transaction_id` metadata, and a
`wallet_topup` checkout session. The wallet balance stays unchanged until
payment succeeds. Its invoice reconciliation hook then completes the Flexprice
wallet purchase.

That flow is technically useful evidence, but it is **not compatible with the
selected ownership boundary**: GetTok Commerce owns the canonical credit
ledger. Reusing this flow would create a second writable wallet and a second
credit-fulfillment path. Do not call it from GetTok Commerce, do not mirror its
credit grant into Commerce, and do not treat the Flexprice wallet as a provider
projection that can be spent.

The inspected generic checkout processor does not currently support Paddle
payment links, while the native Paddle invoice-sync path requires a subscription
and uses `CreateSubscriptionCharge`. Therefore the current source does not
prove a provider-only standalone Paddle payment path.

Required qualification:

1. Determine whether the existing Flexprice Paddle adapter can create and
   reconcile a one-off Paddle transaction for a GetTok Commerce-owned invoice
   reference and exact amount/currency without creating a Flexprice wallet
   purchase, subscription, entitlement or credit.
2. If yes, persist the exact Paddle connection + transaction mapping and
   provider payment observation durably before acknowledging the webhook.
3. Delegate the canonical payment, credit and ledger transition to GetTok
   Commerce through its idempotent contract; Flexprice must not complete a
   wallet transaction or grant credits.
4. Replay must resume the provider observation/reconciliation stage without
   repeating the Paddle mutation or the Commerce effect.
5. If the provider-only flow cannot be implemented without mutating Flexprice
   commercial state, mark this capability incompatible and defer Flexprice
   for standalone top-ups or choose a narrower payment provider. Do not weaken
   the single-owner rule to preserve the current wallet flow.

The provider payment idempotency key must include the owning Paddle connection
and transaction identity. Flexprice's provider payment mapping remains
provider-side evidence only; it is never the GetTok Commerce credit-ledger key.
Use a stable bounded digest only if the exact provider schema requires it, and
test two Paddle connections under one tenant/environment. Do not use only
invoice, amount and currency, and do not overwrite a different provider
transaction on a key conflict.

### 17.5 Controlled code ownership and delivery

The owner-created [agent-teams-ai/flexprice-compat](https://github.com/agent-teams-ai/flexprice-compat)
contains the controlled source, initially pinned at
`409ade1266dffecf172dcf47654554fb3b8dadad`. Upstream is a read-only reference;
no upstream branch or contribution permission is required. The fork's
`compat/plan.md` owns exact provider implementation steps and build evidence.
Keep provider source out of GetTok/Platform. Source availability, provenance,
image qualification and sandbox results are separate claims.

### 17.6 Paddle is not currently a customer checkout/top-up provider

The current public Flexprice `main` (`409ade1266dffecf172dcf47654554fb3b8dadad`) was inspected beyond the webhook path to verify the standalone top-up stage:

- `internal/ee/service/payment_provider_resolver.go` declares `gatewayCapabilities` for Chargebee, Razorpay, Stripe and Nomod only. Paddle is absent. `ResolveProvider(..., IntegrationCapabilityCheckout, ...)` filters configured gateways through that map, so a configured Paddle connection is not a checkout candidate. `ListProviders` also omits it because it has no declared capability.
- `internal/integration/paddle/payment.go` explicitly describes its PaymentService as webhook-only (no CreatePaymentLink). It creates an external payment record for an already completed Paddle transaction and reconciles an existing Flexprice invoice; it does not initiate a customer checkout.
- The only `CreateTransaction` call found in `internal/integration/paddle/sync_service.go` creates the zero-value bootstrap transaction for an internal subscription. It is not a paid one-off top-up.
- Flexprice does have a generic pay-first wallet top-up path: `customerPortalService.TopUpWallet` creates a pending wallet credit transaction, draft invoice and checkout session; `walletService.TopUpWallet` later credits that Flexprice wallet after payment reconciliation. This is exactly a Flexprice-owned spendable wallet effect, which conflicts with the accepted GetTok Commerce single-writer model if used as the customer's canonical purchased-credit balance.

**Finding:** the current native Paddle integration does not implement the required standalone paid top-up checkout, and the generic wallet top-up cannot be adopted as a workaround because it mutates a second spendable wallet. The existing Paddle webhook processor can reconcile a Paddle transaction to a Flexprice invoice, but no current customer checkout flow creates that transaction for a one-off invoice.

**Required controlled-build decision:** either implement a narrowly scoped provider-only one-off invoice → Paddle CreateTransaction flow that leaves Flexprice wallet, subscription, entitlement and credit state untouched, with durable charge operation/correlation and webhook inbox; or explicitly defer standalone top-ups for this provider profile. Do not add Paddle to `gatewayCapabilities` alone: that would advertise a checkout capability without implementing its provider operation. The exact sandbox test must prove a one-off transaction with no subscription, exact invoice correlation, payment evidence, duplicate/out-of-order replay and no wallet credit mutation.

### 17.7 Paddle webhook partial-failure recovery is not idempotent end-to-end

Current source baseline: Flexprice main `409ade1266dffecf172dcf47654554fb3b8dadad`; exact files re-read: `internal/integration/paddle/payment.go`, `internal/integration/paddle/sync_service.go`, `internal/integration/paddle/webhook/handler.go`, and `internal/api/v1/webhook.go`.

**Finding A — existing payment suppresses invoice repair.** `ProcessExternalPaddleTransaction` checks `PaymentExistsByGatewayPaymentID` first and returns nil if the payment exists. It reconciles the invoice only after creating/updating the payment. If payment creation committed but invoice reconciliation failed, the provider retry is acknowledged as success without retrying reconciliation.

**Finding B — best-effort deletion is not a durable recovery protocol.** If `UpdatePayment(...Succeeded...)` fails, the code attempts `DeletePayment`. When deletion also fails, the partial payment remains. The next webhook attempt hits Finding A and skips payment-state repair and invoice reconciliation.

**Finding C — no event-level durable inbox is visible in this Paddle handler path.** The handler dispatches on event type and transaction ID; it does not persist/claim Paddle's notification event ID or payload fingerprint. Payment gateway transaction ID is a payment-level duplicate check, not a receipt for each webhook processing stage.

**Finding D — retry/ack behavior differs by event.** `transaction.completed` returns processing errors through `HandleWebhookEvent`, and `HandlePaddleWebhook` responds HTTP 500. Customer/address/subscription handlers log service errors and return nil, so the route responds HTTP 200 for those failed operations. The Handler comment claiming all errors are swallowed is inconsistent with the transaction path. This must be an explicit event-by-event retry policy, not an accidental mixture.

**Finding F — payment-level read-before-create is not concurrency-safe.** `PaymentExistsByGatewayPaymentID` is implemented as a Count query, followed by a separate `CreatePayment`; the Paddle flow assigns `GatewayPaymentID` only in a later `UpdatePayment`. The current Ent schema index on `(tenant_id, environment_id, payment_gateway, gateway_payment_id)` is non-unique (the unique payment constraint is on the separate idempotency key). Two concurrent duplicate webhook deliveries can therefore both observe no payment, create two rows without the gateway ID, and later update both rows with the same Paddle transaction ID. The read-before-create check is neither an atomic claim nor a database uniqueness fence.

**Finding E — no invoice mapping is treated as an error after logging it as possibly unrelated.** `ProcessTransactionCompletedWebhook` logs that a missing invoice mapping may indicate an unrelated transaction, but returns the not-found error; the route responds HTTP 500. A separate ownership/correlation rule is needed to distinguish intentionally unlinked transactions from transient mapping delay.

**Test coverage gap:** the current `internal/integration/paddle/webhook` directory contains only `handler.go` and `types.go` (no handler test file); the Paddle package's current `sync_service_test.go` covers customer/subscription/invoice sync but has no `ProcessTransactionCompletedWebhook` case, and the package has no `payment_test.go`. Thus the partial-payment/invoice-replay failure sequence is not covered by a focused regression test in these source locations. This is a test-inventory finding, not proof that no broader integration suite exercises the route.

**Required correction:** durable webhook inbox keyed by provider + connection/environment + notification event ID; durable processing state and attempt evidence; recoverable idempotent payment-create/status/reconcile stages; an existing payment must still verify/repair its succeeded state and invoice reconciliation; preserve partial/unknown states for repair rather than relying on deletion; and explicitly distinguish ignored/unlinked events from retryable missing mappings.

**Required sandbox fault matrix:** fail after payment creation, during payment status update, during cleanup, during invoice reconciliation, and after each durable checkpoint; replay duplicate/out-of-order notifications; prove one payment record and eventual correct invoice reconciliation; prove transient supported events are not acknowledged before durable completion. No such sandbox result is claimed by this source review.
