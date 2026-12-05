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
| Native GetTok account login and automatic usable-key setup in Desktop | Owner-selected outcome | Use browser login; the application grant and callback shape remain Q1 |
| Existing GetTok portal handles purchase and subscription management | Owner-selected scope | Adapt the existing portal where the selected Paddle lifecycle needs it |
| Direct native Paddle monthly recurring collection | Owner-selected outcome | Qualify payment operations and paid-period application; no Flexprice relay |
| Existing Desktop gateway-provider integration is reused | Owner-selected reuse direction | Extend its supported paths; do not build another provider runtime |
| Partners and broader Commerce expansion | Future work | Preserve useful references; implement no partner framework in this slice |
| No separate billing backend or frontend rewrite | Current scope boundary | Compose the existing GetTok backend and Desktop frontend |
| Subscription-only usage creates no automatic customer wallet debt | Recommendation awaiting an owner policy decision | Q4 adds a contingent increment; current native behavior differs |
| First plan, currency, tax representation and product limits | Open profile values | Q7 records a bounded default, not approved merchant configuration |
| Refund, failed-payment, exposure and rollout rules | Open policy/profile values | Q4–Q8 must be concrete before their dependent paid profile is enabled |

The scope covers inference that actually travels through GetTok with the selected
credential. A request sent directly to another provider does not consume GetTok
allowance merely because Desktop displays that subscription. This plan does not
migrate the financial owner of unrelated native accounts or change their policy.

The plan materializes no Platform package, common membership store, Management
frontend, shared wallet or generic entitlement service. Common Identity and
Management capabilities remain with their owners. An architecture direction is
not an implemented SDK that can be counted as free integration work.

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

## 4. Core budget and conditional policy increment

| Component and owned result | P LOC | T LOC | Engineer-days | C / N / U / E |
| --- | ---: | ---: | ---: | --- |
| E1. Desktop connection, automatic-key UX, status and portal navigation through the existing gateway feature | 800–1,500 | 350–650 | 5–9 | 5 / 8 / 9 / 6 |
| E2. GetTok native application authorization, managed-key setup, authorized account/status reads and recovery | 800–1,500 | 400–750 | 5–9 | 7 / 9 / 8 / 5 |
| E3. Direct native Paddle operations, checkout/portal integration, durable event application and reconciliation | 1,100–2,000 | 500–950 | 7–12 | 8 / 9 / 9 / 5 |
| E4. Paid monthly cycle, native grant application, exact period attribution, renewal key behavior and late completion | 900–1,800 | 500–900 | 6–11 | 8 / 9 / 9 / 4 |
| Core arithmetic envelope | **3,600–6,800** | **1,750–3,250** | **23–41** | Overall estimate confidence 5/10 |
| Conditional Q4-A: prevent customer wallet debt, retain operator-funded excess and enforce its declared exposure policy | 400–900 | 350–800 | 4–8 | 7 / 8 / 9 / 4 |
| Core plus recommended Q4-A, if selected | **4,000–7,700** | **2,100–4,050** | **27–49** | Conditional envelope; not a fixed quote |

The conversational 3,600–6,800 P range did not establish a strict all-in-flight
spending cap or no-customer-debt policy. The source review found a real difference
between those promises and native settlement. The conditional increment exposes
that additional policy rather than silently absorbing it.

E4 already owns paid-period identity, the trustworthy period attached to admitted
work, late completion, period-aware task release and controlled successor keys.
The 300–700 P calendar bridge is a **subset of E4**, not another row. Q4-A adds
excess-usage financial disposition and operator exposure controls to operations
whose original periods have already been established.

No next paid period may activate early through native exhaustion, self-revocation,
administrative extension or generic queued-grant advancement. Reviewing those
paths belongs to E4. If their coupling exceeds the planned bridge, revise E4 with
evidence; do not hide a wider native rewrite inside 300–700 LOC.

E1 is approximately 800–1,500 production TypeScript LOC. Native portal additions
may contribute roughly 100–250 TypeScript LOC across E3/E4, inside those mixed
Go/SQL/Vue budgets. E2 is primarily Go; any small native consent-page adaptation
stays in its row. Language subsets are never added to the total.

The range assumes that the intended lead can use an existing supported connection
mechanism. The teammate implementation does not prove that assumption. A missing
lead/provider adapter is a named re-estimation trigger, not a silently excluded
part of the requested journey or permission to rewrite the runtime.

T assumes reuse of PostgreSQL, native payment and Desktop scenario harnesses.
It is a behavior-coverage budget, not a target test count. Earlier estimates for
a manual-key status card or an isolated provider adapter do not include this
combined authorization, recurring-payment and native-accounting scope.

## 5. Open decision register

These choices affect product or trust boundaries. They can be documented while
independent work is prepared. Their dependent paid behavior must not be enabled
with an invented answer.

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

**Open policy:** permit extra customer wallet debt, absorb bounded excess cost,
or reserve the maximum cost before every ordinary inference.

**Conditional recommendation:** Q4-A for the first fixed-price customer promise,
provided an operator accepts and demonstrates a numerical exposure ceiling.
The recommendation does not assert that the bound exists in current code.

| Ranked option | Financial promise | Incremental P / T LOC; production TS subset | Days | C / N / U / E | Falsifying check |
| --- | --- | --- | ---: | --- | --- |
| A. No automatic customer wallet debt; bounded operator-funded excess | Reject new work at exhaustion, retain actual usage and coverage outcome, bound accepted exposure | 400–900 / 350–800; 50–150 TS | 4–8 | 7 / 8 / 9 / 4 | Concurrent completions create hidden wallet debt or exceed the demonstrated exposure ceiling |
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
| A. Explicit approved refund with durable native reconciliation | Use the selected native refund route, hold ambiguity and retain evidence for consumed usage | 150–350 / 200–400; 30–80 TS, subset of E3/E4 for observation/repair | 2–4 | 6 / 9 / 9 / 5 | A duplicate reversal restores allowance twice or deletes consumed cost |
| B. Automatic full refund for an unused eligible period | Authoritative eligibility and idempotent refund operation | 250–550 / 300–600; 50–120 TS, additional scope | 3–6 | 7 / 9 / 6 / 4 | Usage/refund racing spends and refunds the same allowance |
| C. Automatic partial/prorated refunds | More amount, tax, rounding and partial-access rules | 600–1,200 / 600–1,100; 100–250 TS, additional scope | 6–10 | 8 / 8 / 4 / 3 | Rounding or delayed usage produces an unsupported refund or access adjustment |

A's subset covers event application and repair; it does not prove that arbitrary
refund initiation exists. If the selected native route lacks its required
operation, re-estimate E3 before advertising it. Disputes retain a visible
disposition even when resolution remains manual.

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

## 6. Focused verification budget

The slice needs representative integration/E2E evidence, not new unit tests for
every DTO, forwarding method, getter or UI element. Keep existing mandatory gates.

| Boundary | Smallest useful evidence | Budget owner |
| --- | --- | --- |
| Login and automatic key | Native auth/challenge, wrong-account rejection, lost-response recovery, logout/reconnect and revocation | E1/E2 |
| Desktop gateway | Existing credential/model route, supported real teammate and lead paths, cancellation and portal return | E1 |
| Status/import | Response variants, empty versus failed statistics, UTC/finality, stale state and unlimited allowance | E1 and native seam |
| Initial collection | Exact sandbox amount/currency/price, confirmed completion, durable order/grant and replay | E3 |
| Monthly renewal | February/day-31, cycle deduplication, failed renewal, key succession and no early activation | E4 |
| Late work and reversal | Completion/release against original period; cancel/refund/dispute replay and repair | E3/E4 |
| Recommended no-debt policy | Concurrent completions, recorded excess, unchanged customer wallet and demonstrated exposure bound | Q4-A if selected |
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
| Q4 overage | Customer promise, operator budget and request bounds | Login, portal navigation and non-spending status |
| Q5/Q6 collection/reversal | Failed-payment access, cancellation/refund/dispute disposition and owner | Durable observation and non-effectful reducer checks |
| Q7 catalog | Exact test plan/product/price/currency/tax and exclusions | Adapter design without live configuration |
| Q8 rollout | Authorized environment, credential references, cohort and stop values | Code review and disposable local qualification |
| Q9 running-work disconnect | Effect on new requests, owned runtime cancellation, revocation confirmation and original-period finalization | Login/status work and existing cancellation-source review |

Record acceptance at the owner decision or implementation PR; a high score is
not acceptance. Do not freeze a public contract or claim a paid profile complete
while applicable inputs remain unknown. Unresolved production credentials need
not stop unrelated documentation, code review or disposable local verification.

## 10. Review record

This records actual plan-review passes, not runtime E2E rounds. Authoring review
and independent cross-review are named separately. The root reviewer owns the
combined record; final gate results are reported on the PR, not inferred from
the number of passes.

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

The independent reviewer implemented none of these options, executed no provider
mutation and submitted no GitHub approval. Documentation checks do not change
runtime behavior to IMPLEMENTED or QUALIFIED.
