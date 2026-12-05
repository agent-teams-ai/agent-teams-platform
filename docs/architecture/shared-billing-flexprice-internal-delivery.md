---
id: architecture.shared-billing-flexprice-internal-delivery
type: architecture
status: proposed
owner: architecture/integration
summary: Agent Teams only delivery plan for a controlled Flexprice build, a separately versioned integration module, and the narrow GetTok host seam. No Flexprice upstream pull requests.
related:
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.shared-billing-flexprice-critical-review
  - architecture.shared-billing-platform-flexprice-adoption
---

# Shared Billing / Flexprice — Agent Teams Internal Delivery Plan

**Status: owner-directed implementation plan.** This document supersedes any earlier delivery wording that called for creating pull requests in the Flexprice upstream repository. No upstream Flexprice PRs are to be created.

**Accepted ownership decision (2026-12-05):** [ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md)
assigns GetTok Commerce as the canonical commercial authority. Flexprice is a
replaceable provider candidate, not the system of record for subscriptions,
entitlements, spendable balances, pricing, or the commercial ledger. This plan
must qualify the provider-only boundary before any integration or cutover.

## 1. Delivery decision

GetTok Commerce owns canonical commercial agreements, subscriptions, entitlements, pricing, credits, balances, ledger, quotas, and settlement. Agent Teams owns the integration, its release qualification, deployment and compatibility maintenance. Flexprice is a replaceable billing-provider candidate and must not become a second writable commercial authority. We do not create a second billing engine, Paddle client, wallet or ledger.

Because the identified correctness defects live inside Flexprice's existing Paddle adapter and webhook reducer, an Agent Teams API wrapper alone cannot repair them. The local delivery uses a narrowly scoped, reproducible patch set applied to a pinned official Flexprice source revision when building our own Flexprice image.

This is a build-time compatibility layer, not a long-lived full fork:

- upstream source remains the immutable base;
- our patch set changes only the existing Paddle/billing implementation and required tests/migrations;
- the built image is ours and is qualified independently;
- GetTok never imports Flexprice internals or Paddle SDK types;
- the shared integration Go module talks only to the supported Flexprice API;
- all Paddle mutations and webhook custody remain inside the single Flexprice deployment.

## 2. Target ownership

| Component | Sole responsibility | Must not own |
| --- | --- | --- |
| GetTok Commerce | Merchant/Application, product catalog and terms, subscriptions, entitlements, credits, balances, commercial ledger, reservations and settlement | AI execution and provider cost |
| Paddle | External transaction, payment-attempt, collection, refund and dispute facts | GetTok Commerce customer balances or entitlements |
| Patched Flexprice | Qualified delegated Paddle mutation/reconciliation and provider-side invoice/rating projection | Canonical plans, subscriptions, entitlements, wallet, credits, ledger or customer admission |
| Shared Billing Integration Go module | Provider-neutral contracts, Flexprice API client/ACL, stable usage identity, typed errors and provider delivery tests | Paddle mutations, customer mapping policy, DB lifecycle, wallet or invoice authority |
| GetTok host | Authentication, request admission orchestration, execution, raw usage, provider cost, technical limits and durable usage evidence/outbox | Canonical commercial wallet, Paddle credentials or commercial invoice authority |
| Optional GetTok plugin | Read-only billing UI/projections and operator diagnostics through product backend | Hot-path admission, financial mutation or payment credentials |
| Payments SDK | Independent payment product for other flows | The same Paddle merchant objects delegated to Flexprice |

There is no shared database, no cross-service SQL transaction and no dual-writer mode after cutover.

## 3. Controlled Flexprice build

### 3.1 Source pin

The build manifest must contain:

- upstream repository: `https://github.com/flexprice/flexprice`;
- immutable upstream commit SHA;
- source tag/release if one corresponds to that commit;
- Go toolchain version;
- Paddle Go SDK exact version;
- ordered local patch list and SHA-256 for each patch;
- Docker build definition version;
- final image digest and SBOM/provenance.

The audited defect baseline is `bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`. On 2026-12-05, public Flexprice `main` points to merge commit `409ade1266dffecf172dcf47654554fb3b8dadad`, whose first parent is `15cafec67952f6e8ea1eb9f31c77c71cd7705e9`. The five implementation-critical files have the same Git blob SHAs at the audited baseline, the 2026-12-04 release commit and current `main`: `internal/integration/paddle/sync_service.go` (`87a708f452f97a1b34407b74980ee013445bd191`), `internal/integration/paddle/webhook/handler.go` (`322f519ef486fd34679a0155abc7e6e3e3f8a825`), `internal/api/v1/webhook.go` (`1459ffbc8115d3e1834877c1f4469f7c2dac28bf`), `internal/integration/paddle/payment.go` (`58f5b6e1a89ace752462f570153fef5d087700a4`), and `internal/temporal/workflows/paddle_invoice_sync_workflow.go` (`6d00caea21b3da5f028d16822d83e5b04c384431`). Thus the documented charge-correlation, webhook-custody and payment-replay findings remain present in current `main`. This is targeted source revalidation, not a full-repository diff audit or build qualification.

The effective single-event Redis dedup setting is deployment-specific. The Go struct default and `internal/config/config.yaml` set `MeterUsageTracking.RedisDeduplicationEnabled=false`; bulk meter usage defaults it to true. The Helm chart's `values.yaml` sets `meterUsageTracking.redisDeduplicationEnabled=true`, while its meter-usage consumer is disabled by default. Therefore a Helm deployment that enables the consumer may inherit true unless overridden. Qualify the rendered ConfigMap and actual service configuration for the exact controlled deployment; neither Go defaults nor Helm values alone establish the production setting. Both single-event and bulk consumers fail open on Redis lock acquisition errors. The 24-hour TTL is therefore not a universal idempotency guarantee, and replay horizon alone cannot authorize ambiguous retries.

Before creating a controlled image, select one immutable base SHA deliberately and record the complete allowlisted patch diff, patch hashes, toolchain and image provenance; never build from a moving `main` ref.

### 3.2 Patch boundaries

Allowed paths are limited to:

- `internal/integration/paddle/**`;
- `internal/api/v1/webhook.go` and directly related webhook route registration;
- the existing Paddle invoice sync Temporal workflow/activity;
- existing wallet top-up checkout/payment fulfillment integration;
- directly required database migration files;
- corresponding unit, integration and E2E tests.

Any patch outside these paths requires a documented dependency explanation and scope review before inclusion. No UI redesign, provider-routing rewrite, general payment refactor or unrelated Flexprice cleanup.

### 3.3 Reproducible build gate

The build pipeline must:

1. fetch the exact upstream commit;
2. verify its immutable SHA;
3. apply the ordered patch set;
4. fail if any patch fails or applies with fuzz;
5. assert changed paths against the allowlist;
6. generate upstream-to-patched diff and source provenance;
7. run Go formatting, focused tests, race tests and repository-required checks;
8. build the exact container image;
9. record image digest and SBOM;
10. run disposable deployment E2E against that image.

Never auto-update the upstream base. A new base is a deliberate compatibility upgrade with patch reapplication, complete regression tests and a new image digest.

## 4. Required Flexprice corrections

### 4.1 Subscription charge safety

The existing code creates a subscription charge, then lists the newest `subscription_charge` transaction and assumes it belongs to the invoice. That does not prove invoice correlation. Different invoices on one Paddle subscription can interleave, and Temporal retries can repeat a provider mutation after an unknown outcome.

Required local behavior:

- persist a charge operation before the Paddle mutation;
- key it by tenant + environment + Paddle connection + Flexprice invoice;
- persist immutable request fingerprint, subscription, currency, amount and item identities;
- use explicit states: `prepared`, `dispatch_started`, `outcome_unknown`, `observed`, `mapped`, `failed`, `held`;
- set the dispatch marker before making the network call;
- never automatically resend an operation whose outcome may be unknown;
- allow only one unresolved immediate charge per Paddle subscription/connection;
- do not hold a database transaction open across the Paddle call;
- populate `SubscriptionChargeCreateWithPrice.CustomData` with the opaque operation reference (the pinned Paddle Go SDK v4.2.0 exposes this field; current Flexprice code does not set it) and accept it only after sandbox API/webhook round-trip verification;
- correlate by operation reference plus subscription, time watermark and exact amount/currency/item fingerprint;
- if zero or multiple candidates match, keep the operation held for reconciliation; never choose the newest transaction as a fallback;
- preserve connection-aware mapping uniqueness introduced by the existing upstream history.

The custom-data carrier is not accepted until a real Paddle sandbox round-trip confirms the exact returned field location and value. It is correlation metadata, not a provider idempotency key.

Paddle's official API/SDK guidance states that arbitrary operations do not support client-supplied idempotency keys. The SDK's `WithClient` option can customize transport, but adding an `Idempotency-Key` header cannot create server-side idempotency that Paddle does not provide. For an ambiguous charge result, reconcile by the persisted operation reference and provider reads; if correlation is missing or ambiguous, hold for an operator. Do not resend the mutation.

### 4.2 Standalone purchased-credit top-up

Do not reuse Flexprice's existing `wallet_topup` / purchased-credit lifecycle for GetTok Commerce: it creates and completes Flexprice-owned wallet state, which would be a second commercial ledger.

Qualify a provider-only Paddle collection operation instead:

- the amount, currency, payer, product and invoice reference originate from GetTok Commerce; Flexprice cannot independently reprice or select the payer;
- create a Paddle transaction using the official pinned Go SDK only if the provider adapter can do so without creating a spendable Flexprice wallet credit or canonical subscription;
- persist the exact returned Paddle transaction mapping before exposing checkout URL;
- on verified completion, persist a provider payment observation and notify/reconcile the GetTok Commerce-owned payment/credit transition through its own idempotent contract;
- do not create or mutate Flexprice customer credits, subscriptions or entitlements;
- make every provider stage replayable; same transaction resumes missing work, distinct transactions remain distinct;
- preserve checkout expiry/cancel/failure behavior.

If the current Flexprice API cannot perform delegated payment execution without creating its own wallet/subscription state, this path is not qualified: defer Flexprice for this capability or select a narrower provider. Do not force the existing wallet top-up flow to fit the ownership boundary.

Tax is a hard gate: define tax authority, use Paddle transaction preview for the exact customer/address/product category, and prove preview total equals Flexprice AmountDue before allowing checkout. Never silently charge a different total or assume `standard` tax category.

### 4.3 Webhook custody and payment repair

- Verify signatures over the unchanged raw request body.
- Persist the verified event and provider event ID durably, scoped by tenant/environment/connection, before returning HTTP 2xx.
- Deduplicate by provider event identity.
- Process asynchronously with attempts, retryable, held, ignored/unsupported and completed dispositions.
- Do not swallow malformed supported events or failed customer/address/subscription mapping after acknowledgement.
- Preserve the exact bootstrap transaction exception; do not skip every transaction that merely contains a subscription ID.
- Use a deterministic payment idempotency key derived from the Paddle connection and transaction ID, within the existing column length.
- A replay of an existing payment must still resume invoice reconciliation and wallet completion.
- A different Paddle transaction for the same invoice and amount must never reuse or overwrite the first transaction's payment.
- Keep provider/account/environment uniqueness semantics connection-aware.
- Classify cancellation, failed payment, refunds, adjustments and disputes; unsupported events must be durably observed and reconciled rather than silently discarded.

## 5. Shared Billing Integration Go module

The module is a library, not a service. It has no direct DB access and no Paddle dependency.

Public contracts:

- `BillingAccountResolver`: resolve authenticated product subject to an explicitly mapped Flexprice customer/account;
- `CommercialAdmission`: request authorization with product/resource/request identity and freshness;
- `UsageSink`: submit stable usage events with schema version and original execution timestamp;
- `BillingReadModel`: read-only plan, subscription, allowance and invoice projections;
- typed errors distinguishing denied, stale, unavailable, retryable, conflict and unknown outcomes.

Implementation adapter:

- HTTP client for the documented Flexprice API only;
- explicit tenant/environment and product/account mapping;
- request deadlines, bounded retries and backoff;
- no retry for ambiguous financial mutations unless provider/business state has been reconciled;
- idempotency keys for usage and operations;
- no Flexprice DTOs or database entities in public contract packages;
- no Paddle SDK types;
- fake API and contract conformance suite.

The first useful vertical slice is currently implemented as a nested Go module in the product-owned GetTok repository:

```text
get-tok/get-tok/backend/shared-billing/
  go.mod                         # module: github.com/get-tok/get-tok/backend/shared-billing
  billing.go                     # provider-neutral contracts
  stable_id.go                   # deterministic usage event identity
  flexprice/                     # Flexprice public API client and tests
```

The module is independently versionable with Go submodule tags such as `backend/shared-billing/v0.1.0`, although its commits currently share the GetTok repository history. This is an implementation staging location, not the final ideal for independent repository cadence. Extract it to a dedicated `get-tok/shared-billing-integration` repository when that repository can be created through the authorized organization workflow; do not copy it into Platform or Account Gateway.

The current module slice includes a bounded at-least-once usage dispatcher over a host-owned `OutboxStore` interface. It preserves the same event ID on ambiguous delivery, uses leased batches, bounded backoff and held states. The Postgres outbox implementation is present, but no host transaction callback is currently wired. The GetTok repository's fork-boundary inventory rejects changes to the upstream-owned settlement/completion paths required for that callback; those files were restored byte-for-byte rather than bypassing the policy. No authoritative Commerce billing-account mapping is present in the host either. Host insertion must therefore be implemented only through a separately approved non-fork integration surface; no production usage delivery is enabled.

The controlled Flexprice build patch set remains a separate deliverable. It must be held in an Agent Teams-controlled compatibility/build workspace, with source pin, patch hashes, allowlisted diff and independent image digest. Do not put the Flexprice source or a full fork into the GetTok application module.

## 6. GetTok changes — minimum host seam, revalidated against TokenRouter

The GetTok product-owned working repository is **`get-tok/get-tok`**, with write access through the connected GitHub installation. Its `main` head is `fc6e7776331dfb071958668456aaf3aa6aebf3ff`; the implementation branch is `feat/shared-billing-flexprice-adapter` and Draft PR [#12](https://github.com/get-tok/get-tok/pull/12) contains the first separately versioned Go module. The parent repository `TokenFlux/TokenRouter` is upstream-only/read-only here; its current `main` is `5661dcff282013f87c482563d755dee67a0c5532` and will not be modified. Backend module: `backend/go.mod`, inherited module path `github.com/TokenFlux/TokenRouter`, Go `1.27.4`.

The relevant source paths were revalidated in the product-owned fork and the upstream parent:

- `backend/internal/gateway/admission/funding.go` — resolves local balance/subscription funding source from authenticated API-key mode, payer and selected group;
- `backend/internal/gateway/admission/funding_check.go` — invokes `billing.CheckInput` through a `FundingCheck` port; `CheckFunding` is already the post-capacity-wait recheck and deliberately does not consume RPM a second time;
- `backend/internal/gateway/admission/consumption.go` — validates key expiry/quota, selected subscription status/windows and local balance;
- `backend/internal/gateway/completion/record.go` — calculates user price and provider usage, builds a `UsageBillingCommand` and calls the completion recorder's `Apply`;
- `backend/internal/gateway/completion/settlement.go` — builds the command from request/payer/key/provider snapshots and preserves provider quota as a separate cost basis;
- `backend/internal/gateway/completion/record_types.go` — defines completion result and storage contracts;
- `backend/internal/app/gateway_completion_billing.go` — composes both Messages and OpenAI completion recorders around one settlement store;
- `backend/internal/app/assembly_billing_wire.go` and `assembly_gateway_wire.go` — bind the billing store and admission/completion graph;
- `backend/internal/billing/eligibility.go` and `eligibility_options.go` — local balance/subscription and API-key spending prechecks;
- `backend/internal/billing/postgres/settlement.go` — local financial command and task reservation implementation;
- `backend/internal/app/plugin_capabilities.go` — plugin wallet and subscription write capabilities (must not be used for Flexprice).

### 6.1 Important finding: completion settlement is not just a wallet debit

The current `SettlementStore.Apply` is a single PostgreSQL transaction. It claims a deduplication identity by `request_id + api_key_id`, locks the payer, allocates legacy local subscription quota, debits the legacy local user wallet for uncovered usage, increments team-member usage, updates API-key quota/rate windows, and writes provider quota threshold outbox events when needed. The completion recorder then applies cache/auth effects and writes analysis/usage records through their existing path.

Preserve this transaction for existing independent TokenRouter billing scopes. For a GetTok-Commerce-managed scope, the local commercial allocation/debit must be bypassed only after an explicit server-resolved payer/product mapping and the Commerce reservation policy are qualified. Do not replace the settlement store with a Flexprice HTTP call: technical quota/provider accounting and execution evidence must remain local, while the canonical commercial decision belongs to GetTok Commerce.

The implementation must split responsibilities deliberately:

- GetTok Commerce: canonical customer commercial balance, subscription allowance, commercial price terms, reservation/capture/release and settlement.
- Flexprice provider: only qualified invoice/rating/payment execution and provider-side records; any subscription, entitlement, wallet or ledger data it stores must be a non-authoritative projection with explicit source revision and reconciliation.
- TokenRouter local DB: stable execution identity, raw usage evidence, provider cost and provider quota, technical API-key limits, RPM/concurrency and operational execution records.
- A local usage-outbox record: durable bridge event containing stable event ID, authenticated product/account mapping reference, request/execution IDs, original timestamp, product/resource/meter dimensions, raw usage, provider cost, and billable amount only when GetTok Commerce explicitly selects GetTok as the rating source. It must not infer payer scope from email or an untrusted request field.

The outbox write must be atomic with the local completion/evidence commit. Delivery is at least once, with stable event identity and body digest. Provider acknowledgement is durable acceptance, not proof of commercial settlement or invoice finality. GetTok Commerce remains the owner of the canonical commercial transition.

### 6.2 Admission adapter

Add a provider-neutral GetTok Commerce admission port at the existing funding seam. It must receive only authenticated server-derived billing-account and product mappings; never accept a customer ID from an untrusted request header/body. Flexprice is not consulted as the admission authority.

- initial request: GetTok Commerce decision first, then existing RPM accounting;
- after capacity wait: recheck the same Commerce decision without incrementing RPM again;
- local API-key expiry, technical quota, RPM, concurrency and provider eligibility remain enforced;
- legacy local balance/subscription checks are bypassed only for an explicitly migrated Commerce-managed scope after the Commerce decision and reservation policy are authoritative;
- GetTok Commerce unavailable/stale follows the owner-selected fail-closed or bounded-exposure policy;
- never fall back to legacy local commercial wallet/subscription for a Commerce-managed account.

Do not claim a cached evidence snapshot is an atomic reservation. OWNER-BILL-01 and OWNER-BILL-05 govern the actual exposure policy.

### 6.3 Completion adapter and task paths

- Keep provider cost and provider quota calculations separate from customer-rated usage.
- Persist the usage outbox with the completion's local durable evidence before delivery.
- Preserve TokenRouter's local idempotency/replay protection for technical effects, but give the commercial usage event its own stable schema-versioned ID and immutable payload fingerprint.
- Audit task `Reserve/Capture/Release` callers individually. The current `SettlementStore.Reserve/Capture/Release` freezes and returns legacy local wallet/subscription amounts; these are commercial holds, not merely a UI plugin operation. Keep them for independent legacy scopes. For Commerce-managed scopes, replace them only with the GetTok Commerce-owned reservation contract selected by OWNER-BILL-01; do not route them to Flexprice wallet APIs.
- Plugin wallet/subscription capabilities remain local financial writers for legacy scopes. Disable them only for an explicitly migrated Commerce-managed scope after the canonical Commerce write path is live. The plugin remains optional UI/admin projection only.

### 6.4 Reuse boundaries in the existing system-usage path

TokenRouter already has `billing.SystemUsageCommand` and `SettlementStore.ApplySystemUsage` for **provider-only internal model attempts**. It persists a stable request identity and immutable evidence fingerprint, applies provider quota/outbox effects, and accepts a transaction-bound projection callback so the analytical usage row commits atomically with the provider ledger. Its documented invariant explicitly excludes user balances, subscriptions, team counters and API keys.

This is valuable prior art for the transaction/fingerprint/outbox pattern, but it is **not** the customer-usage outbox and must not be repurposed by simply adding customer IDs. Customer usage needs a separate explicit contract and unique scope, because:

- one customer execution can produce multiple provider attempts/fallbacks;
- provider cost and customer-rated usage are different facts;
- the current system-usage key is a provider-attempt identity and has no billing-account/product scope;
- system usage deliberately bypasses customer wallet/subscription and API-key accounting.

The local external-billing path should reuse the proven transaction and evidence principles, not conflate provider-only system usage with commercial customer usage. A separate table/identity may be necessary if the existing request/action deduplication key cannot represent both facts without collisions.

### 6.5 Eligibility and technical API-key limits

The current `Eligibility.CheckBillingEligibility` checks selected local subscription or wallet balance first, then applies API-key spending windows (`5h`, `1d`, `7d`) for every funding mode. The external-billing mode must replace only the commercial funding portion; the API-key windows remain local technical ceilings and must still be checked on initial admission and the existing post-capacity-wait recheck.

The completion settlement currently increments API-key quota and rate-window counters from the billable amount in the same transaction that debits legacy local commercial funds. Split these writes from wallet/subscription allocation deliberately for Commerce-managed scopes. If local key limits are intended as technical caps, define the amount they consume (measured provider cost, Commerce-rated amount or another owner-approved basis) and retain their atomic updates. Do not silently convert them into a second commercial wallet or remove them.

Retain raw provider usage, provider cost, model/provider attempts, technical API-key limits, RPM, concurrency, cancellation, streaming and execution lifecycle. Do not change each protocol handler separately if the common admission/completion seams cover them. Do not implement billing in a plugin.

## 7. Deployment and versioning

- Run the patched Flexprice image as a separate service with its own supported dependencies and database.
- Pin the Flexprice image by digest.
- Pin the shared integration module by immutable version/commit in GetTok.
- Keep Paddle secrets only in Flexprice.
- Keep Flexprice credentials server-side and least-privileged.
- Keep GetTok outbox durable through Flexprice downtime.
- No legacy TokenRouter commercial wallet fallback for a Commerce-managed account; independent legacy billing scopes remain unchanged.
- Roll out first in shadow mode; shadow events must not debit customers.
- Cut over one explicitly selected billing scope at a time only after reconciliation and owner gates.
- Rollback must never reactivate two simultaneous commercial writers.

## 8. End-to-end acceptance matrix

| Scenario | Required result |
| --- | --- |
| Same invoice workflow started twice | One durable operation and at most one Paddle mutation |
| Paddle accepts charge but HTTP response is lost | `outcome_unknown`; reconcile original charge; no second charge |
| Two invoices on same subscription interleave | Each invoice maps only to its own transaction |
| Mapping write fails after provider success | Replay repairs the original operation and mapping |
| Custom data missing/ambiguous | Hold; no newest-transaction fallback |
| Commerce-owned top-up without subscription | Checkout is available only if the provider can collect the exact Commerce-owned amount without creating a Flexprice wallet credit |
| Checkout prepared but unpaid | GetTok Commerce ledger remains unchanged; provider payment remains pending |
| Completed top-up webhook replayed | Exactly one GetTok Commerce payment/credit transition; provider observation reconciliation resumes |
| Distinct Paddle transactions same invoice/amount | Distinct payment facts; no overwrite |
| Duplicate/out-of-order webhook | Durable event deduplication and idempotent reducer |
| Subscription activation mapping fails | Durable retry/held state; no silent HTTP-200 loss |
| Payment succeeded, invoice reconciliation fails | Replay completes reconciliation |
| Refund/chargeback | Explicitly approved credit/access policy; no silent spendable-credit retention |
| Flexprice unavailable | Outbox persists; admission follows approved stale/fail-closed policy |
| Usage accepted by Flexprice but response lost | Same event ID replayed; no duplicate rating |
| GetTok crashes after execution commit | Outbox event is delivered after restart |
| Two products/two accounts | No cross-product or cross-payer spend |
| Patched source base changes | Build fails until patches are deliberately requalified |

## 9. Delivery order

1. **Source access and pinning:** identify the actual GetTok source repository, obtain a controlled Flexprice source workspace, pin exact source and build.
2. **Flexprice provider qualification:** prove a provider-only Paddle/payment and invoice/rating workflow that does not mutate canonical commercial state; otherwise defer this provider capability.
3. **Webhook custody:** durable provider inbox, event reducer, payment idempotency and replay repair, with canonical commercial effects delegated to GetTok Commerce.
4. **Controlled Flexprice image:** deterministic patch application, source-diff allowlist, tests and disposable deployment, only for qualified provider capabilities.
5. **Shared Go module:** contracts, API ACL, stable usage identity, durable outbox, fakes and package qualification.
6. **GetTok host shadow seam:** server-resolved product/account mapping, durable usage outbox, task-path inventory and technical-writer isolation; no admission or debit change.
7. **Shadow and reconciliation:** compare execution usage with provider aggregation and Commerce evidence without customer debit.
8. **Commerce integration:** GetTok Commerce admission/reservation/settlement contract and Platform evidence consumer, each in its owning repository and behind accepted decisions.
9. **Production gate:** resolve owner decisions for payer scope, parallel spend, outage behavior, refund policy, tax authority and legacy cutover; then approve production rollout.

CI queue time is not a blocker. A missing source repository or missing write-capable workspace is a concrete access prerequisite, not a reason to stop independent contract, test and deployment design work.

## 10. Current access and implementation evidence

As of 2026-12-05:

- Flexprice source: `flexprice/flexprice`, latest public `main` revalidated at `15cafec67952f6e8ea1eb9f31c77c71cd7705e9c`, whose direct parent is the audited defect baseline `bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`. The five implementation-critical Paddle/webhook/payment files are byte-identical to that baseline; this targeted comparison does not replace a full source/build qualification. The connected GitHub installation reports `pull: true`, `push: false`; the owner has explicitly instructed not to create upstream PRs.
- GetTok upstream parent: `TokenFlux/TokenRouter`, current main SHA `5661dcff282013f87c482563d755dee67a0c5532`; read-only here and not a write target.
- GetTok product-owned fork: `get-tok/get-tok`, main SHA `fc6e7776331dfb071958668456aaf3aa6aebf3ff`; write access is available. Draft [PR #12](https://github.com/get-tok/get-tok/pull/12) contains the nested, separately versioned `backend/shared-billing` module and its API contract tests.
- The connected organization does not yet expose a dedicated `get-tok/shared-billing-integration` repository or a separate Flexprice compatibility-build repository.

The Platform repository remains architecture documentation only. The GetTok product fork now contains source changes in PR #12; no Flexprice source has been changed and no E2E is claimed from the module's contract tests. Do not copy Flexprice source into the GetTok module.

The remaining infrastructure prerequisite for the full local Flexprice patch series is an authorized Agent Teams-controlled compatibility/build repository or workspace. This is not a request to create or submit any Flexprice upstream PR.

## 11. Explicit exclusions

- No Flexprice upstream pull requests or upstream branch writes.
- No full divergent Flexprice fork.
- No new Paddle client or second Paddle mutation owner.
- No second wallet, ledger or customer balance.
- No Payments SDK inside the Flexprice Paddle flow.
- No shared database or cross-service transaction.
- No broad GetTok gateway/provider rewrite.
- No billing plugin in the AI request hot path.
- No live payments, real customer debit or production cutover before sandbox E2E and owner gates.

## Pinned upstream source audit — 2026-12-05

The following findings were revalidated against the public Flexprice source at immutable commit `15cafec67952f6e8ea1eb9f31c77c71cd7705e9c`. They are source-level findings, not claims that a controlled patched image or Paddle sandbox has already been qualified.

### A. Subscription charge correlation is not invoice-safe

In `internal/integration/paddle/sync_service.go`, the current invoice-sync path:

1. Calls `CreateSubscriptionCharge` for the Paddle subscription.
2. Lists transactions filtered by subscription and `origin=subscription_charge`, ordered by newest first, with `per_page=1`.
3. Assigns that newest transaction to the Flexprice invoice.

The query does not correlate the returned transaction with the invoice's immutable request fingerprint. Two invoices on the same subscription can interleave, and a Temporal retry after an unknown provider outcome can observe a transaction created by another invoice. Filtering out the zero-dollar bootstrap transaction does not establish invoice identity.

**Required patch:** persist a charge operation keyed by tenant, environment, Paddle connection and Flexprice invoice before the provider mutation; persist immutable subscription, amount, currency and item fingerprint; mark dispatch before network I/O; carry an opaque operation reference in Paddle transaction custom data only after the exact sandbox round trip proves the SDK/API/webhook field path; then correlate using operation reference plus subscription and exact financial/item fingerprint. Zero or multiple matches remain held. Never fall back to the newest transaction. Paddle custom data is correlation metadata, not an idempotency key.

### B. Payment webhook replay can skip unfinished invoice reconciliation

In `internal/integration/paddle/payment.go`, `ProcessExternalPaddleTransaction` checks `PaymentExistsByGatewayPaymentID`. If a payment exists, it returns immediately. Invoice reconciliation is reached only after creating a new payment record.

If payment persistence succeeds but `ReconcilePaymentStatus` fails, replay of the same `transaction.completed` event finds the existing payment and exits without resuming invoice reconciliation.

**Required patch:** make provider-payment observation and invoice reconciliation independently idempotent stages. An existing payment must still resume reconciliation; a distinct Paddle transaction must remain a distinct payment fact and must never overwrite or reuse the first transaction's payment. Add a crash/replay test with payment persisted and invoice reconciliation failed, followed by a duplicate webhook.

### C. Ambiguous local payment update must not trigger destructive cleanup

In `createExternalPaymentRecord` in the same file, Flexprice creates a payment row, updates it to succeeded with the Paddle transaction ID, and attempts `DeletePayment` whenever `UpdatePayment` returns an error.

A returned database error does not prove the update failed to commit. If the update committed but its response was lost, cleanup can race with or delete a successfully updated payment.

**Required patch:** on an ambiguous update error, re-read by stable Paddle connection/transaction identity and reconcile the durable state before any cleanup. Never delete solely because the update response was lost. Inject the case where the update commits but the caller receives an error.

### D. Paddle webhook acknowledgement is not backed by a durable event inbox

In `internal/api/v1/webhook.go`, `HandlePaddleWebhook` reads the raw body and verifies `Paddle-Signature`, then parses the envelope and directly calls the in-process handler. There is no durable provider-event inbox insert before the HTTP success path.

In `internal/integration/paddle/webhook/handler.go`, supported customer/address/subscription handler failures are logged but their errors are not returned to the caller; malformed supported event payloads are also logged and treated as successfully handled. The default branch ignores unsupported event types without a durable disposition.

**Required patch:** preserve raw-body signature verification; after verification, persist provider event ID, tenant/environment/connection, event type, payload digest and payload in a durable inbox before returning HTTP 2xx. Enforce unique event identity per connection/scope. Process asynchronously with explicit retryable, held, ignored/unsupported and completed states. Malformed supported events and failed supported reducers must remain retryable/held rather than being silently acknowledged as complete. Duplicate deliveries must resume the existing event record without duplicating payment or invoice effects.

### E. Temporal retries must be constrained by operation state

The current `PaddleInvoiceSyncWorkflow` uses an activity retry policy with `MaximumAttempts: 3`. That is safe only for operations whose provider mutation state is known and replayable. It cannot make a Paddle charge idempotent.

**Required patch:** make the persisted charge-operation state authoritative across Temporal retries. A prepared operation may be dispatched once; a dispatch-started/unknown operation is reconciled through provider reads and webhook inbox state and is never blindly re-sent. The workflow may retry local reads, mapping writes and reconciliation steps without repeating the charge mutation.

### F. Controlled-build acceptance tests

Add tests in the controlled `flexprice-compat` workspace for:

- two invoices on one subscription with interleaved charge creation and transaction visibility;
- provider accepted charge but HTTP response lost;
- Temporal activity retry after dispatch marker;
- missing, duplicate and mismatched operation references;
- custom-data API/webhook round-trip on the exact Paddle sandbox;
- payment persisted, invoice reconciliation failed, duplicate webhook resumes reconciliation;
- payment status update committed but caller observes an error;
- duplicate, delayed, out-of-order and malformed supported webhooks;
- process crash after inbox commit and before reducer completion;
- provider-event inbox duplicate delivery and retry/held transitions;
- zero/multiple transaction correlation candidates;
- tax preview total versus final Paddle collection total.

These gates are additive to the existing outbox, Redis-lock-failure, ClickHouse `FINAL`, usage-meter contribution and product/account-isolation tests. No production credentials, live charges, upstream Flexprice changes, or production cutover are part of this qualification.

## GetTok host seam revalidation — 2026-12-05

The product-owned GetTok `main` at the time of this audit does not expose a transaction-bound customer-completion projection hook suitable for the shared-billing outbox:

- `backend/internal/gateway/completion/record_types.go`: `completion.Store.Apply(context.Context, *billing.UsageBillingCommand)` returns only the settlement result. It has no transaction callback or transaction handle.
- `backend/internal/billing/postgres/settlement.go`: `SettlementStore.Apply` owns the financial transaction and delegates to its own `applyOnce` attempt. The caller cannot insert an outbox row in that same transaction through the public interface.
- `backend/internal/gateway/completion/record.go`: the completion recorder calls `Apply` and then writes the usage analysis row through `WriteUsage`; this is not one atomic transaction.
- `backend/internal/app/assembly_billing_wire.go`: Wire binds `completion.Store` directly to the existing `*billingpostgres.SettlementStore`.
- `backend/internal/app/gateway_completion_billing.go`: the current application composition constructs the existing completion recorders; no Commerce billing-account resolver or transaction-scoped outbox seam is present.

A decorator that calls `Apply` and then inserts the outbox in a second transaction would create a crash window and does not satisfy the atomic completion/evidence requirement. A polling worker or post-commit callback has the same limitation. Do not describe any of these as an atomic host integration.

The repository's existing `billing.SystemUsageCommand` / `SettlementStore.ApplySystemUsage` path is a valid example of a transaction-bound projection callback, but its identity and invariant are provider-attempt-only; it explicitly does not own customer balances, subscriptions, team counters or API-key billing. Reusing it for customer billing by attaching a customer ID would conflate provider cost attempts with customer-rated executions.

**Current safe boundary:** keep PR #12 as an isolated library/outbox qualification. Do not wire it into customer completion, do not route Commerce-managed admission to Flexprice, and do not change upstream-owned TokenRouter settlement files. A future host slice requires an approved product-owned integration seam and a server-resolved Commerce Merchant/Application + billing-account mapping. The seam must atomically persist the event with the correct durable completion/evidence transaction while preserving legacy settlement and task Reserve/Capture/Release for independent legacy scopes.

The organization repository bootstrap issue for the separate Flexprice build workspace is [agent-teams-ai/.github#557](https://github.com/agent-teams-ai/.github/issues/557). It requests a controlled build repository; it does not itself provision that repository or grant additional organization creation capabilities.

## Paddle one-off checkout capability revalidation — 2026-12-05

Current Flexprice `main` `409ade1266dffecf172dcf47654554fb3b8dadad` was traced through the payment-provider resolver and the existing Paddle integration.

- `internal/ee/service/payment_provider_resolver.go`: `gatewayCapabilities` includes Chargebee, Razorpay, Stripe and Nomod; Paddle is not included. A configured Paddle connection therefore cannot be resolved for `IntegrationCapabilityCheckout`, and it is omitted from the customer-facing provider capability list.
- `internal/integration/paddle/payment.go`: the Paddle PaymentService is explicitly webhook-only; it accepts an already completed external Paddle transaction, creates a Flexprice payment record and reconciles a Flexprice invoice. It does not initiate a checkout/payment link.
- `internal/integration/paddle/sync_service.go`: its `CreateTransaction` usage is the zero-value subscription bootstrap transaction only.
- The generic Customer Portal wallet top-up does create a pay-first invoice and checkout session, but its success path completes a Flexprice wallet credit transaction. It is not an acceptable substitute for a provider-only invoice/payment adapter under ADR-0011.

**Disposition:** Stage 2 (standalone paid top-up) is not implemented by the current native Paddle adapter. Do not advertise Paddle checkout by adding a capability-map entry alone. The controlled Flexprice build must either implement a provider-only one-off invoice → Paddle CreateTransaction flow with durable operation correlation and no Flexprice wallet/subscription/entitlement mutation, or explicitly defer one-off top-ups for the first qualified profile. The exact Paddle sandbox must prove no-subscription payment, exact invoice correlation, payment replay and no wallet mutation. No production charge or sandbox run is claimed here.

## GetTok provider-quota callback is not a general usage outbox seam

A follow-up inspection of current GetTok `main` confirms that `SettlementStore` exposes a transaction-bound `ProviderQuotaOutbox` callback, but it is narrowly scoped to provider scheduling when provider quota crosses its threshold. Its only invocation occurs inside the positive provider-quota increment branch for eligible provider types. It is not called for every completed customer usage event and does not carry a general usage-event contract.

Do not repurpose this callback as a shared-billing outbox by smuggling customer usage into provider quota semantics. It would omit ordinary usage events and conflate provider scheduling with customer commercial delivery. The existing callback therefore does not change the host seam conclusion: an owner-approved general completion transaction hook is still absent, and the provider outbox must remain semantically separate.

## Paddle transaction webhook recovery audit — current Flexprice main

Source baseline: `flexprice/flexprice` main `409ade1266dffecf172dcf47654554fb3b8dadad`. Re-read exact current files `internal/integration/paddle/payment.go`, `internal/integration/paddle/sync_service.go`, `internal/integration/paddle/webhook/handler.go`, and `internal/api/v1/webhook.go`.

### Confirmed recovery hazards

1. **Payment-exists short-circuit precedes invoice reconciliation.** `ProcessExternalPaddleTransaction` calls `PaymentExistsByGatewayPaymentID`; when true it returns nil immediately. Invoice reconciliation occurs only after the payment record creation path. Therefore, if payment creation succeeds but `ReconcilePaymentStatus` fails, the webhook returns an error for Paddle retry, but the next delivery sees the existing payment and returns success without retrying invoice reconciliation. This is a reproducible ordering defect in the source path, not a sandbox observation.
2. **Failed payment-status update has a best-effort delete cleanup.** After `CreatePayment`, failure of `UpdatePayment(...Succeeded...)` triggers `DeletePayment`. If deletion also fails, the next webhook delivery is caught by the payment-exists short-circuit above and skips both status repair and invoice reconciliation. The code logs cleanup failure but has no durable repair state in this flow.
3. **No durable event inbox/idempotency receipt is used by this Paddle handler path.** The handler dispatches based on `event_type` and transaction ID; no Paddle notification event ID is persisted/claimed in the inspected handler/service path. Payment gateway transaction ID is used as a later payment-level existence check, which is not an event-processing receipt and cannot represent partially completed webhook stages.
4. **Webhook retry semantics are inconsistent across event types.** The API route returns HTTP 500 when `HandleWebhookEvent` returns an error. `transaction.completed` propagates processing errors, but customer/address/subscription handlers log their service errors and return nil, causing the route to acknowledge those failures with HTTP 200. The Handler comment claiming it never returns errors is also inconsistent with the transaction handler's actual return path. Do not assume one uniform Paddle retry policy.
5. **Missing invoice mapping is returned as an error.** `ProcessTransactionCompletedWebhook` logs that no Flexprice invoice mapping was found as a possible unrelated transaction, then returns the not-found error. The API route therefore responds 500 and may cause repeated retries for an intentionally unrelated Paddle transaction unless the deployment has a separate filter/ownership rule.

6. **Concurrent duplicate webhooks can race through the payment existence check.** `PaymentExistsByGatewayPaymentID` is a Count query; `CreatePayment` follows separately, and the Paddle flow only writes `GatewayPaymentID` in a later `UpdatePayment`. The Ent schema's gateway-payment index is non-unique; its unique index is on the distinct idempotency key. Two simultaneous deliveries can both observe no row, create two payment rows without gateway IDs, then both attach the same Paddle transaction ID. A durable event inbox/claim and a database-enforced gateway transaction uniqueness strategy are required; read-before-create is not a concurrency fence.

### Required controlled-build remediation / qualification

- Add a durable webhook inbox keyed by provider + connection/environment + Paddle notification event ID, with payload fingerprint, received/processing/completed/held state, attempt metadata and transactional stage progress. Do not rely only on payment gateway transaction ID.
- Make payment creation, succeeded-state transition and invoice reconciliation recoverable as explicit idempotent stages. An existing payment must not imply invoice reconciliation is complete; retries must resume/verify missing stages.
- Replace best-effort delete as the only repair mechanism with a durable recoverable payment state or reconciliation job; preserve ambiguous state rather than acknowledging it as complete.
- Classify intentionally unlinked transactions as acknowledged/ignored only after an explicit, verified ownership/correlation rule; distinguish expected no-mapping from transient mapping propagation delay.
- Align per-event-type error propagation with the configured Paddle retry contract; transient failures must not be swallowed into HTTP 200 before durable completion.
- Sandbox tests must inject failures after payment create, during payment status update, during cleanup, during invoice reconciliation, and after each durable checkpoint; replay the same Paddle event and prove exactly one payment and eventual invoice reconciliation, including duplicate/out-of-order delivery.

**Disposition:** the current native Paddle webhook path is not qualified for payment-backed standalone top-up or reliable one-off invoice reconciliation. These defects are in upstream Flexprice source and are recorded as controlled-build work; they are not fixed by GetTok PR #12 or Platform documentation.
