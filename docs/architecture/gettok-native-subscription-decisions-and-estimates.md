---
id: architecture.gettok-native-subscription-decisions-and-estimates
type: architecture
status: proposed
owner: architecture/integration
summary: Scoped estimates, ranked alternatives, unresolved owner choices and review evidence for the native GetTok launch.
---

# GetTok Native Subscription Decisions and Estimates

## 1. Scope and decision status

This record explains the decisions and engineering estimates for the
[bounded native launch](gettok-native-subscription-launch-plan.md).
It is a proposed implementation plan. This documentation change writes
**zero production LOC and zero runtime test LOC** and delivers no new login,
payment, subscription, provider, deployment or customer capability.

The owner selected a smaller product launch after reviewing the broad Commerce
roadmap. That selection is distinct from accepting every recommendation below.
A merged plan does not qualify the described behavior or authorize real charges.

| Decision | Status in this assignment | Consequence |
| --- | --- | --- |
| Native GetTok subscriptions fund Agent Teams Desktop usage | Owner-selected scope | GetTok remains the only owner of native subscription and settlement |
| Native GetTok login with entirely invisible runtime keys | Owner-selected outcome, clarified 2026-12-05 | No key field/copying/URL setup or per-agent credential assignment; protocol remains Q1 |
| Existing GetTok portal handles purchase and subscription management | Owner-selected scope | Adapt the existing portal where the selected Paddle lifecycle needs it |
| Paddle monthly recurring collection for native GetTok | Owner-selected outcome | Qualify payment operations and paid-period application; no Flexprice relay; implementation route is Q10 |
| Existing Desktop gateway-provider integration is reused | Owner-selected reuse direction | Extend its supported paths; do not build another provider runtime |
| Different teammate connections in one team | Requested in the 2026-12-06 follow-up | GetTok first in the existing provider/model picker; preserve other routes and qualify managed/project-copy bindings |
| DeepInfra initially behind GetTok | Owner-specified initial upstream | Display the GetTok catalog and qualify each initial model/protocol path; do not promise all vendor models |
| Existing GetTok reports and Desktop Usage | Requested reuse and GetTok separation | Retain captured source classification and filter All/GetTok/Other before existing projections; exact task/project cost remains outside daily-aggregate guarantees |
| Shared subscription status, existing picker and automatic statistics | Owner-selected layout on 2026-12-06 | One card on Dashboard/Settings, compact header ring, GetTok first in existing picker; no separate Connection field or bulk action; reuse existing refresh/ledger |
| Maximum applicable Universal SDK reuse | Owner-selected engineering direction on 2026-12-06 | Apply Service to both TS/Go API boundaries and retain Payments embedded ownership; Q12 records the adoption sequence and bounded shared-improvement condition |
| Paddle account configuration can be deferred | Owner-selected sequencing on 2026-12-06 | Finish independent source/local work; external setup gates only its dependent real-provider and paid-activation claims |
| Partners and broader Commerce expansion | Future work | Preserve useful references; implement no partner framework in this slice |
| No separate Agent Teams commercial backend, ledger or frontend rewrite | Current scope boundary | Compose existing GetTok/Desktop; proposed SDK reuse explicitly adds a small private payment runtime, assessed in Q10 |
| Subscription-only usage creates no automatic extra customer charge | Owner-selected Q4-A on 2026-12-05 | No uncovered-excess card charge or wallet debit, including a positive wallet; include the Q4-A increment |
| Reuse the implemented Payments SDK through a private TypeScript host | Engineering recommendation Q10-A, not owner acceptance of deployment | Compare counted host/Go consumer work with the alternative native Go implementation |
| First plan, currency, tax representation and product limits | Open profile values | Q7 records a bounded default, not approved merchant configuration |
| Refund, failed-payment, exposure and rollout rules | Remaining policy/profile values are open | Q4 customer protection is selected; its numerical exposure bound and Q5–Q8 inputs still need qualification |

The scope covers inference that actually travels through GetTok with the selected
credential. A request sent directly to another provider does not consume GetTok
allowance merely because Desktop displays that subscription. This plan does not
migrate the financial owner of unrelated native accounts or change their policy.

The plan materializes no Platform package, common membership store, Management
frontend, shared wallet or generic entitlement service. Common Identity and
Management capabilities remain with their owners. An architecture direction is
not an implemented SDK that can be counted as free integration work.

This last limitation concerns unimplemented shared administration, not our
Payments SDK. The follow-up verified that SDK's real implementation at
[`83d8a68fb6b65d4f745368021a374b38e9c311e0`](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/README.md).
It supplies provider operations and payment evidence, while host deployment and
native commercial integration remain work. Q10 corrects the earlier assumption
that all Paddle machinery should be newly implemented in Go.

## 2. Source evidence and limits

The source review uses GetTok
[3cf5b613627c5e5ee793dd2871d2bd559d656252](https://github.com/get-tok/get-tok/commit/3cf5b613627c5e5ee793dd2871d2bd559d656252)
and Desktop
[ece8522d7768e25fcc68de63dbb96ccba68c28f6](https://github.com/777genius/agent-teams-ai/commit/ece8522d7768e25fcc68de63dbb96ccba68c28f6).
These are source observations, not a claim that the proposed launch is deployed
or that a real Paddle recurring cycle has passed.

| Observed source | What it supports | What it does not establish |
| --- | --- | --- |
| [GetTok API-key funding model](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/apikey/api_key.go) | A key selects subscription funding and a preferred native subscription | Automatic Desktop login, key issuance or later-period key handoff |
| [GetTok funding selection](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/gateway/admission/funding.go) | GetTok checks payer, selected subscription and group coverage | Reservation for the maximum cost of every in-flight inference |
| [API-key usage response](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/usage/httpapi/public_handler.go) | Plan, billing source, availability, remaining allowance and period data already exist | Top-level display validity is authorization or missing statistics always mean zero |
| [Native payment and entitlement rules](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/docs/domains/payments_and_entitlements.md) | Existing orders, grants and native overage behavior provide reuse seams | An ordinary subscription-funded request cannot create wallet debt |
| [Native subscription timing](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription.go) | Existing monthly windows are fixed thirty-day durations | A calendar-month Paddle period is the same interval |
| [Native settlement](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/postgres/settlement.go) | Allocation, wallet spillover, task reservations and durable writes have existing owners | Late completion, day-31 release and no-debt policy already match Paddle periods |
| [Desktop gateway feature](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/README.md) and [teammate plan](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/docs/plans/gateway-provider-per-teammate-plan.md) | Profiles, key handling, model probes, teammate usage import and Claude/Codex/OpenCode mappings exist | The excluded lead or Web path is covered by that teammate implementation |

GetTok can omit model statistics for both an empty result and a failed optional
lookup. Desktop must distinguish those outcomes, and its UTC range and finality
rules must agree with the producer. Reuse removes duplication; it does not remove
qualification of that contract.

Current GetTok subscription mode rejects subsequent requests when the selected
allowance is exhausted. It can still settle an already admitted ordinary request
partly against that allowance and debit the excess to the payer wallet, which can
become negative.
Task pre-reservation has a narrower, different guarantee. Q4 addresses this
product-policy gap explicitly.

## 3. How to read the estimates

P is additional handwritten production/integration LOC, including maintained SQL
and necessary native UI changes. T is additional tests and reusable fixtures.
Count new or substantially changed logic once, not every line of a touched file.
Generated Wire/Ent/API code, upstream code, documentation, unchanged tests, assets,
snapshots and unrelated foundation work are excluded.

Days are effort ranges for one experienced engineer with named prerequisites and
focused review. They exclude credentials, provider approvals, external review,
CI queues and other waiting. Parallel work changes elapsed time, not total effort.
These ranges do not predict an AI delivery time.

| Score | Meaning |
| --- | --- |
| C /10 | Implementation and maintenance complexity; higher means more difficult |
| N /10 | Expected reliability for the declared scope after its acceptance gates |
| U /10 | Confidence that the option fits this selected product scope |
| E /10 | Confidence in the LOC/effort estimate |

Scores are judgments, not probabilities, SLAs, measurements or today's production
reliability. A narrower promise is not universally safer because its N is higher.
Scope and the falsifying scenario must be read together.

Option-table estimates cover the named decision only. A marked subset is already
represented in the core; alternatives are never summed. An option outside the
baseline replaces its affected component estimate. It is not added wholesale
to overlapping core work.

Decision-level subsets can share handlers, fixtures and scenarios. They explain
the cost of a choice and are not independent work packages to sum. E1–E4 are the
non-overlapping accounting rows for the complete core scope.

## 4. Core budget and selected policy increment

| Component and owned result | P LOC | T LOC | Engineer-days | C / N / U / E |
| --- | ---: | ---: | ---: | --- |
| E1. Desktop native picker, automatic keys, shared card/header, existing launch/Usage integration, GetTok history filter and portal navigation | 1,000–1,930 | 450–850 | 6–12 | 5 / 8 / 9 / 5 |
| E2. GetTok native application authorization, managed-key setup, authorized account/status reads and recovery | 800–1,500 | 400–750 | 5–9 | 7 / 9 / 8 / 5 |
| E3-A. Recommended SDK host, Go client/atomic evidence consumer and existing portal/payment wiring | 1,250–2,300 | 700–1,300 | 9–15 | 6 / 8 / 9 / 4 |
| E4. Paid monthly cycle, native grant application, exact period attribution, renewal key behavior and late completion | 900–1,800 | 500–900 | 6–11 | 8 / 9 / 9 / 4 |
| Core with recommended SDK reuse | **3,950–7,530** | **2,050–3,800** | **26–47** | Overall estimate confidence 4/10 until the host/consumer slice is qualified |
| Selected Q4-A: prevent automatic customer overage charges, retain operator-funded excess and enforce its declared exposure policy | 400–900 | 350–800 | 4–8 | 7 / 8 / 9 / 4 |
| Recommended SDK route plus selected Q4-A | **4,350–8,430** | **2,400–4,600** | **30–55** | Proposed implementation route with accepted customer protection; not a fixed quote |

The original native-Go E3 was **1,100–2,000 P / 500–950 T / 7–12 days**.
Before the new Usage-provider requirement, that route's core was
**3,600–6,800 P / 1,750–3,250 T / 23–41 days**, or
**4,000–7,700 P / 2,100–4,050 T / 27–49 days** with selected Q4-A.
With the same revised E1 scope, the Go alternative would now be
**4,200–8,130 P / 2,200–4,250 T / 28–52 days**, including Q4-A.
Q10-A **replaces** E3; it is not added to the original Go provider. Existing SDK source
and tests are not counted as new code. The additional process, consumer and
transport qualification mean SDK reuse is not a proven net LOC reduction.

The conversational 3,600–6,800 P range did not establish a strict all-in-flight
spending cap or no-customer-debt policy. The source review found a real difference
between those promises and native settlement. The increment is now included
because the owner explicitly selected Q4-A. It does not purchase strict global
pre-reservation. Invisible keys and the existing portal explanation were already
E1/E2 scope and add no new budget row.

E4 already owns paid-period identity, the trustworthy period attached to admitted
work, late completion, period-aware task release and controlled successor keys.
The 300–700 P calendar bridge is a **subset of E4**, not another row. Q4-A adds
excess-usage financial disposition and operator exposure controls to operations
whose original periods have already been established.

No next paid period may activate early through native exhaustion, self-revocation,
administrative extension or generic queued-grant advancement. Reviewing those
paths belongs to E4. If their coupling exceeds the planned bridge, revise E4 with
evidence; do not hide a wider native rewrite inside 300–700 LOC.

E1 is approximately 1,000–1,930 production TypeScript/TSX LOC. Native portal additions
may contribute roughly 100–250 TypeScript LOC across E3/E4, inside those mixed
Go/SQL/Vue budgets. E3-A also contains 350–650 production TypeScript LOC for the
host, already inside its row. E2 is primarily Go; any small native consent-page
adaptation stays in its row. Language subsets are never added to the total.

The range assumes that the intended lead can use an existing supported connection
mechanism. The teammate implementation does not prove that assumption. A missing
lead/provider adapter is a named re-estimation trigger, not a silently excluded
part of the requested journey or permission to rewrite the runtime.

The 2026-12-06 source review confirmed the existing provider/model picker and
hidden generic gateway selector. Native managed selection still needs a narrow
presentation-to-runtime binding, same-runtime funding transitions, explicit lead
qualification and logical-team/project-copy resolution. These are E1 work, not
free behavior established by an existing picker. A wider required owner change
revises E1 instead of silently introducing a team-management rewrite. E1 estimate
confidence remains 5/10.

The latest owner-selected layout replaces the earlier Connection-field/bulk-action
proposal with one Dashboard/Settings card, a compact header ring and GetTok first
in the existing picker. Approximately 90–190 P for ring/status presentation is
inside Q11's 250–500 P UI subset; it is not a second increment and adds no new
fetch/store/timer. Authoritative named-window status remains in E2.

Separating GetTok in Usage is genuinely additional scope beyond the former
unfiltered reuse. The revised E1 adds **200–430 P / 100–200 T / 1–3 days**:

| Bounded GetTok-separation work | P LOC | Scope |
| --- | ---: | --- |
| Capture source/launch classification and retain it through JSON persistence | 70–140 | Existing source and ledger owners; no identity registry |
| Request/normalization and consistent run/event projection | 80–180 | Existing summary/graphs and synthetic gateway aggregates; unchanged budget scope |
| Existing toolbar/view model and truthful labels | 50–110 | All/GetTok/Other, including unclassified history |
| Total new requirement, already in revised E1 | **200–430** | Production TypeScript/TSX; estimate confidence 5/10 |

The focused T allowance covers persistence/restart, mixed-source partition,
same-model/different-funding history and unchanged budget/status scope using
existing harnesses. It is not a unit-test requirement for every UI element.
The previous SDK-route total **4,150–8,000 P / 2,300–4,400 T / 29–52 days**
is historical before this addition; the current owning table above includes it.

The subsequent UX/source review identified approximately **80–200 production
TypeScript LOC** for the automatic-refresh wiring: initial binding notification,
existing main tick/foreground/completion applicability, a coalesced trailing
pass and source-aware initial/stale/partial presentation. Estimate confidence
for that narrow wiring is 6/10. It is a named subset of E1's already requested
automatic source/status integration, not a new analytics feature or an amount
to add to the total.

Source registration itself already exists in bindMember. Do not estimate or
implement a second registry. Authorized old-key history and bounded repair
still need their E1/E2 compatibility check; existing endpoint presence does not
prove the native-client scope or retention contract. If that check requires
wider work than the current ranges, revise the owning row with the demonstrated
gap. Q11's UI work and Q12's SDK work are overlapping explanatory subsets;
their option-table totals must not be added to E1–E4.

Daily/model/team/member usage import already has native mechanisms, and the
Foundation Service client/contract work belongs to E3-A. Neither gets a second
standalone LOC allowance simply because it is now described more clearly.
The native GetTok Service-client adoption replaces the planned E1 wire facade
and its E2 owner-contract work; it does not count another client implementation.
Exact task/project gateway cost, a new analytics system, arbitrary upstream
protocol translation and a general multi-language SDK remain excluded. The
overall range assumes that the selected DeepInfra routes fit existing GetTok
protocol mechanisms; a demonstrated adapter/conversion gap is a re-estimation
trigger before adding that unsupported route.

T assumes reuse of PostgreSQL, native payment and Desktop scenario harnesses.
It is a behavior-coverage budget, not a target test count. Earlier estimates for
a manual-key status card or an isolated provider adapter do not include this
combined authorization, recurring-payment and native-accounting scope.

## 5. Open decision register

These choices affect product or trust boundaries. They can be documented while
independent work is prepared. Their dependent paid behavior must not be enabled
with an invented answer. Q4-A is now selected; its alternatives remain visible
for comparison, while numerical exposure values remain open. Q10 records the
new evidence-based engineering recommendation, not a user-approved deployment.

### Q1. Browser-native application authorization

**Fixed outcome:** the customer authenticates in the native GetTok browser UI,
approves the Desktop connection and obtains usable gateway credentials without
copying API keys. A browser session or an existing MCP-management token is not
automatically the required Desktop application authority.

**Conditional recommendation:** Q1-A after checking reusable native authorization
primitives. The grant covers only the required connection and owned-key actions.
Do not introduce another identity store or expose a merchant credential.

| Ranked option | Boundary and tradeoff | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Browser authorization with a bound one-use code, PKCE and loopback return | Reuse native login; bind application, initiating attempt and permitted callback | 800–1,500 / 400–750; 0–100 TS inside E2 | 5–9 | 7 / 9 / 9 / 5 | A different Desktop attempt redeems the code or receives another account's grant |
| B. Browser authorization with a registered OS callback and the same code-exchange protection | Avoid loopback availability dependence; qualify OS callback ownership and platform behavior | 850–1,600 / 450–800; 50–150 TS | 6–10 | 7 / 9 / 8 / 5 | Another callback handler obtains usable authority from an intercepted return |
| C. Native device approval with bounded polling | Browser approves the device; more pending-state, expiry and cancellation behavior | 1,200–2,100 / 600–1,000; 100–250 TS | 7–12 | 8 / 9 / 6 / 4 | Expired or cancelled approval still issues a credential |

A matches E2's baseline. B/C replace E2 and may change E1's callback surface;
their complete numbers are not added to E2. Reuse generic mechanisms only where
their existing authority is appropriate. Do not give inference clients broad
management access to avoid implementing the required narrow grant.

Name supported browser login/challenge modes and callback environments.
Incomplete registration, consent cancellation, refresh failure, logout and
account switch must leave truthful state and revoke only the owned connection.
The detailed contract belongs to
[Desktop integration](gettok-native-subscription-desktop-integration.md).

### Q2. Managed gateway-key lifecycle

**Fixed outcome:** use existing GetTok key ownership, funding and group rules.
Automatic setup cannot assign a foreign subscription or silently choose wallet
fallback. Runtime credentials must belong to the account shown in Desktop.

**Conditional recommendation:** Q2-A, preserving the current per-teammate
attribution boundary and separately qualifying the lead. A login connection is
not a reason to collapse all existing agent keys into one untraceable shared key.

| Ranked option | Owned scope and tradeoff | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Managed keys at the existing teammate/runtime scope | Preserve attribution and lifecycle; recover the same owned key after a lost creation response | 200–400 / 150–300; 80–150 TS, subset of E1/E2 | 2–4 | 5 / 9 / 9 / 6 | Reconnection duplicates spend authority or one member's removal revokes another |
| B. One managed key per project connection | Fewer keys; requires proven project-level attribution instead of implicit teammate attribution | 400–750 / 300–550; 150–300 TS | 3–6 | 6 / 8 / 6 / 5 | Concurrent teammates become indistinguishable to the required usage import |
| C. Short-lived key per execution scope | Narrow lifetime; more issuance, revocation and interrupted-run recovery | 650–1,100 / 450–800; 200–350 TS | 5–8 | 8 / 9 / 5 / 4 | Restart loses authority for accepted work or leaves unbounded orphan credentials |

A is a subset of E1/E2. B/C replace the affected lifecycle work.
Record key limits, revocation, ownership and late cleanup before freezing the
contract. A network retry is not permission to mint another independent key.
Keys remain native resources, not new financial accounts.

Compatible native keys can consume one selected GetTok subscription without
foreign-product coverage. This remains limited to GetTok gateway usage and
native payer/group semantics. It does not create an external shared spending API.

### Q3. Representation of an exactly paid month

**Fixed outcome:** the benefit follows the qualified Paddle billing period.
Native thirty-day windows are not calendar-month equivalence.

**Conditional recommendation:** Q3-A with narrowly scoped period semantics for
the recurring profile. Preserve unrelated native grants and immutable provider
cycle/originating-grant references for completion and replay.

| Ranked option | Owned scope and tradeoff | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. One native grant per verified paid cycle, with exact bounds and controlled key succession | Reuse native grant storage; qualify selection, delayed completion and queued-grant guards | 300–700 / 250–500; 0–50 TS, subset of E4 | 3–5 | 7 / 9 / 9 / 4 | Day-31 release, revoke or replay debits or activates the wrong period |
| B. Long-lived subscription with owned paid-period history | Stable subscription identity; more historical-counter and active-period behavior | 700–1,300 / 500–900; 0–75 TS | 5–9 | 8 / 9 / 7 / 4 | Updating the active cycle changes the basis of an earlier accepted operation |
| C. Explicit rolling thirty-day commercial periods | Reuses more timing; valid only if provider collection supports the same interval and the owner selects that different product promise | 150–350 / 180–350; 0–50 TS | 2–3 | 5 / 8 / 4 / 5 | Collection dates diverge from access or the UI still promises a calendar month |

C is not a silent shortcut for monthly billing. Unknown provider support makes it
unavailable, not an assumed cheaper fallback. A/B use verified provider bounds;
a timer cannot create an unpaid cycle.

E4 covers keys pinned to an old grant, late completion after expiry and task
release on the thirty-first day. Failed renewal preserves the original paid
period rather than moving mutable counters to a guessed new month. These findings
keep E4 estimate confidence at 4/10 until a joined native scenario runs.

### Q4. Customer overage and operator exposure

**Owner-selected on 2026-12-05: Q4-A.** No automatic extra card charge or wallet
debit for uncovered usage in the new subscription-only profile. This includes a
positive customer wallet. The regular agreed monthly renewal remains enabled;
a separate deliberate purchase is a separate customer action.

The operator must still accept and demonstrate a numerical exposure ceiling and
the eligible request classes. User acceptance of customer protection does not
accept unbounded operator loss or establish an existing server-side bound.

| Ranked option | Financial promise | Incremental P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Selected: no automatic customer overage charge; bounded operator-funded excess | Reject new work at exhaustion, retain actual usage and coverage outcome, bound accepted exposure | 400–900 / 350–800; 50–150 TS | 4–8 | 7 / 8 / 9 / 4 | Concurrent completions create hidden wallet debt or exceed the demonstrated exposure ceiling |
| B. Native spillover with explicit customer acceptance | Existing excess can debit the wallet below zero; consent and presentation must state that policy | 100–300 / 150–300; 50–150 TS | 2–3 | 4 / 8 / 4 / 6 | The subscriber incurs excess debt despite subscription-only protection shown in the product |
| C. Reserve authorized maximum before ordinary inference, then capture/release | Strict qualified spending bound; requires maximum-cost, cancellation and recovery rules | 1,000–2,500 / 800–1,600; 50–200 TS | 8–16 | 8 / 9 / 7 / 4 | Reservations over-allocate or supported execution exceeds its authorized maximum |

A and C are alternatives, not two complete additions. C must include its own
excess/uncertainty disposition. It is excluded from both launch envelopes above.
Select C separately if a strict cost cap becomes an accepted requirement or is
needed to meet accepted exposure bounds. An unsupported request class can instead
remain outside the first profile; C is not an unconditional launch prerequisite.

A protects the customer's bill, not an unconditional provider-cost hard cap.
Under A, uncovered excess is not automatically debited from the customer wallet
even when that wallet has a positive balance; it is recorded as operator-covered.
Concurrency multiplied by request cost is not evidence if stale admission,
queued work, unknown prices or unbounded requests invalidate the calculation.
Qualify those conditions, exclude the unsupported request class, or choose a
stronger funding policy before paid rollout.

Suppressing a wallet debit must not erase served usage. Keep actual cost,
customer-rated facts and explicit coverage. A cancelled stream does not disappear.
E4 supplies original-period identity; A adds its overage financial rule.

### Q5. Failed renewal and access

**Fixed invariant:** unknown or failed payment creates no paid grant.
The last successfully paid period retains its recorded bounds.

**Conditional recommendation:** Q5-A. Continued usage during collection failure
requires an explicitly funded additional promise.

| Ranked option | Scope and effect | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Stop new paid-period access until verified collection | Retain evidence, show action/retry state, apply an eventual paid cycle once | 120–250 / 180–300; 40–100 TS, subset of E4 | 2–3 | 5 / 9 / 9 / 6 | A retry timer or pending webhook grants the next period |
| B. Explicit operator-funded grace allowance | Bounded concession with its own source; never label it successful collection | 200–450 / 250–500; 50–120 TS, additional scope | 3–5 | 7 / 8 / 6 / 4 | Failure or reconnect renews grace indefinitely |
| C. Contracted postpaid continuation | Access creates a recorded receivable under a separate credit policy | 500–1,000 / 450–900; 100–200 TS, additional scope | 5–9 | 8 / 8 / 3 / 3 | Service continues without an accepted credit limit or recoverable obligation |

Provider retry timing, maximum attempts, customer notice and final cancellation
are profile values requiring evidence from the actual integration. One checkout
does not qualify them. B/C change the commercial promise and need owner acceptance;
they are not automatic fallback during provider outage.

### Q6. Refund and dispute application

**Fixed invariant:** reversals and native access effects remain linked to the
original operation and paid period. Cancelling future collection is not a refund.

**Conditional recommendation:** Q6-A. Automate durable observations, holds and
reconciliation before automating a commercial refund policy.

| Ranked option | Scope and effect | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Authorized provider-console refund with durable native reconciliation | Operator uses the provider console; SDK observes the reversal and GetTok retains consumed-usage evidence and disposition | 150–350 / 200–400; 30–80 TS, subset of E3/E4 for observation/repair | 2–4 | 6 / 9 / 9 / 5 | A duplicate reversal restores allowance twice or deletes consumed cost |
| B. Automatic full refund for an unused eligible period | Authoritative eligibility and idempotent refund operation | 250–550 / 300–600; 50–120 TS, additional scope | 3–6 | 7 / 9 / 6 / 4 | Usage/refund racing spends and refunds the same allowance |
| C. Automatic partial/prorated refunds | More amount, tax, rounding and partial-access rules | 600–1,200 / 600–1,100; 100–250 TS, additional scope | 6–10 | 8 / 8 / 4 / 3 | Rounding or delayed usage produces an unsupported refund or access adjustment |

A's subset covers event application and repair. The inspected Payments SDK
explicitly excludes refund initiation; B/C need that bounded command extension
as well as their commercial policy and must be re-estimated before selection.
Do not create a direct Go refund fallback beside the SDK mutation owner. Disputes
retain a visible disposition even when resolution remains manual.

Record who may initiate a refund, permissible amounts, access effects, unsettled
usage handling and escalation ownership. The plan invents no commercial terms
and executes no provider mutation while those inputs remain unspecified.

### Q7. First catalog, currency and amount representation

**Conditional recommendation:** Q7-A as the initial plan within a bounded plan
family. Actual product/price references, currency, tax representation and
supported request classes remain explicit inputs.

| Ranked option | Scope and tradeoff | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. One fixed recurring plan, quantity one, one verified two-decimal currency | Reuse native catalog; no FX, proration, add-ons or unused-allowance rollover in the first qualified profile | 100–250 / 150–300; 20–60 TS, subset of E3/E4 | 2–3 | 4 / 9 / 9 / 6 | Minor-unit total, tax or cycle disagrees with immutable native purchase facts |
| B. Small plan family with next-period changes | More mappings and plan-change/cancellation ordering | 250–500 / 250–500; 70–150 TS, additional scope | 3–5 | 6 / 9 / 7 / 5 | Editing a catalog row changes a paid period or two next plans activate |
| C. Multiple currencies with separately qualified fixed-price plans | No shared FX balance; each amount/tax profile needs evidence | 500–1,000 / 400–800; 100–200 TS, additional scope | 4–8 | 7 / 8 / 4 / 4 | Minor-unit assumptions truncate a supported amount |

Existing decimal storage and float-based comparisons do not prove exact provider
reconciliation. Qualify the integer/minor-unit or exact-decimal boundary for the
selected currency. Gross, tax, net and rated usage remain different facts; a
matching displayed total alone is not collection evidence.

A narrows the new Paddle profile without disabling existing native plans or
currencies. Unsupported combinations remain excluded rather than being accepted
through display rounding or an unqualified conversion.

### Q8. Rollout size and permitted evidence

**Conditional recommendation:** Q8-A after selected sandbox and native integration
gates pass. This plan contains no live charge authorization, production credential
or approved operator-exposure budget.

| Ranked option | Scope and tradeoff | Additional P / T LOC; production TS subset | Operator-days after prerequisites | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Explicit small account allowlist | Smallest observable paid profile using existing controls | 0 / 0; 0 TS if controls suffice | 1–2 | 3 / 9 / 9 / 6 | An unlisted account or unsupported plan enters the profile |
| B. Invite-only customer cohort | Wider use after A; account-level support and reconciliation evidence | 0 / 0; 0 TS if the same controls suffice | 2–4 | 5 / 9 / 7 / 5 | Aggregate success conceals an incorrect grant or unresolved account operation |
| C. Public enrollment after qualified cohort evidence | Highest exposure; measured capacity and stop rules required | 0 / 0; 0 TS only if required controls exist | 3–6 | 7 / 8 / 4 / 3 | Enrollment continues after a stop threshold or unsupported provider state |

Zero LOC describes a policy/operating choice, not free missing controls.
If the application cannot enforce the selected allowlist, stopping or visibility,
estimate the gap before enablement. Do not add a rollout service speculatively.

Required values include environment and merchant connection, approved test/live
accounts, plan/price/currency, request/concurrency bounds, unknown-operation age,
reconciliation latency, tolerated operator exposure and the responsible operator.
Credentials stay with the existing secret owner. Record permission references,
not credentials or copied customer data.

### Q9. Disconnect while work is running

**Open product choice:** stopping new authority, cancelling a running CLI and
finishing an already admitted provider request have different effects. The
Desktop plan routes this choice here. Account closure and security revocation
retain their stronger existing policy regardless of ordinary disconnect UX.

**Conditional recommendation:** Q9-A, with explicit confirmation of its effect
on the current runtime. An admitted request is not permission for a CLI to send
unlimited additional requests after disconnection.

| Ranked option | Scope and effect | P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Stop new use, revoke owned authority, preserve admitted-request finalization | Revoke this connection and its keys; settle already accepted work under its original policy without promising that the whole CLI task finishes | 100–250 / 120–250; 60–150 TS, subset of E1/E2 | 1–3 | 6 / 9 / 9 / 5 | A disconnected CLI obtains new authority, or an accepted completion disappears |
| B. Also cancel the owned running runtime | Reuse the runtime cancellation boundary; retain uncertain external effects and financial finalization | 150–300 / 180–350; 100–200 TS, replacement lifecycle subset | 2–4 | 7 / 8 / 7 / 5 | Local cancellation is reported as proof that provider execution or charging never occurred |
| C. Explicit local disconnect while current runtime authority remains | A distinct user-selected action leaves existing runtime credentials until their declared retirement; it is not remote logout | 60–150 / 80–180; 40–100 TS, replacement lifecycle subset | 1–2 | 4 / 7 / 3 / 5 | The UI says access was revoked while the retained runtime can still make paid requests |

These replace the corresponding E1/E2 lifecycle work; they are not new complete
budget rows. E4 already owns original-period completion semantics. Remote
revocation is confirmed separately from local cleanup; unavailable confirmation
leaves visible pending state and a fresh-auth recovery route. Never preserve
usable account-wide authority merely to make a disconnect appear successful.

### Q10. Use our Payments SDK or implement a native Go provider

**New source finding:** our Payments SDK is implemented TypeScript/Node code
with Paddle operations, durable inbox/reconciliation and versioned consumer
delivery. A maintained host example is not an already operated service, and Go
cannot import it as a Go package. Its money/paid-line evidence fits the core
consumer boundary, subject to the declared supported-profile gaps.

**Engineering recommendation: Q10-A.** Reuse the SDK in a small private host
alongside existing deployment infrastructure, with GetTok remaining the only
native subscription, quota and settlement owner. This explicitly revises the
earlier blanket no-payment-runtime constraint; it does not add an Agent Teams
commercial backend or second ledger. It is a recommendation in this plan, not
an assertion that the owner already approved a new deployment.

| Ranked option | Scope and effect | Replacement E3 P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Existing SDK in a small private Node host with GetTok | Reuse provider machinery; add authenticated commands, consumer receipts and host lifecycle in the existing deployment | 1,250–2,300 / 700–1,300; 450–850 TS | 9–15 | 6 / 8 / 9 / 4 | Lost consumer ACK duplicates a grant, or deployment cannot operate the admitted Node host |
| B. Native Go Paddle integration without runtime SDK | Keep one backend runtime; reimplement and maintain provider operations/custody/recovery under native owners | Original 1,100–2,000 / 500–950; 100–200 TS | 7–12 | 8 / 8 / 6 / 5 | A provider ambiguity is retried or dropped because the recreated state machine is incomplete |
| C. SDK host with an independent deployment/release lifecycle | Same payment logic, independently operated boundary; useful for a real second consumer or separate operations owner | Same functional 1,250–2,300 / 700–1,300; 450–850 TS, assuming a ready deployment path | 11–19 | 7 / 8 / 7 / 3 | Split releases or outages violate the versioned delivery contract or nobody owns recovery |

These are alternatives, not additive work packages. C does not include building
a new hosting platform or public API product; unknown infrastructure work must
be estimated separately before selecting it. A may share a machine/cluster with
GetTok but still has a real process, authentication, protocol and lifecycle.
Neither co-deployment nor a shared PostgreSQL makes consumer application atomic
with SDK payment state.

The proposed E3-A accounting is deliberately explicit:

| Work inside E3-A | P LOC | T LOC | Days |
| --- | ---: | ---: | ---: |
| Host composition, needed private operations, webhook ingress, configuration and lifecycle | 350–650 | 250–400 | 3–5 |
| Go client and atomic native consumer: identities, receipt, idempotent result and ACK recovery | 650–1,200 | 300–600 | 4–7 |
| Existing portal and native payment wiring | 250–450 | 150–300 | 2–3 |
| E3-A total | **1,250–2,300** | **700–1,300** | **9–15** |

E3 provides one recoverable payment-to-native-application boundary. E4 still owns
the exact paid-cycle semantics, original-period completion, day-31 release and
server-owned successor keys. Selected Q4-A still owns the no-customer-overage
rule. Existing SDK code/tests are reused and excluded from additional LOC.

The inspected public SDK has no refund-initiation command or full separate
tax/discount breakdown. Q6-A keeps initiation in an authorized provider console;
Q7 must qualify a supported exact amount/tax profile. A required evidence
extension or automatic refund command is a named re-estimation trigger, not
free host glue. Do not inspect SDK private tables or weaken payment validation
to keep the estimate unchanged. Pin a verified package build and qualify the
actual host/Go pair against real Paddle sandbox behavior.

SDK reuse is recommended for reuse of its implemented payment semantics and
future fixes, not a promise that an extra process always saves handwritten LOC.
Scores measure an engineering judgment for the specified alternatives; none
claims today's production behavior is qualified.

The 2026-12-06 refinement makes Q10-A's ergonomic boundary concrete: a small
typed Go facade over one private HTTP/JSON contract, and one SDK callback
delivery channel with the already described durable ACK. Use Foundation's
Service authoring/qualification profile; Foundation remains development-only.
The existing Node SDK remains the payment implementation. This is counted E3
contract/client work, not a new payment SDK rewrite or an automatic adoption of
Buf/Connect. Replica support is a source-backed correctness mechanism; measured
throughput and DB failover remain deployment qualification, as detailed in the
payment document.

### Q11. Native UX placement and recipient convenience

**Owner-selected Q11-A on 2026-12-06:** show the same subscription card on
Dashboard and Settings, a small remaining-quota ring in the global header, and
GetTok first in the existing provider/model picker. Existing Usage separates
GetTok with a filter. The former separate Connection field and bulk action are
superseded. Ordinary component wiring needs no additional product approval.

The alternatives remain for comparison only; they do not reopen this choice or
authorize implementing several layouts. The provider-filter increment is owned
separately inside revised E1, not inside every UI alternative below.

| Ranked option | Scope and tradeoff | UI P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Selected shared card/header and existing GetTok-first picker | Daily status on Dashboard/Settings, focus/hover ring, models/sign-in in the current picker; preserve the draft and mixed choices | 250–500 / 80–160; 250–500 TS, replacement UI subset of E1 | 2–4 | 4 / 8 / 9 / 5 | Views disagree, remaining fraction uses mismatched windows, or same-runtime source change retains the wrong payment binding |
| B. Settings-only status with the existing picker | Smaller status surface but no requested Dashboard visibility or header feedback; not selected | 180–350 / 60–120; 180–350 TS, alternative UI subset | 2–3 | 3 / 8 / 5 / 5 | Routine quota checks require leaving work or the visible selection does not match the next launch |
| C. Dedicated GetTok section and onboarding wizard | More space but duplicates navigation/account state and exceeds this first-launch UI need; not selected | 700–1,200 / 250–450; 700–1,200 TS, replaces UI subset and requires re-estimating E1 | 5–8 | 7 / 8 / 3 / 4 | The wizard becomes mandatory for routine changes or diverges from the existing portal |

Use current controls, localization and one account read model. Focused acceptance
covers Dashboard/Settings consistency, once-per-app header placement, accessible
ring states and denominator, picker reopen/source switching, mixed lead/member
launch and model sync without funding changes. Provider separation separately
proves persisted classification and consistent view-only totals. A reference
image or source inspection is not user-testing or runtime qualification.

### Q12. Universal SDK adoption on both service boundaries

**Owner-selected direction:** reuse the universal SDK mechanism wherever useful.
The deployed Payments implementation still follows Q10. This refinement selects
the owner contract/client workflow, not a new payment deployment or Foundation
runtime.

**Recommendation: Q12-A.** GetTok owns its native REST contract/TS client;
the payment host owns its transport/Go client and existing evidence delivery.
Both follow Foundation Service authoring and actual installed-consumer checks.
Payments remains an embedded library inside the host. Reconcile its open
[embedded-adoption PR #33](https://github.com/agent-teams-ai/payments-sdk/pull/33).

| Ranked option | Scope and tradeoff | SDK-specific P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. Apply existing Service mechanisms in parallel at both owners | Owned contracts, narrow facades, native generation where applicable, shared drift/compatibility/pack checks and real TS/Go calls | 400–800 / 300–650; 250–500 TS, subsets of E1/E2/E3 | 4–7 | 5 / 8 / 9 / 4 | A consumer still has a second wire schema, copied checker, hidden workspace dependency or different error/amount semantics |
| B. A plus a bounded Foundation REST qualification example | Useful only if both adopters reproduce the same gap in the current Connect-focused example; no new generator/runtime | Same 400–800 P; 500–1,100 T including 200–450 shared qualification LOC; 250–500 production TS | 6–11 | 6 / 8 / 7 / 4 | The shared example adds a second transport framework or does not reproduce actual consumer friction |
| C. Adopt the same owner SDKs sequentially after the first native-auth vertical slice | Same eventual artifacts; reduces early schema churn but delays independent consumer integration | 400–800 / 300–650; 250–500 TS | 4–8 | 5 / 8 / 7 / 4 | Temporary caller-local contract logic persists after the owner artifact becomes available |

The reviewed Foundation already has the needed public generation comparator and
Service/packed-consumer route. No missing reusable runtime capability was
demonstrated. Only B's additional **200–450 qualification LOC / 2–4 days**
is conditional owner-side work outside the core envelope; the shared
**400–800 P / 300–650 T** stays inside E1/E2/E3. That extra work is not a
prerequisite or an automatic additional Foundation PR. Independent source work
continues while exact owner toolchain
adoption is reconciled. No undocumented legacy dependency upgrade or second
task runner is included in the SDK-specific estimates.

Generation, compilation, executed service calls, compatibility, release and
consumer adoption remain separate claims. For the account SDK, main owns
credentials and GetTok owns authorization. For the payment SDK, the public role
ports and existing unknown-outcome/consumer ACK semantics remain authoritative.
The universal mechanism does not choose financial policy or own retries.

## 6. Focused verification budget

The slice needs representative integration/E2E evidence, not new unit tests for
every DTO, forwarding method, getter or UI element. Keep existing mandatory gates.

| Boundary | Smallest useful evidence | Budget owner |
| --- | --- | --- |
| Login and automatic key | Native auth/challenge, wrong-account rejection, lost-response recovery, logout/reconnect and revocation | E1/E2 |
| Desktop gateway | Shared Dashboard/Settings card and once-per-app header, existing GetTok-first picker, preserved draft, same-runtime funding transition, mixed connections, logical-team copy binding, lead/model route and portal return | E1 |
| Status/import | Named-window ring and additional-limit blocking; source registration, coalesced refresh, closed Usage, no duplicate CLI import, empty/error, UTC/late repair and freshness | E1/E2 and native seam |
| Usage separation | Captured/persisted GetTok origin, old unknown history, mixed sources, consistent run/event projections and unchanged budget/allowance scope | Revised E1 |
| Owner SDK clients | Actual installed TS client to Go and Go client to TS, exact values/errors, owned role scope, generation/compatibility where applicable and runtime closure | Existing E1/E2/E3 owner checks |
| Initial collection | Exact sandbox amount/currency/price, confirmed completion, durable order/grant and replay | E3 |
| SDK-to-Go custody | Authenticated supported evidence, native receipt plus effect/held obligation, lost ACK and host restart | E3-A, not a duplicate provider test suite |
| Monthly renewal | February/day-31, cycle deduplication, failed renewal, key succession and no early activation | E4 |
| Late work and reversal | Completion/release against original period; cancel/refund/dispute replay and repair | E3/E4 |
| Selected no-extra-charge policy | Concurrent completions, recorded excess, unchanged customer wallet/card and demonstrated exposure bound | Q4-A |
| Unknown outcome/restart | Durable scenarios proving no duplicate external operation or native benefit | Owning E2/E3/E4 test, not copied at every layer |

Small unit tests are useful for a pure boundary such as response normalization,
amount conversion or period selection when they expose a distinct risk cheaply.
Reuse setup and test hosts. The T budget is not a minimum line count.

Local doubles verify reducers and crash behavior. They cannot qualify real
Paddle correlation, periods, webhook fields or merchant settings. A sandbox
qualifies its declared configuration; production needs the separately authorized
cohort and operating evidence.

Historical green jobs, unchanged test counts and agent review do not qualify
new behavior. Queued/skipped is not passing. This code-free documentation PR
needs native document/architecture gates, not invented payment test results.

## 7. Reconciliation with the earlier broad estimate

The quoted 10,550–20,100 P / 13,300–25,500 T figures were recovered from
uncommitted documentation on local branch docs/shared-subscription-reuse,
based on Platform 7fcc756aa123cfce86a1396cf69c8027aa8531f8.
That local draft is historical estimate evidence. This record does not describe
those revisions as an already published or implemented PR.

| Old draft scope | P LOC | T LOC | Meaning |
| --- | ---: | ---: | --- |
| Two own consumers, general Commerce core/allowance, base portal, provider qualification and migration | 8,700–16,500 | 11,050–21,000 | Broader architecture than native integration |
| First partner policy, adapter and UI | 1,850–3,600 | 2,250–4,500 | Deferred partner work counted once |
| Sum including first partner | 10,550–20,100 | 13,300–25,500 | Correct arithmetic for that draft scope |
| Old conditional automatic-renewal addition | 1,600–3,200 | 2,300–4,400 | Outside broad base; excluded unknown provider delta |

Removing only partners leaves 8,700–16,500 P. The smaller native launch also omits
general Commerce accounts/catalog/coverage, external shared-pool reservations,
the broad new portal, Flexprice qualification and active-account authority
migration. It reuses native GetTok and the implemented Desktop gateway feature.

The native launch adds recurring collection, absent from the broad base.
It is a different scope, not proof that the same roadmap costs one third as much.
Reducing new tests does not reduce production LOC.

Completed shadow and fork preparation are not counted again. Neither range
includes new generic Management/Identity, arbitrary partner payouts, FX pooling
or a full marketplace. Those were not delivered by the broad estimate and are
not newly lost by choosing this launch.

## 8. Future Commerce and upstream maintenance

This launch can precede broader Commerce. Native user-bound subscriptions do not
thereby become universal commercial accounts. The accepted authority decision
remains owned by [ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md);
this proposed record changes neither that ADR nor a frozen public contract.

| Future step | Complexity /10 | Expected reliability /10 after gates | Fit / estimate confidence | Scope judgment |
| --- | ---: | ---: | --- | --- |
| Add Commerce account/coverage APIs and consumers for new purchases | 5–6 | 8 | 8 / 5 | Incremental mappings without immediate transfer of old obligations |
| Transfer active subscriptions and outstanding obligations | 7–8 | 9 | 8 / 4 | Financial cohort migration, writer switch, reconciliation and recovery |
| Maintain bounded fork patches across upstream updates | 6 | 8 | 8 / 5 | Source/behavior review; actual overlap determines effort |

These are difficulty judgments, not new full implementation estimates.
Re-estimate future work against its then-current source and owning roadmap.
The old local draft is not a frozen future quote.

Keep four seams deliberate now:

1. Stable native grant/subscription and provider connection/environment,
   transaction and paid-cycle references.
2. Immutable purchased amount/currency/offer facts and exact period bounds.
3. Durable, idempotent observation and benefit application with explicit
   pending, completed, reversed and unknown outcomes.
4. A narrow Desktop client with financial mutations retained in GetTok.

These are required semantics, not a universal schema, public SDK package, service
bus, second ledger or frozen partner contract. Materialize only what the first
implemented behavior needs.

A later migration preserves pending payments, late completions, refunds,
disputes and original periods. A period boundary reduces overlap but does not
erase obligations. Migrate all writers against a shared pool together; two
writable copies are not rollout isolation. Unknown external results cannot
authorize repeating a charge.

Keep provider mapping and Paddle transport in fork-owned seams where practical.
Native settlement, grant-selection and period-release patches must remain
explicit and covered by relevant regressions. Do not globally replace thirty-day
arithmetic. Preserve ordinary grants outside the selected new profile.

A clean Git merge does not establish semantic compatibility. An upstream change
to allocation, queued grants or payment application may invalidate a cleanly
applied patch. Record the upstream base and run the affected scenarios; a second
billing engine is not a solution to reviewing actual integration seams.

## 9. Closing decisions before implementation claims

| Input | Required record | Independently useful work |
| --- | --- | --- |
| Q1/Q2 auth and key lifecycle | Supported challenges/callbacks, trusted process, key scope and recovery | Source inventory and isolated client/response design |
| Q3 paid period | Native representation, verified period source, successor and late-work rules | Provider fixtures and exact amount parsing |
| Q4 overage | Customer promise selected; still record operator budget and request bounds | Login, portal navigation and non-spending status |
| Q5/Q6 collection/reversal | Failed-payment access, cancellation/refund/dispute disposition and owner | Durable observation and non-effectful reducer checks |
| Q7 catalog | Exact test plan/product/price/currency/tax and exclusions | Adapter design without live configuration |
| Q8 rollout | Authorized environment, credential references, cohort and stop values | Code review and disposable local qualification |
| Q9 running-work disconnect | Effect on new requests, owned runtime cancellation, revocation confirmation and original-period finalization | Login/status work and existing cancellation-source review |
| Q10 payment implementation | SDK host versus Go, exact package/public evidence, deployment/lifecycle and estimate ownership | Native quota/period and Desktop work independent of provider transport |

Record acceptance at the owner decision or implementation PR; a high score is
not acceptance. Do not freeze a public contract or claim a paid profile complete
while applicable inputs remain unknown. Unresolved production credentials need
not stop unrelated documentation, code review or disposable local verification.

### 9.1 Plan detail and autonomous implementation readiness

Assessment after the 2026-12-06 source reviews; these are ordinal engineering
judgments about the plan, not percentages of implemented behavior or guarantees:

| Dimension | Score /10 | Basis and remaining boundary |
| --- | ---: | --- |
| Detail of the bounded plan | 9 | Named owners/files, phases, identities, user flows, failure cases, evidence, external setup and migration; exact route/schema names are deliberately finalized in their implementation owners |
| Readiness to start autonomous source/local integration work | 8 | Both product repos, existing picker/binding, Usage persistence and GetTok host candidate are named; first runtime/model and SDK evidence remain explicit N0 checks |
| Confidence that the architecture fits the requested first product | 8 | Native GetTok owns accounting, SDK owns provider operations and existing Desktop owns execution/Usage; chosen DeepInfra model/protocol combinations still need real qualification |
| Ability to finish paid production integration without any external input or owner choice | 6 | Actual account/secret/catalog/domain settings, published financial terms and exposure bounds remain necessary; they can follow code delivery but cannot be invented |
| Confidence in additional LOC/effort ranges | 4 | Host/consumer and paid-period work are not yet joined; current E1 UI/copy and model-route gaps need bounded implementation checks |

The combined new GetTok/SDK/Desktop payment journey remains **DESIGNED**, not
IMPLEMENTED or QUALIFIED. Existing GetTok, SDK and gateway mechanisms keep their
own evidence. Do not convert plan quality into a claim that 80–90% of the new
integration is already working or that live setup is unnecessary.

An autonomous implementation handoff should start at N0, confirm the existing
source pins and scoped engineering defaults, then execute the independent
authorization/Desktop, payment-consumer and paid-period lanes. Keep needed
owner-level commercial choices in this register; ordinary implementation work
does not wait for unrelated future partners, a general SDK or a live Paddle
account. Report source/local completion and the precise remaining external
qualification separately.

## 10. Review record

This records actual plan-review passes, not runtime E2E rounds. Authoring review
and independent cross-review are named separately. The root reviewer owns the
combined record; final gate results are reported on the PR, not inferred from
the number of passes.

Passes 1–14 describe the initial proposal. The follow-up passes record the
owner's clarified UX/customer policy and the newly inspected SDK reuse path;
they do not retroactively turn earlier conditional decisions into acceptance.
Pass 21 records the former UI proposal historically. The later owner-selected
Dashboard/header/existing-picker layout supersedes its separate Connection
field and bulk-action recommendation; current instructions are Q11-A.

| Pass | Reviewer and scope | Finding and disposition | Status |
| --- | --- | --- | --- |
| 1 | Root: scope and prior-plan navigation | Scoped earlier Flexprice-only custody/exclusions to their deferred profile; first launch needs no second backend, partner framework or universal ledger | Reviewed and corrected |
| 2 | Source reviewer plus root: native reuse | Pinned real files; native Paddle is absent; payment interface and source-order lookup do not prove recurring recovery or database uniqueness | Source findings incorporated; runtime untested |
| 3 | Desktop author plus root: auth/key lifecycle | Browser/MCP authority is not native inference permission; preserve owned keys, lead qualification, account status after expiry and main-only credential custody | Reviewed and corrected |
| 4 | Root: payment custody and correlation | Added durable operation/inbox boundaries, exact amount validation, staged fulfillment, separate duplicate events versus distinct transactions and unknown-outcome recovery | Plan review complete; implementation untested |
| 5 | Source reviewer plus root: calendar and late work | Kept exact paid periods, late completion, day-31 task release, server-owned successor keys and no early queued-grant acceleration together inside E4 | Findings incorporated; implementation untested |
| 6 | Root: rollout and upstream | Separated paid pilot from plan publication; retained one writer, per-account restore, current source pins and proposed maintenance status | Reviewed and corrected |
| 7 | Estimate author: scope/ownership review | Reuse existing gateway; separate native launch from Commerce and selected outcomes from policy recommendations | Authoring review complete |
| 8 | Estimate author plus root: arithmetic/overlap | Core 3,600–6,800 P; conditional 4,000–7,700 P; calendar bridge inside E4; historical unpublished totals kept separate | Arithmetic reviewed |
| 9 | Estimate author: options/failure critique | Explicit native overage/30-day limitations; separate optional strict reservations; no duplicate late-period increment | Authoring review complete |
| 10 | Root: integrated document and evidence review | Reconciled scopes, profile defaults, estimate ownership, source links and acceptance matrices; exact documentation gates and full-gate limitation reported on PR | Plan review complete; no runtime qualification |
| 11 | Independent estimate reviewer: Desktop/launch/validation cross-review | Added missing Q9 disconnect alternatives without increasing totals; fixed A03 so local cancellation cannot prove remote issuance rolled back | Findings corrected by owning authors |
| 12 | Independent Desktop reviewer: validation/operations cross-review | Added credential-revocation restore, revoked-key historical read and offline-renewal/stale-update cases; corrected pinned upstream URL and merge procedure | Findings corrected by root |
| 13 | Independent financial reviewer: completed payment document | Made external-transaction uniqueness survive connection aliases, bound checkout/tax evidence before collection, declared clock authority and prohibited uncovered-excess wallet debit even from a positive balance | Clarifications incorporated by root |
| 14 | Independent Desktop reviewer: completed payments cross-contract recheck | Confirmed original-period work, offline successor handoff, expired-plan status, revoked-key history and fixes from pass 12 agree across the completed documents | Reviewed; no further material contradiction in that boundary |
| 15 | Source reviewers plus root: follow-up UX, portal and SDK inventory | Made keys invisible, recorded selected Q4-A, verified existing subscription UI and real TypeScript SDK; replaced the default Go rewrite with an explicitly proposed private host and counted consumer boundary | Source findings incorporated; no runtime qualification |
| 16 | Independent estimate reviewer and SDK contract reviewer, plus root | Replaced E3 rather than adding SDK work; checked exact line-period/money, flags, commit-before-ACK, single Paddle writer, manual refund initiation and public tax-evidence limitation | Estimates and contract boundaries reviewed; implementation remains untested |
| 17 | Independent scope reviewer plus root: joined restore and user promises | Found producer ACK surviving an older GetTok restore; added both restore directions, separate watermarks, qualified public recovery and preserved receipt/cycle identities | Material recovery clarification corrected; no executed restore claim |
| 18 | Independent Desktop source reviewer plus root, 2026-12-06 | Found the hidden member selector and logical-team/project-copy gap; recorded native mixed connections, launch-source ownership, model qualification and existing Usage projection limits | Incorporated and independently cross-reviewed; E1 remains provisional |
| 19 | Independent GetTok source reviewer plus root, 2026-12-06 | Distinguished plans, queued packs and recurring chains; verified existing reports and key-level analytics; prevented pooled quotas, duplicate usage and a blanket DeepInfra compatibility claim | Source-backed clarifications cross-reviewed; no runtime claim |
| 20 | Independent Foundation/SDK reviewer plus root, 2026-12-06 | Verified Service authoring, typed Go boundary, stable-namespace replicas and per-process limits; added deferred Paddle setup and separate browser-artifact qualification | Reviewed without adding a runtime framework or treating external setup as a coding blocker |
| 21 | Independent Desktop UX source reviewer plus root, 2026-12-06 | Mapped Settings/recipient/Usage placement, preserved in-row sign-in draft, explicit bulk edits, lead/edit paths and model-sync separation; inspected active runtime composition separately from main | Cross-review passed; no visual or runtime qualification claimed |
| 22 | Independent Usage source reviewer plus root, 2026-12-06 | Reused bindMember registration, existing refresh/tick and atomic bucket replacement; added trailing refresh, partial freshness, old-key reads and retention-aware repair | Cross-review passed; clarified repair within available coverage, never recovery of deleted source data |
| 23 | Independent Foundation/SDK reviewer plus root, 2026-12-06 | Applied Service to both API owners, retained embedded Payments roles, reconciled the delivered central standard and open adoption PR, checked subset arithmetic and conditional REST example | Cross-review passed; no new shared runtime or hidden tooling upgrade |
| 24 | Independent Desktop UX source reviewer plus root, 2026-12-06 | Replaced former Connection/bulk proposal with owner-selected Dashboard/Settings card, once-per-app header ring and GetTok-first existing picker; qualified the written same-runtime transition, named-window math and required lead boundary; clarified a leftover subscription-choice label | Cross-review passed after wording correction; reference image is design input, not implemented or visually tested UI |
| 25 | Independent Usage source reviewer plus root, 2026-12-06 | Checked retained managed source classification, JSON/DTO/transport coverage, filtering runs and synthetic gateway events before projection, legacy unknown history, unchanged bucket identity/budget scope and ring independence | Cross-review passed; added focused D28–D33 acceptance cases and a bounded E1 increment, with no executed runtime claim |
| 26 | Independent SDK/handoff reviewer plus root, 2026-12-06 | Verified both implementation repositories, proposed GetTok-owned host/deployment admission, exact fork inventory, first lead/teammate runtime manifest, conditional SDK owner changes and all revised estimate arithmetic | Cross-review passed; plan is ready to start source/local work, not qualified paid deployment |

The independent reviewers implemented none of these options, executed no provider
mutation and submitted no GitHub approval. Documentation checks do not change
runtime behavior to IMPLEMENTED or QUALIFIED.
