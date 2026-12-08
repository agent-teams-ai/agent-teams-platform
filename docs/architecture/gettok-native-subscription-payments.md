---
id: architecture.gettok-native-subscription-payments
type: architecture
status: proposed
owner: architecture/integration
summary: Payments SDK reuse, native paid periods, quota policy and recovery for the bounded GetTok subscription launch.
related:
  - ADR-0011
  - architecture.gettok-native-subscription-launch-plan
  - architecture.gettok-native-subscription-desktop-integration
  - architecture.gettok-native-subscription-validation-and-operations
  - architecture.gettok-native-subscription-decisions-and-estimates
---

# GetTok Native Subscription Payments

## 1. Result and ownership

This proposed slice adds direct Paddle recurring payments to existing GetTok
subscriptions. A confirmed payment creates one native allowance for its exact
paid interval. GetTok continues to admit inference and settle actual usage.
Desktop displays that state and uses app-owned keys; it does not issue credits,
calculate renewal dates or decide that a payment succeeded.

The [launch plan](gettok-native-subscription-launch-plan.md) owns scope and
sequencing. [Decisions and estimates](gettok-native-subscription-decisions-and-estimates.md)
owns the selected Q4-A protection, remaining policy choices and non-overlapping
budget, including the Q10 SDK-versus-Go implementation comparison.
[Validation and operations](gettok-native-subscription-validation-and-operations.md)
owns the joined acceptance matrix and release evidence. This document defines
financial behavior to implement; it reports no executed Paddle sandbox or
qualified billing E2E.

| Owner | Responsibility |
| --- | --- |
| GetTok native payment layer | Purchase terms, trusted buyer/order binding, consumer receipts and recoverable native fulfillment |
| Payments SDK in the proposed private TypeScript host | Paddle commands, raw event custody, provider reconciliation and durable versioned evidence delivery |
| GetTok native billing | Grant, allowance, original-period usage and customer financial coverage |
| Paddle | Collection, external subscription/transaction and adjustment evidence |
| GetTok portal | Customer terms, checkout, renewal/cancel state and supported management actions |
| Desktop | Authorized status and gateway consumption using the same native payer |

The recommended Q10-A route uses our implemented Payments SDK as the sole
application mutation owner for the selected Paddle objects. Native Go consumes
its evidence and owns GetTok benefits. This adds one small private Node runtime
and an authenticated transport boundary; it adds no commercial ledger or billing
frontend. The direct Go provider is an alternative, never a fallback writer for
the same objects. Provider/SDK DTOs stay in outer adapters; native public and
domain contracts retain their own financial types.

## 2. Verified reuse and gaps

Source baseline: GetTok
[`3cf5b613627c5e5ee793dd2871d2bd559d656252`](https://github.com/get-tok/get-tok/commit/3cf5b613627c5e5ee793dd2871d2bd559d656252).
Inspect the actual implementation head again before editing. Source observations
do not qualify the proposed new adapter.

| Existing mechanism | Reuse | Required delta or qualification |
| --- | --- | --- |
| Native orders and checkout | Product/user ownership, local purchase lifecycle and existing portal | An SDK client/evidence consumer and immutable recurring price binding are absent from the inspected integration |
| Payment provider interface | Existing create/query/notification/refund boundaries | It does not supply the complete recurring subscription lifecycle |
| Native fulfillment | Existing order-to-subscription behavior and idempotency seams | A paid external interval cannot be represented by blindly extending fixed-day validity |
| Subscription quota windows | Existing daily/weekly/monthly counters and native allowance display | Current monthly windows and validity use 30-day arithmetic, not arbitrary calendar periods |
| Ordinary inference settlement | Actual usage, provider cost, native subscription allocation and durable transaction | In-flight excess may debit a negative wallet; subscription funding alone does not prohibit it |
| Task reservation/capture/release | Existing task obligations and transaction ownership | Preserve original paid period; current release paths include fixed 30-day assumptions |
| Durable host shadow | Retained completion and financial observation/recovery infrastructure | It is not a native Paddle webhook inbox or recurring payment processor |
| Native key funding | Several eligible keys can refer to a native subscription | App-owned keys need controlled successor handoff without an online Desktop |
| Generic payment notification | Existing signature/provider adapter dispatch pattern | Unknown local orders can be acknowledged; the new Paddle path needs durable intake before acknowledgement |
| Generic payment confirmation | Existing order validation and fulfillment seam | Float-based amount tolerance is not exact currency/tax reconciliation for Paddle |
| Native grant source-order recovery | Existing source-order lookup and serialized service paths | The inspected source-order index alone is not a database uniqueness guarantee for new provider cycles |
| Native subscription revoke/admin mutation | Existing self-service and operational behavior | Queued-grant acceleration, extension/reset and key rebinding must not alter immutable externally paid intervals |

Primary source anchors:

- [Provider interface](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/payment/types.go)
  and [factory](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/payment/provider/factory.go).
- [Checkout](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/payment/checkout.go),
  [fulfillment](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/payment/fulfillment.go)
  and [order lifecycle](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/payment/order_lifecycle.go).
- [Subscription semantics](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription.go),
  [subscription service](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription_service.go)
  and [PostgreSQL settlement](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/postgres/settlement.go).
- [Native commercial rules](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/docs/domains/payments_and_entitlements.md),
  [admission funding](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/gateway/admission/funding.go)
  and [native subscription schema](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/ent/schema/user_subscription.go).

Do not treat an existing provider-specific lost-checkout-response workaround
as a generic guarantee for Paddle. Review the dispatch/cleanup/finalization
boundary of the actual new adapter.

### 2.1 Implemented Payments SDK and the proposed host

The follow-up source review inspected Payments SDK
[`83d8a68fb6b65d4f745368021a374b38e9c311e0`](https://github.com/agent-teams-ai/payments-sdk/commit/83d8a68fb6b65d4f745368021a374b38e9c311e0).
It is implemented TypeScript/ESM code, not just an architecture direction. The
core, Paddle and PostgreSQL packages supply monthly quantity-one recurring
checkout, supported cancellation/payment-method operations, signature checking,
durable inbox, uncertain-operation handling, reconciliation and evidence
delivery. Its Paddle adapter uses the official Paddle Node SDK. No Go package
or already operated payment API was verified.

The maintained HTTP example exposes purchase and webhook handlers; the durable
example composes storage and workers with host-supplied authentication and
consumers. They are implementation seams, not a stable deployed REST service.
Build the smallest private host around those packages and their public APIs:

1. Compose one qualified package/runtime version, server-controlled catalog,
   connection scope, PostgreSQL storage and the existing SDK worker transport.
   Reuse deployment infrastructure where suitable; a separate machine, repository,
   broker or public service is not a prerequisite.
2. Expose only the commands/status/management operations this profile needs.
   GetTok authenticates the customer and derives the permitted buyer, native
   order and offer revision; its authenticated server request binds those facts
   to a stable SDK request key. Do not accept arbitrary buyer/price fields from
   Desktop or silently resolve a catalog revision to today's changed terms.
3. Make the SDK host the only application path that calls Paddle or verifies its
   webhooks. Keep provider inbox, operation state and reconciliation in the SDK;
   do not reproduce them in Go or let Go query private SDK database tables.
4. Choose one durable delivery transport to GetTok. The existing SDK consumer
   callback can call a private authenticated Go endpoint. A polling/ACK wrapper
   is an alternative, not another simultaneous delivery framework.
5. In one native SQL transaction, GetTok records the receipt, validated evidence
   revision and the single grant/effect **or a durable held obligation**, plus
   any needed native outbox. Only after commit return the matching message ID
   and body digest, allowing the SDK to acknowledge delivery. A lost response
   replays the same message and returns the retained native result.
6. Qualify host startup, worker drain, bounded retries, authentication, backup
   recovery and version compatibility together with the Go consumer. Even on
   one PostgreSQL cluster these owners do not share a payment-plus-credit
   transaction. Keep their schemas, write permissions and migrations separate.

Recovery must also cover restoring GetTok to a point before a consumer commit
that the SDK has already acknowledged, and restoring the SDK behind GetTok.
Record both recovery watermarks and use a qualified public replay/history path
to reconcile missing native receipts/effects. An SDK delivery ACK cannot prove
that an older restored GetTok still contains its grant. Do not clear receipts,
invent a new buyer or reuse grant identity to conceal the missing history. If
the available recovery contract cannot cover the retained interval, hold that
scope and close the specific public-contract gap before enabling it.

Public evidence already carries canonical scope, transaction/buyer/intent
identity, immutable offer, exact money as `minorUnits: string`, and a commercial
line's `startsAt`/`endsAt` period. The monthly consumer must require that period
and the eligible completed-payment classification; it cannot substitute today's
subscription interval. An envelope marked complete may still lack a completion
or contain adverse/conflict flags. Validate its schema, scope, digest, revision
and commercial facts before applying a benefit. A new evidence revision is not
permission to grant the same transaction/cycle again.

Two supported-profile limits affect this integration. **Refund initiation is
not implemented in the SDK**; the first proposed refund path is an authorized
provider-console operation followed by retained SDK evidence and native repair.
Cancellation and management links exist, but a broad customer-portal link needs
authority over the full provider customer account. Subscription visibility alone
does not establish it. Public completion money also lacks a full separate
tax/discount breakdown: the selected exact-tax check must fit a qualified
profile or receive a narrow public evidence extension before launch. Reading
SDK private storage or dropping required validation is not an alternative.

Package version 0.5.0 is declared but was not published to npm at this inspected
source. Pin a verified build/archive. Its existing synthetic provider tests and
recorded PostgreSQL qualification do not prove our host, real Paddle account or
joined GetTok paid-period behavior. Q10 compares this remaining integration work
with the native Go alternative; reuse does not make E3 or E4 disappear.

Primary sources: [SDK contract](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/README.md),
[durable host composition](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/examples/paddle-postgres.ts),
[public evidence types](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/packages/payments-core/src/features/payment-evidence/domain/model.ts),
[exact value types](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/packages/payments-core/src/features/payment-evidence/domain/value-types.ts)
and [qualification boundaries](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/docs/qualification.md).

### 2.2 Convenient Go client and Foundation Service profile

Keep the first transport small: authenticated private HTTP/JSON commands from
GetTok to the SDK host, and one SDK consumer callback that delivers versioned
evidence to a private Go endpoint. The maintained SDK HTTP example is a starting
seam, not the final route contract. Do not run a Node subprocess for each request
or let payment RPC become part of inference/token streaming.

The API owner publishes one language-neutral contract for the needed purchase,
operation-status, cancel and authorized management actions, plus the evidence
delivery/ACK boundary. GetTok consumes a small typed Go facade: application use
cases call those operations without assembling HTTP payloads at every call site.
Keep server-derived buyer/order/offer identity, stable request keys, bounded
timeouts and typed pending/unknown/unsupported results. A transport retry must
not create another payment intent or a second owner of mutation retries.

Use Engineering Foundation's **Service profile** for this actual service-client
boundary. Its existing guide covers owned contracts, selected native generators,
idiomatic facades, generation-drift checks and real TypeScript/Go calls. It does
not supply a payment RPC runtime, authenticate the product or translate the
TypeScript SDK into Go. Foundation stays a development dependency and must not
appear in the payment host's production dependency closure.

Select the existing owner-compatible REST contract/generation tooling and exact
pins during N0. Do not introduce a parallel Buf/Connect IDL merely to use the
Foundation guide. If an already accepted owning contract requires another
transport, reconcile that one contract before implementation; do not maintain
two payment APIs. Keep generated-only output separate from the authored facade
and use the SDK's native `sdk:generate` where applicable, `sdk:check` and
`sdk:pack` equivalents rather than adding a new task runner or generator.

The focused transport qualification must call the real disposable TS host from
the actual Go client and exercise success, authentication/scope rejection,
typed pending/unknown results, absent/unsupported fields, exact string money,
supported revision ranges and commit-before-ACK recovery. Compile-only checks
and Foundation's example Identity service do not qualify this payment contract.
SDK-public evidence and the selected wire format must preserve digest/identity
meaning; an ad hoc Go JSON serialization is not a new canonical evidence rule.

Sources: [Foundation Universal SDK guide](https://github.com/agent-teams-ai/engineering-foundation/blob/f901cfdf82031e351935da040e023197ceb8b862/docs/reference/universal-sdk.md)
and the [delivered organization SDK standard](https://github.com/agent-teams-ai/.github/blob/d0a65c6c702e1783dd5ab606371b6ce3797f850b/docs/universal-sdk-standard.md).
This refines the already counted E3 host/client work; it does not add a public
multi-language SDK product or a Foundation upgrade to this documentation PR.

### 2.3 Scaling the payment host independently of inference

| Work | Runtime path | Scaling owner |
| --- | --- | --- |
| Model requests and streaming | Desktop/runtime to GetTok to the selected upstream, initially DeepInfra | Existing GetTok inference, admission and settlement owners |
| Purchase, renewal, cancellation and financial recovery | GetTok/portal to payment host to Paddle; webhooks and evidence return through durable processing | SDK host and its native GetTok consumer |
| Remaining allowance and ordinary usage display | Desktop to authorized committed GetTok state/projections | Native GetTok status/analytics; no Paddle RPC per refresh |

Start with one long-lived host process and its existing SDK workers, backed by
the admitted PostgreSQL profile. The SDK's
[PostgreSQL adapter](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/packages/payments-postgres/README.md)
supports replicas competing in one stable namespace with durable obligations,
bounded claims/repair and consumer-specific ACK. SQL transactions are not held
across provider or consumer network calls. These mechanisms support horizontal
application-worker scaling; they are not a measured throughput/HA result.

The SDK's default `maxConcurrentMutations = 32` is per runtime/process, not a
cluster-wide payment rate limiter. Before adding replicas, record their maximum
count including rollout overlap, the combined provider-call budget, connection
pool capacity, queue age/latency and Paddle limits. Never use a fresh namespace
to make another replica appear independent of existing payment history.

The currently qualified durable database profile uses one primary without
automatic lossy failover. Application replicas do not establish zero-loss DB
failover. Keep the documented restore fences and both producer/consumer recovery
watermarks. First qualify two competing disposable workers/instances with
duplicate events and a crash between native commit and SDK ACK, then measure
backlog/latency for the actual deployment before making a capacity claim.

No particular agent count or transactions-per-second figure follows from this
source review. Large inference traffic does not pass through the payment host;
capacity changes should follow observed payment backlog and latency, not create
a new scaling platform in anticipation of hypothetical load.

### 2.4 Shared SDK mechanisms and owner adoption

The 2026-12-06 owner follow-up selects maximum applicable reuse of the Universal
SDK engineering route. Apply it to both actual service-client boundaries and
retain the embedded Payments library's existing responsibilities:

| Boundary | Profile and owner | Concrete artifact/work |
| --- | --- | --- |
| Desktop TypeScript to GetTok Go | Service; GetTok owns its native-application/REST API | Narrow TS facade and owned wire contract, as detailed in the Desktop plan |
| GetTok Go to the private payment host | Service; payment host owns the admitted transport profile over the SDK public roles | Typed Go facade for the selected operations and native error/unknown behavior |
| Payment evidence delivered to GetTok | Same joined Service integration, with the existing evidence owner and GetTok receiver | Versioned callback/ACK binding preserving message identity and digest; no new financial envelope model |
| Payments SDK inside its Node host | Embedded library; Payments SDK | Existing public package/role entrypoints and packed-consumer evidence; host composition does not turn the library into a mandatory service |

Use the current [Universal SDK standard](https://github.com/agent-teams-ai/.github/blob/main/docs/universal-sdk-standard.md)
as owner guidance and the immutable sources in §2.2 as inspection evidence.
The central standard was delivered by
[organization PR #555](https://github.com/agent-teams-ai/.github/pull/555).
[Payments PR #33](https://github.com/agent-teams-ai/payments-sdk/pull/33), inspected
open at 894c1db02c78c1f9ba656cd4dee592fd434735d2, already proposes its embedded
adoption record and legacy Foundation/FMS/Stack tooling gap. Reconcile with that
owner record during implementation; do not create another embedded-adoption
plan or treat the open PR as merged Service qualification.

The host maps only the relevant
[public SDK roles](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/packages/payments-core/src/features/payment-evidence/application/payments-api.ts):
PaymentsCheckout, PaymentsRead, PaymentsManagement and the owned delivery
boundary. For example, the buyer read requires both operation and buyer
identity; privileged processing/inspection remains a worker/operator capability.
Do not serialize the combined runtime object into a buyer API, duplicate the
SDK's business types as a new billing domain or create another mutation retry
owner.

The SDK adoption work is concrete and ordered:

1. Inventory the actual REST/native contract, public SDK roles and relevant
   adoption record in each API owner. Select exact compatible tool artifacts
   through that owner's existing dependency/adoption process.
2. Define the smallest needed owned contract and behavioral vectors. Reuse the
   accepted REST representation; Foundation's Connect example is not a reason
   to add a parallel IDL or change the product's transport.
3. Generate only the selected contract's generated leaves where applicable and
   write small TS/Go facades. Use injected owner capabilities for credentials,
   cancellation and transport; keep UI, database transactions and retry policy
   outside generated DTOs.
4. Reuse Foundation's public
   [generation comparison API](https://github.com/agent-teams-ai/engineering-foundation/blob/f901cfdf82031e351935da040e023197ceb8b862/docs/reference/sdk-generation.md)
   for complete generated-file drift; keep semantic compatibility as its
   separate existing owner check. Do not create a local replacement comparator.
5. Wire real generation/check/pack commands into the existing native gate.
   Install the actual artifacts outside source aliases, then call disposable
   Go and TS servers from the intended client languages. No compiler-only pass
   or toy Identity fixture substitutes for these calls.
6. Execute the developer journey written in the owner guide. Record exact
   artifacts, useful success, typed refusal, supported targets and unresolved
   evidence. Keep Foundation/Stack and qualification fixtures outside the
   runtime dependency closure.

No missing Foundation runtime capability was demonstrated by this review.
Its guide permits REST, while the maintained cross-language Service example
uses Connect. If both actual adoptions expose the same reproducible REST
authoring/checking friction, improve the smallest shared example or mechanism
in Foundation with those consumer cases. A bounded REST installed-consumer
example is a credible conditional improvement; a new generator, network runtime,
schema registry or language framework is not justified by this plan.

That conditional Foundation improvement is not an entry prerequisite for
independent native integration. Do not hide a Foundation/FMS/Stack upgrade
inside SDK-wrapper work or initialize a disallowed compiler to pass a check.
The assigned owner records that exact tooling gap and completes the applicable
adoption before claiming its dependent SDK gate. This documentation PR changes
no SDK source, toolchain or release.

## 3. First supported commercial profile

The recommended first qualification uses one fixed recurring plan, quantity one,
one verified two-decimal checkout currency and one explicit tax representation.
The native allowance unit and conversion/rating policy are separate from the
checkout currency. Require an exact declared mapping; no implicit FX pool or
conversion from paid currency to a guessed number of model tokens.

Initial terms below distinguish selected customer protection from the remaining
recommended terms awaiting their applicable owner decisions:

- One allowance for each successfully paid provider-backed monthly interval.
- No rollover of unused allowance into another period.
- No plan proration, add-ons, trials, automatic partial refunds or arbitrary
  next-period plan changes in the first profile.
- Cancellation at the paid period end, with no new unpaid allowance after a
  failed or unknown renewal.
- **Selected Q4-A:** no automatic extra card charge or customer wallet debit for
  uncovered usage; bounded operator coverage of admitted excess remains explicit.

Existing native fixed-duration plans and wallets keep their current behavior
outside this new profile. This is not a global rewrite of the meaning of
monthly subscriptions. Native daily/weekly sublimits may still constrain a plan;
the selected offer must say whether they apply, and status must display them.

Before checkout, snapshot the server-selected payer, native offer revision,
allowance units/limits, recurring price/product references, currency/tax policy,
quantity, funding policy and cancellation/refund terms. A later catalog edit
must not change what an existing payment purchased.

The first catalog does not require selling multiple simultaneous recurring plans
to the same payer. Apply the selected duplicate-purchase/coexistence rule before
opening checkout: an active or unresolved recurring purchase is not permission
to start another independent monthly charge. Existing different native plans
remain representable, and successive paid-cycle grants remain one logical
subscription choice. An unsupported upgrade/second recurring purchase has an
explicit refusal or management route, never silent quota pooling.

## 4. Minimum durable model and database boundaries

Reuse native orders, subscriptions, account IDs, configuration and workers, and
the SDK's existing operation/inbox/delivery storage under Q10-A.
The following records are required meanings, not a mandate for one new table per
row or a universal billing schema. SDK provider facts stay with the SDK owner;
native purchase terms, consumer receipts, paid-cycle grants and usage stay with
GetTok and its native migration conventions.

| Durable fact | Minimum identity and contents | Required invariant |
| --- | --- | --- |
| Provider connection | Provider, canonical merchant/account scope, environment and secret reference | Different merchants/environments are isolated; aliases and secret rotation retain the same financial namespace |
| Purchase intent | Native order/payer, immutable offer/price, amount/currency/tax profile and operation fingerprint | A conflicting repeat cannot change the original purchase |
| External operation | Stable local operation ID, kind, original request, dispatch state and provider references | Persist before mutation; unknown outcome cannot authorize a fresh mutation |
| Provider subscription binding | Native payer/offer and external customer/subscription under the connection | Email, a browser field or the latest matching subscription cannot select the payer |
| Verified event inbox | Connection, provider event ID, verified contents/fingerprint, custody time and processing progress | Durable custody precedes acknowledgement; duplicate identity has one processing history |
| Paid cycle | Subscription binding, exact start/end, price/quantity evidence and paid transaction references | One admitted grant for the same qualified cycle; conflicting cycle evidence is held |
| Native grant link | Paid cycle, native order and native grant ID | Grant creation and fulfillment completion are serialized/idempotent across workers |
| SDK consumer receipt | Producer/scope, schema, message ID, digest, revision and committed native disposition | Acknowledge only after native effect or held obligation commits; repeated delivery cannot issue another benefit |
| Accepted usage obligation | Original payer, grant, paid-period ID, applicable pricing/funding policy and completion identity | Retry, expiry, renewal or key rotation cannot retarget the accepted operation |
| Adjustment observation | Provider adjustment identity, original transaction/cycle, amount and declared local disposition | Refund/dispute evidence is retained without deleting incurred cost |

Introduce database-enforced uniqueness for new operation/event/cycle/benefit
identities in their real connection namespace. A read-before-create check is not
a concurrency guarantee. The inspected native `SourceOrderID` lookup is a reuse
seam, not proof of a unique index for the new cycle identity. Combine native
transaction/locking behavior with explicit constraints for the added records.

Also enforce a unique external-transaction binding: within its canonical provider,
merchant/account and environment namespace, one transaction cannot fund multiple
native payments/cycles. Different legitimate events may describe that same
transaction. Connection aliases and credential rotation preserve the canonical
namespace; a new configuration row is not a new financial identity.

Distinct provider transactions are distinct payment facts even if their amount,
subscription and period match. If two successful collections appear to fund one
cycle, retain both facts, issue no accidental second allowance and reconcile the
overpayment/conflict according to policy. Do not overwrite one transaction with
the other or hide the discrepancy as an ordinary duplicate webhook.

External HTTP and SQL cannot form one transaction. Locally, grant application
and its completion marker must be atomic where the native transaction permits
it; otherwise use a retained idempotent staged result with one enforced benefit
identity. Do not mark the operation complete merely because a payment row exists.

### 4.1 External-operation state

Use the existing state vocabulary where equivalent. The behavior must distinguish
prepared, dispatch-started, confirmed-success, confirmed-rejection, unknown and
held outcomes. Save the immutable request before dispatch and mark dispatch start
before the network call. A process crash after that point may leave uncertainty.

Under Q10-A this is a qualification of the existing SDK state machine, not an
instruction to port it into Go. The native order retains its SDK operation
reference and truthful pending/unknown outcome; it does not launch a direct
Paddle request when the SDK host is slow or unavailable.

Timeout, connection reset, lease expiry and local commit failure do not prove
that an external effect failed. Reconcile the original operation using provider
reads and correlated events. Retry an external mutation only when the exact
endpoint's qualified semantics prove the same intended effect is safely
replayable; an application operation ID or custom-data field is not itself a
provider idempotency guarantee.

Use attempt fencing and bounded worker claims for concurrent recovery. A stale
worker must not confirm, clear or replace a newer attempt. Retain exhausted,
conflicting and insufficiently evidenced operations as visible held work.
Reads and local repair can be retried independently from payment mutations.

### 4.2 Verified webhook custody

Under Q10-A the SDK host owns this custody sequence. Go receives normalized
versioned evidence and implements the separate consumer commit/ACK contract.

1. Match the configured connection/environment and verify the signature against
   the raw body using the qualified provider mechanism and current key reference.
2. Validate bounded payload shape and extract the provider event identity.
   Distinguish an event from a delivery/notification attempt where Paddle does.
3. Persist the verified event and required recovery contents under the correct
   unique namespace, with a payload fingerprint and declared retention/access.
4. Acknowledge only after custody commits. A verified event with an unknown
   local order is retained for correlation, not silently treated as processed.
5. Process through a bounded worker, recording progress and the native result.
   A duplicate event resumes incomplete work or returns the retained completion.
6. Hold conflicting identity/payload, unsupported owned event types and missing
   relationships visibly. Preserve isolation from intentionally unrelated
   merchant objects under an explicit ownership filter.

Use a suitable signature rotation policy and preserve enough historical
connection identity to recover accepted events after credential rotation.
Do not publish secrets or unrestricted financial payloads in test evidence.

## 5. Initial purchase and exact amount validation

1. Authorize the payer through the existing portal session and native account
   rules. Apply the selected coexistence policy if another grant already exists.
2. Resolve server-owned product/price mapping and save the immutable native
   order/operation. Client price, customer or allowance fields are not authority.
3. Dispatch the qualified Paddle checkout/transaction creation through the
   designated payment owner (SDK host for Q10-A); persist its operation/provider
   references and the observed result without a second direct payment path.
4. Return a trusted checkout destination through the existing portal. Preserve
   uncertainty if creation succeeded but its local response/save was lost.
5. On browser return, display pending state and read authoritative native status.
   The redirect cannot activate a grant, even if it says payment succeeded.
6. Retain the verified completed-transaction observation. Resolve its native
   intent, payer, connection, product/price, quantity and exact charged interval.
7. Validate financial evidence before mapping into native amount storage. Define
   which gross/net/tax amounts the selected offer expects and compare the correct
   quantities. Unknown tax outcomes must not be accepted by a broad tolerance.
8. Apply the one native grant for the confirmed paid cycle, preserving the
   immutable purchase terms. Complete its retained fulfillment stages.
9. Publish/read native status after commit. Desktop and portal may then show the
   paid allowance; projections must recover if their update fails.

Bind the selected price, quantity, currency and tax treatment to the provider
checkout before collection. Capture its authoritative displayed/previewed total
and specify which address/tax recalculations are permitted by the accepted offer.
Reconcile the final collected breakdown against that rule. A changed base price
or unsupported tax outcome requires a fresh approved quote or a held disposition;
it cannot silently rewrite the native purchase. Permitted tax recalculation is
recorded explicitly rather than hidden by a floating-point amount tolerance.

Paddle amount strings/minor units must be parsed with exact bounded integer or
decimal rules. The inspected native order storage uses `decimal(20,2)` and its
confirmation helper accepts `float64` inputs. For the selected currency, prove
scale/range, rounding and conversion at that boundary; otherwise use a narrow
exact-value confirmation seam in the native owner. Do not globally migrate every
money type or infer correctness from matching formatted totals.

Do not grant on a created/billed transaction, a subscription's active flag or an
uncorrelated customer payment. Under the recommended profile, qualification
requires the matched completed transaction and its charged recurring period.
Missing or conflicting required evidence remains pending/held until resolved.

## 6. Monthly collection and recurring lifecycle

Paddle owns the scheduled recurring collection for the external subscription.
GetTok observes and reconciles that lifecycle. A local monthly timer does not
submit another charge or fabricate a paid grant because a calendar date arrived.

The user-selected expectation is automatic restoration of the new period's
allowance without manual intervention. Availability begins when qualifying
payment evidence has been applied in GetTok and the interval has started. It is
not an atomic transaction across Paddle, the SDK host and GetTok, and there is
no measured zero-delay SLA in this plan. The SDK retains and reconciles missing
provider observations; its durable delivery and GetTok's receipts recover a
failed handoff. UI shows pending fulfillment during that gap and refreshes
automatically. A second checkout, repeated login or manual key replacement must
not be the recovery procedure for an already confirmed renewal.

| Observation | Native behavior |
| --- | --- |
| External subscription created/updated | Retain authoritative binding and next-action information; no payment-backed grant from status alone |
| Transaction created or billed for renewal | Retain pending cycle/payment evidence; current paid interval keeps its existing bounds |
| Matched transaction completed | Apply that exact paid cycle once and make it eligible at its actual start |
| Payment failed or outcome unknown | No new paid allowance; use the accepted past-due/grace policy and retain recovery |
| Cancellation scheduled at period end | Display its effective end and preserve paid access until then |
| Immediate cancellation, pause or unsupported portal change | Apply the explicitly qualified policy or hold/restrict for reconciliation; do not silently reinterpret paid terms |
| Late successful collection | Reconcile its actual charged interval; do not start a fresh month at webhook receipt time |
| Duplicate or older observation | Resume incomplete stages; do not downgrade newer authoritative facts or restore cancelled renewal |

Arrival order is not a subscription revision. Use documented provider timestamps
and current/historical reads as appropriate to the chosen transition. A newer
subscription snapshot does not replace the original completed transaction's
period or financial facts. If event ordering and external state disagree, retain
both observations and reconcile instead of guessing from the last received event.

The provider may legitimately retry collection under its configured policy.
GetTok must distinguish that provider-managed retry from an instruction to issue
a new payment mutation. Failed-payment notices, retry schedule, final suspension
and cancellation behavior are exact configuration/qualification inputs.

## 7. Exact paid periods and native quota

### 7.1 One native grant for each paid cycle

Q3-A recommends explicit provider-paid grants with half-open intervals
`[starts_at, ends_at)`. Normalize instant representation without changing the
provider's billing anchor. The provider-backed interval may be 28, 29, 30 or
31 days; it is not equivalent to thirty 24-hour days or a server-local month.

Provider boundaries are immutable instants. Admission records a server-owned
instant, and eligibility/key handoff uses one declared server/database time
authority. Display time zones do not change those instants. Qualify the timing
tolerance and stop uncertain admission/handoff if relevant clock disagreement
exceeds it. Reuse the existing time/database boundary; no new clock service.

Keep a stable recurring binding to the external subscription and immutable
links to its successive native grants. This is correlation inside native
billing, not a second commercial account/ledger. Do not globally change
`SubscriptionMonthlyWindow`, fixed-duration purchase validation or unrelated
native grant chaining.

For this profile, allocation, normalization, availability, status, repair and
release must use the explicit paid-period bounds. Daily/weekly caps, if present,
remain simultaneous constraints, not additional money that can be summed with
the paid-period allowance. A monthly counter reset must not happen again at
30 days inside a 31-day paid grant or fail because a February interval is shorter.

Apply a future paid cycle once but do not make it spendable before its start.
For a late payment, respect the already recorded external interval. Decide
explicitly what overlapping ordinary native grants mean before enabling a
purchase; do not accidentally extend both entitlements.

### 7.2 Original-period attribution for admitted work

At server admission, capture trusted payer, selected grant/paid-period identity
and the applicable pricing/funding-policy revision for the admitted operation.
Persist that attribution through the existing accepted completion/task recovery
boundary. Client timestamps and today's key pointer cannot reconstruct it.

The inspected settlement path selects active grants using current database time.
That selection is insufficient for a request accepted before expiry and completed
after it. The new profile must recover the original accepted obligation against
its original period even when it is no longer open to new requests. This does
not authorize an arbitrary client to backdate new usage into an expired grant.

Reuse the existing durable command/receipt mechanism where it carries the
required facts. Version added fields and define handling of older retained
commands. Do not claim recovery before the first required durable commit or
rerun an upstream model request merely to reconstruct financial completion.

For tasks, retain original reservation allocations and their exact interval.
Capture, partial capture, cancellation and release use that allocation, including
day 31 and completion after renewal. Returning an old hold must not credit a
new paid grant or a wallet chosen from current configuration. Preserve actual
cost and any unresolved obligation during cleanup.

### 7.3 Server-owned successor keys

GetTok changes future funding selection of the relevant app-owned keys only
after confirming a permitted successor and reaching its effective interval.
Check payer, recurring binding, expected key revision and profile. The operation
is recoverable/idempotent and works while Desktop is offline. A subsequent stale
Desktop update cannot put the key back on the old grant or select an unpaid one.

Retain key fingerprint and historical attribution. This scoped handoff does not
rotate a secret, rewrite old usage, alter unrelated manually managed keys or
replace the original period on accepted work. If renewal is unpaid, new affected
admission remains closed while account/status/portal authorization can stay valid.

### 7.4 Protect externally paid periods from generic native edits

Review native self-revoke, time-chain repair, queued-grant acceleration, extension,
quota reset, plan editing and broad key rebinding. They must not start the next
paid period early, grant another allowance for an already used cycle or change
historical purchased terms for this profile.

Use explicit source/profile semantics to reject an incompatible generic action
or route it through the qualified recurring lifecycle. Do not disable existing
native behavior for other accounts. Legitimate corrections retain an auditable
adjustment and original evidence rather than rewriting the paid interval.

## 8. In-flight excess and the selected no-debt policy

Ordinary native inference performs an admission check and later settles actual
usage. Several admitted requests can exceed the allowance that was visible at
admission. Native subscription mode can allocate the covered portion and put the
remainder onto the wallet, including a negative balance. Existing task reservation
is not proof of a strict reservation for every inference protocol.

The owner selected Q4-A in the 2026-12-05 follow-up. It is a required result for
this new profile, not an existing native guarantee. The numerical operator
exposure ceiling and qualified request classes still need to be defined:

1. Stop new affected admission when authoritative allowance is unavailable or
   exhausted; preserve existing request-time security and native technical caps.
2. Settle real usage and provider cost once under the original period/policy.
3. Record the amount covered by the purchased allowance and any operator-covered
   excess separately enough to reconcile the financial outcome.
4. Prevent automatic customer wallet debit for uncovered excess under this
   profile, whether the starting wallet is positive, zero or negative. Do not
   erase cost, silently charge another grant or report the whole request as free.
5. Enforce and observe the declared server-side exposure envelope across all
   keys, replicas, queued requests and stale-settlement/admission intervals.

Do not initiate an additional card charge or automatic top-up for this excess.
The agreed recurring monthly payment remains enabled. An explicit separate
purchase, if offered, requires its own customer action and supported policy.

If native controls cannot bound that envelope, exclude the unbounded model or
execution class, add the minimal qualified control and re-estimate it, or
separately select strict reserve/capture/release. A count of visible Desktop
agents is not a total cost bound. Q4-C is not included in the baseline or the
Q4-A increment.

The additional Q4-A estimate covers the excess-coverage rule, its records and
bounded controls. Exact periods, late-completion identity, task day-31 handling
and successor key selection are already E4 work and are not counted again.

## 9. Refunds, disputes and financial repair

Cancellation of future collection does not refund an existing payment. A refund
request, a provider-accepted adjustment and a completed external reversal are
different observations. Retain their actual states and correlate every adjustment
to the original transaction and paid cycle before changing native access.

The first recommendation is an authorized operator refund in the provider
console, with durable SDK observations and native reconciliation. SDK refund
initiation is unsupported at the inspected revision; no automatic Go refund
fallback is included. It does not promise arbitrary automated partial/prorated
refunds or a new customer refund UI.
Before enabling the path, define its authorized actor, allowed amount, currency/
tax handling, treatment of consumed/in-flight usage, future renewal and customer
notice. If the native interface cannot represent an asynchronous adjustment,
add the narrow required state rather than returning success too early.

| Failure or event | Required disposition |
| --- | --- |
| Refund response lost after an external effect | Reconcile the original operation; never issue another refund from uncertainty alone |
| Reversal webhook repeats | One retained adjustment and one declared local effect |
| Some paid allowance has already been consumed | Preserve incurred cost; follow the accepted refund/access policy without pretending usage never happened |
| Old-period reversal arrives after a newer renewal | Target the original cycle; do not arbitrarily remove or replenish the newer one |
| Dispute or chargeback occurs outside the current portal UI | Persist, restrict/hold as policy requires, reconcile and assign an operator; do not discard the event |
| Unsupported partial refund or portal plan change | Retain evidence and a visible manual/restricted disposition; do not guess an allowance ratio |
| Local adjustment commit is uncertain | Re-read by stable identity and resume the unfinished stage |

Use existing native correction/audit facilities where their semantics fit. A
manual disposition still needs an attributable action, stable identity, retained
reason and repeatable final result. It is not permission to edit balances directly
or lose provider evidence.

## 10. Implementation inventory and order

These paths are owning seams to inspect, not a promise that all files need edits.
Choose new filenames inside the existing owners during implementation. Keep
generated Ent/Wire output separate from handwritten source accounting.

| Existing owner/path | Proposed bounded change | Acceptance responsibility |
| --- | --- | --- |
| GetTok-owned TypeScript host, proposed `integrations/payments-host/`; SDK public core/Paddle/PostgreSQL packages | Qualified composition, authenticated private commands, webhook ingress, delivery and lifecycle; N0 admits the concrete owner path/build/deployment profile | Reuse SDK behavior; no new public payment platform or independent commercial store |
| `backend/internal/payment/provider/factory.go` and provider implementations | SDK-host client for Q10-A, or native Paddle adapter only if Q10-B is selected | Supported operation outcomes; never two Paddle mutation owners |
| `backend/internal/payment/types.go` | Reuse native ports; add only missing recurring/evidence meanings | No provider SDK types escape the adapter |
| `backend/internal/payment/checkout.go` | Persist immutable intent and safe dispatch/recovery | Lost response cannot create blind duplicate payable operations |
| `backend/internal/payment/httpapi/` and `routes.go` | Authenticated versioned evidence receipt for Q10-A; raw provider intake stays in SDK host | Receipt plus benefit/held obligation before delivery acknowledgement |
| `backend/internal/payment/fulfillment.go` and `order_lifecycle.go` | Exact confirmation and recoverable staged native finalization | One paid-cycle benefit under duplicates and crashes |
| `backend/ent/schema/payment_order.go`, `user_subscription.go` and owning native persistence | Only necessary SDK references, consumer receipts, cycle/period fields and unique identities; reviewed forward migrations | Fresh/upgrade DB, concurrency and retained old records; no copy of SDK provider storage |
| `backend/internal/billing/plan_validation.go`, `subscription.go`, `subscription_allocation.go` | Scoped externally paid interval semantics | 28/29/30/31-day behavior without changing legacy plans |
| `backend/internal/billing/subscription_service.go` and `backend/internal/billing/postgres/subscription_transactions.go` | Stable recurring binding, controlled successor and guarded generic edits | No early activation or broad unrelated key mutation |
| `backend/internal/billing/postgres/settlement.go` | Original-period completion/task release and selected coverage policy | Atomic native results, late work and concurrent excess |
| `backend/internal/gateway/admission/funding.go` and accepted command assembly | Trusted admission identity and applicable policy | No client-selected payer or hidden wallet fallback |
| Existing app composition, configuration, workers and shutdown | Register only needed adapter/recovery lifecycle | Default inactive financial profile, bounded workers and clean shutdown |
| Existing native payment/subscription portal and provider configuration | Price/checkout/renewal/cancel/recovery presentation | Truthful states and trusted payment management links |
| Existing usage/status API | Exact paid interval and named windows with unit, finite limit/used/remaining or unlimited, authoritative availability/reason and observation time | Shared Desktop card/ring; no key-cap/monthly-denominator confusion or duplicated financial decision |

### Host location and fork admission

GetTok owns the proposed host. Use integrations/payments-host/ as the concrete
candidate and an opt-in fork-owned deployment overlay/asset under existing
deploy/. These paths are proposed additions, not already present infrastructure.
N0 checks the actual repository policy, exact Node/toolchain/package inputs,
build/CI, startup/shutdown and operational ownership. Keep the existing Go/Vue
stack and frontend lockfile independent of this small host. The gettok/ directory
remains maintenance, documentation, inventory and scripts.

Follow the pinned [upstream policy](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/gettok/UPSTREAM.md),
[extension inventory](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/gettok/EXTENSIONS.md)
and [thin-fork boundary](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/gettok/THIN_FORK_PLAN.md).
List exact added committed paths in gettok/fork-boundary.json in the same
implementation PR and run python3 gettok/check_fork.py --previous against the
recorded product-main SHA. A directory name is not a blanket exemption from
that inventory. The existing single Go backend/frontend deployment remains the
baseline; the payment host needs its explicitly qualified opt-in profile.

Implementation sequence within N2/N3:

1. Freeze the one-plan test profile and Q10 payment owner on the implementation
   heads. Verify the SDK public evidence covers its money/tax/period requirements;
   close or estimate a concrete contract gap before claiming the profile fits.
2. Compose the bounded host and native consumer. Reuse SDK operation/inbox
   persistence; add native receipts/cycle identities and transactions, verifying
   constraints before wiring external mutation.
3. Add checkout/status/management routes and SDK evidence delivery, then qualify
   one purchase through native fulfillment and deliberate commit/ACK failures.
4. Add exact paid-period grants and original-period attribution; qualify one
   vertical inference/task path before expanding all supported paths.
5. Add recurring event reconciliation and controlled server-owned key succession.
6. Implement the selected funding/overage and adverse-event policies with their
   focused concurrency/recovery cases.
7. Complete the existing portal/status surface and join the Desktop journey.
8. Run the real provider/database acceptance and operational drills on exact
   candidate artifacts. Record unsupported combinations instead of accepting
   them through permissive fallbacks.

No generic subscription framework or source-wide refactor is a prerequisite.
If a named native seam cannot support the required invariant within the estimate,
record the exact coupling, smallest correction and revised row before claiming
the original budget still fits.

### 10.1 Deferred owner-side Paddle configuration

Owner direction on 2026-12-06: record the external setup precisely, but do not
wait for it before completing independent implementation and local checks.
The owner or an authorized operator supplies real account/catalog/secret
references later. This documentation task performs none of these account actions.

| Setup item | Concrete action and retained input | Needed for | Work that continues without it |
| --- | --- | --- | --- |
| Separate sandbox account | Create/access sandbox; record account/environment identity and secret references, never keys in the plan | Real Paddle sandbox requests | Native auth/UI, typed client, SDK fixture transport, PostgreSQL consumer and recovery scenarios |
| Sandbox catalog | Create the chosen product and monthly recurring price, quantity one/no trial; map exact product/price/offer revision and declared currency/tax policy | Real checkout and renewal evidence | Catalog adapter, validation and immutable offer fixtures |
| Checkout page and default payment link | Prepare the existing GetTok checkout page, initialize Paddle.js with a client-side token where required, set the environment's default payment link | Paddle transaction checkout URL and payment-method update flow | Page/redirect/return-state implementation with controlled fixtures |
| API credentials and notifications | Store API/webhook secret references; register the SDK host's reachable HTTPS webhook destination and exact supported transaction/subscription/adjustment event set | Signature/delivery and real lifecycle qualification | Real durable inbox and consumer tests with synthetic signed fixtures |
| Recurring and customer management policy | Record applicable collection retries, failed-payment treatment, cancellation and authorized management scope | Acceptance of the selected renewal/management behavior | Typed status handling, held-work handling and policy fixtures |
| Live account, verification and approved domain | Complete Paddle's live account verification/domain requirements; record actual approval rather than infer it from sandbox | Real customer checkout | All source work and sandbox qualification |
| Independent live configuration | Recreate live catalog, credentials, notification destination, checkout link and mappings; sandbox IDs/settings are not live configuration | Limited paid activation | Prepared inactive deployment, migration and rollback artifacts |
| Final live evidence | After explicit launch authorization, qualify the selected live scope and record results | Claiming that paid production onboarding works | All independently authorized engineering and review |

Sandbox/live accounts have separate data and credentials. The default payment
link must target the actual compatible checkout page; a browser success return
still cannot grant allowance. Live domain/account approval does not block local
development or sandbox work. Sandbox setup remains necessary to claim real
Paddle sandbox behavior, and live setup remains necessary to accept real payments.

Qualify the chosen browser checkout artifact separately from the server SDK.
The inspected [SDK browser-admission record](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/docs/qualification.md#browser-wrapper-admission)
records strict declaration incompatibility for its pinned Paddle.js wrapper
candidate; the server SDK does not qualify that browser wrapper. Select a
compatible supported artifact and test the actual checkout page/loader without
weakening strict declarations. This bounds the checkout UI work, not unrelated
native-client, consumer or database implementation.

If setup is deferred, keep checkout activation independently disabled and show
a truthful unavailable/pending configuration state. Continue sign-in, existing
native subscriptions, mixed-team usage, model selection, source import and all
disposable contract/database tests. Keep source readiness, fixture qualification,
real-provider qualification and production activation as separate results.
Never substitute mock success for the last two or classify the whole coding
task as blocked because external configuration is not yet supplied.

Official references inspected on 2026-12-06:
[sandbox separation](https://developer.paddle.com/sdks/sandbox/),
[default payment link](https://developer.paddle.com/build/transactions/default-payment-link/)
and [go-live checklist](https://developer.paddle.com/build/go-live-checklist/).
At configuration time, verify the current dashboard/API instructions and retain
the exact selected values in the launch manifest, not in copied secret-bearing
screenshots or documentation.

## 11. Qualification, estimates and provider references

The [validation matrix](gettok-native-subscription-validation-and-operations.md)
contains the payment, quota and recovery counterexamples. Required joined cases
include a completed real sandbox purchase, observed recurring lifecycle,
duplicate and reordered events, unknown external outcomes, a local crash after
external success, concurrent finalization, old-period completion, day-31 task
release, offline Desktop renewal and backup recovery.

The provider simulator is useful for deterministic event sequences. It does not
alone prove an actual collection, correlation, signature configuration, charged
period or native financial result. Qualify the real supported sandbox behavior;
if a renewal cannot be exercised with the chosen sandbox mechanism, record that
precise missing evidence and do not label it passed.

Official Paddle references inspected on 2026-12-05:

- [Completed transaction event](https://developer.paddle.com/webhooks/transactions/transaction-completed/)
  identifies completed transaction data and the charged billing period.
- [Subscription renewal sequence](https://developer.paddle.com/webhooks/simulator/subscription-renewed/)
  distinguishes subscription updates and created/billed transactions from later
  payment completion. It is simulator guidance, not our executed evidence.
- [Subscription lookup](https://developer.paddle.com/api-reference/subscriptions/get-subscription/)
  describes external subscription state for reconciliation.
- [Changing billing dates](https://developer.paddle.com/build/subscriptions/change-billing-dates/)
  makes billing anchors and adjustment behavior relevant; arbitrary date changes
  and proration are outside the proposed first profile.

These mutable official pages explain the integration contract. The implementation
qualification additionally pins its SDK/API behavior and actual connection.
Missing provider idempotency or correlation must not be invented from a local
operation ID.

The [central estimate](gettok-native-subscription-decisions-and-estimates.md#4-core-budget-and-selected-policy-increment)
owns the alternative E3 budgets, including the SDK host/Go consumer comparison
in Q10, and E4 **900–1,800 P / 500–900 T**. The calendar bridge **300–700 P** is
inside E4. Selected Q4-A adds **400–900 P / 350–800 T**. These estimates assume
native harness/accounting reuse and a qualified bounded payment profile; they
are not maximum line counts or proof of present correctness. Full strict
pre-reservation remains a separate alternative.
