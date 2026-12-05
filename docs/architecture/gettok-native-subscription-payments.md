---
id: architecture.gettok-native-subscription-payments
type: architecture
status: proposed
owner: architecture/integration
summary: Native Paddle operations, paid periods, quota policy and recovery for the bounded GetTok subscription launch.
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
owns the unaccepted policy choices and non-overlapping budget.
[Validation and operations](gettok-native-subscription-validation-and-operations.md)
owns the joined acceptance matrix and release evidence. This document defines
financial behavior to implement; it reports no executed Paddle sandbox or
qualified billing E2E.

| Owner | Responsibility |
| --- | --- |
| GetTok native payment layer | Purchase intent, exact provider correlation, event custody and recoverable fulfillment |
| GetTok native billing | Grant, allowance, original-period usage and customer financial coverage |
| Paddle | Collection, external subscription/transaction and adjustment evidence |
| GetTok portal | Customer terms, checkout, renewal/cancel state and supported management actions |
| Desktop | Authorized status and gateway consumption using the same native payer |

One designated native adapter owns the selected Paddle connection and external
objects. Flexprice and Payments SDK do not also mutate them. No new payment
service, second ledger, spendable Flexprice balance or replacement billing
frontend is introduced. Provider DTOs stay in the outer adapter; native public
and domain contracts retain their own financial types.

## 2. Verified reuse and gaps

Source baseline: GetTok
[`3cf5b613627c5e5ee793dd2871d2bd559d656252`](https://github.com/get-tok/get-tok/commit/3cf5b613627c5e5ee793dd2871d2bd559d656252).
Inspect the actual implementation head again before editing. Source observations
do not qualify the proposed new adapter.

| Existing mechanism | Reuse | Required delta or qualification |
| --- | --- | --- |
| Native orders and checkout | Product/user ownership, local purchase lifecycle and existing portal | A native Paddle provider and immutable recurring price binding are absent from the inspected factory |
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

## 3. First supported commercial profile

The recommended first qualification uses one fixed recurring plan, quantity one,
one verified two-decimal checkout currency and one explicit tax representation.
The native allowance unit and conversion/rating policy are separate from the
checkout currency. Require an exact declared mapping; no implicit FX pool or
conversion from paid currency to a guessed number of model tokens.

Recommended initial terms, awaiting the applicable owner decisions:

- One allowance for each successfully paid provider-backed monthly interval.
- No rollover of unused allowance into another period.
- No plan proration, add-ons, trials, automatic partial refunds or arbitrary
  next-period plan changes in the first profile.
- Cancellation at the paid period end, with no new unpaid allowance after a
  failed or unknown renewal.
- No automatic customer wallet debt if the separately estimated Q4-A policy is
  selected; bounded operator coverage of admitted excess remains explicit.

Existing native fixed-duration plans and wallets keep their current behavior
outside this new profile. This is not a global rewrite of the meaning of
monthly subscriptions. Native daily/weekly sublimits may still constrain a plan;
the selected offer must say whether they apply, and status must display them.

Before checkout, snapshot the server-selected payer, native offer revision,
allowance units/limits, recurring price/product references, currency/tax policy,
quantity, funding policy and cancellation/refund terms. A later catalog edit
must not change what an existing payment purchased.

## 4. Minimum durable model and database boundaries

Reuse native orders, subscriptions, account IDs, configuration and workers.
The following records are required meanings, not a mandate for one new table per
row or a universal billing schema. Final storage belongs to the existing GetTok
owners and native migration conventions.

| Durable fact | Minimum identity and contents | Required invariant |
| --- | --- | --- |
| Provider connection | Provider, merchant/account scope, environment and secret reference | Sandbox/live and different connections never share correlation namespace |
| Purchase intent | Native order/payer, immutable offer/price, amount/currency/tax profile and operation fingerprint | A conflicting repeat cannot change the original purchase |
| External operation | Stable local operation ID, kind, original request, dispatch state and provider references | Persist before mutation; unknown outcome cannot authorize a fresh mutation |
| Provider subscription binding | Native payer/offer and external customer/subscription under the connection | Email, a browser field or the latest matching subscription cannot select the payer |
| Verified event inbox | Connection, provider event ID, verified contents/fingerprint, custody time and processing progress | Durable custody precedes acknowledgement; duplicate identity has one processing history |
| Paid cycle | Subscription binding, exact start/end, price/quantity evidence and paid transaction references | One admitted grant for the same qualified cycle; conflicting cycle evidence is held |
| Native grant link | Paid cycle, native order and native grant ID | Grant creation and fulfillment completion are serialized/idempotent across workers |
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
3. Dispatch the qualified Paddle checkout/transaction creation once through the
   designated native adapter; persist provider references and the observed result.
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

## 8. In-flight excess and the conditional no-debt policy

Ordinary native inference performs an admission check and later settles actual
usage. Several admitted requests can exceed the allowance that was visible at
admission. Native subscription mode can allocate the covered portion and put the
remainder onto the wallet, including a negative balance. Existing task reservation
is not proof of a strict reservation for every inference protocol.

The owner must choose Q4 before advertising a maximum customer bill. Q4-A is the
recommended additional profile, not an existing native guarantee:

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

The first recommendation is an explicitly approved refund path with durable
reconciliation. It does not promise arbitrary automated partial/prorated refunds.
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
| `backend/internal/payment/provider/factory.go` and provider implementations | Native Paddle adapter with qualified SDK/API, connection and explicit supported operations | Create/query/verify/refund semantics and unknown outcomes |
| `backend/internal/payment/types.go` | Reuse native ports; add only missing recurring/evidence meanings | No provider SDK types escape the adapter |
| `backend/internal/payment/checkout.go` | Persist immutable intent and safe dispatch/recovery | Lost response cannot create blind duplicate payable operations |
| `backend/internal/payment/httpapi/webhook.go` and `routes.go` | Dedicated verified intake and native route registration | Durable event custody before acknowledgement |
| `backend/internal/payment/fulfillment.go` and `order_lifecycle.go` | Exact confirmation and recoverable staged native finalization | One paid-cycle benefit under duplicates and crashes |
| `backend/ent/schema/payment_order.go`, `user_subscription.go` and owning native persistence | Only necessary operation/event/period fields and unique identities; reviewed forward migrations | Fresh/upgrade DB, concurrency and retained old records |
| `backend/internal/billing/plan_validation.go`, `subscription.go`, `subscription_allocation.go` | Scoped externally paid interval semantics | 28/29/30/31-day behavior without changing legacy plans |
| `backend/internal/billing/subscription_service.go` and `backend/internal/billing/postgres/subscription_transactions.go` | Stable recurring binding, controlled successor and guarded generic edits | No early activation or broad unrelated key mutation |
| `backend/internal/billing/postgres/settlement.go` | Original-period completion/task release and selected coverage policy | Atomic native results, late work and concurrent excess |
| `backend/internal/gateway/admission/funding.go` and accepted command assembly | Trusted admission identity and applicable policy | No client-selected payer or hidden wallet fallback |
| Existing app composition, configuration, workers and shutdown | Register only needed adapter/recovery lifecycle | Default inactive financial profile, bounded workers and clean shutdown |
| Existing native payment/subscription portal and provider configuration | Price/checkout/renewal/cancel/recovery presentation | Truthful states and trusted payment management links |
| Existing usage/status API | Exact interval, availability and typed remaining quota | Desktop contract without duplicating financial decisions |

Implementation sequence within N2/N3:

1. Freeze the one-plan test profile and confirm existing native seams on the
   implementation head. Inventory SDK, configuration and schema requirements.
2. Add minimal persisted operation/event/cycle identities and native transactions;
   verify unique constraints before wiring external mutation.
3. Add checkout and verified inbox, then qualify one purchase through native
   fulfillment and deliberate commit/response failures.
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

The [central estimate](gettok-native-subscription-decisions-and-estimates.md#4-core-budget-and-conditional-policy-increment)
owns E3 **1,100–2,000 P / 500–950 T** and E4 **900–1,800 P / 500–900 T**.
The calendar bridge **300–700 P** is inside E4. Conditional Q4-A adds
**400–900 P / 350–800 T** if selected. These estimates assume native harness and
accounting reuse; they are not maximum allowed line counts or proof of present
correctness. Full strict pre-reservation remains a separate alternative.
