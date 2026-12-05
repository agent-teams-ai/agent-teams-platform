---
id: architecture.gettok-native-subscription-launch-plan
type: architecture
status: proposed
owner: architecture/integration
summary: Bounded Agent Teams Desktop launch using native GetTok subscriptions, its existing portal and direct Paddle recurring payments.
related:
  - ADR-0011
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.gettok-native-subscription-payments
  - architecture.gettok-native-subscription-desktop-integration
  - architecture.gettok-native-subscription-validation-and-operations
  - architecture.gettok-native-subscription-decisions-and-estimates
---

# GetTok Native Subscription Launch Plan

**Status: proposed delivery plan for the owner-selected first product scope.**
The owner requested this documentation PR on 2026-12-05 after selecting native
GetTok subscriptions, Agent Teams Desktop and the existing GetTok portal, with
Paddle recurring payments. This PR implements no runtime behavior, charges no
customer, enables no production setting and qualifies no new payment or
authorization profile. Recommendations remain proposed wherever the owner has
not selected the commercial policy.

In the 2026-12-05 follow-up, the owner selected **no automatic customer charge
for uncovered usage** (Q4-A) and clarified that keys must be entirely invisible
in the native connection flow. Other unaccepted commercial choices remain
proposals. Source inspection also found the implemented Payments SDK; its reuse
through a small private TypeScript host is now the engineering recommendation,
with the additional runtime boundary explicitly assessed in Q10.

The 2026-12-06 follow-up clarifies mixed teammate connections, DeepInfra as the
first upstream behind GetTok, reuse of existing usage analytics and a convenient
Go-to-TypeScript payment boundary. Owner-side Paddle account configuration may
be completed later: continue independent code, fixtures and local integration;
reserve real-provider qualification and paid activation for their actual inputs.

The subsequent UX/SDK clarification selects a simple native connection flow,
automatic usage observation and applicable Universal SDK reuse. The owner-selected
layout reuses one subscription card on Dashboard and Settings, a compact header
ring, the existing provider/model picker with GetTok first, and a GetTok filter
in existing Usage. No separate Connection field, bulk action, new navigation or
persistent funding-default hierarchy is needed.
Existing source registration, launch attribution, ledger and refresh lifecycle
are reused. Service-profile adoption now covers Desktop-to-GetTok as well as
GetTok-to-payment-host; the embedded Payments SDK retains its own owner.

## 1. Outcome and reading order

The customer selects GetTok in the existing Agent Teams Desktop, signs in through
the system browser, approves the application connection, and uses a paid GetTok
subscription without copying API keys. Desktop shows the selected subscription,
usable quota, renewal/expiry state and a link to the existing GetTok portal.
Paddle collects the recurring payment. GetTok issues one allowance for each
confirmed paid period and remains the only customer accounting authority.

This is a bounded existing-product integration. It does not admit a new
greenfield Frontend, Platform commercial package, universal public SDK, shared
administration implementation or separate Agent Teams billing server. The
organization's foundation-first direction and independent product owners retain
their existing acceptance boundaries.

| Document | Owns |
| --- | --- |
| This launch plan | First-release scope, ownership, dependency order, deliverables and completion criteria |
| [Payments and quota](gettok-native-subscription-payments.md) | Payments SDK reuse, GetTok evidence integration, paid-period identity, grants, quota policy, financial recovery and source-file inventory |
| [Desktop integration](gettok-native-subscription-desktop-integration.md) | Native authorization, concrete screen placement/copy, automatic credentials and Usage observation, service client and runtime connection |
| [Validation and operations](gettok-native-subscription-validation-and-operations.md) | Focused acceptance scenarios, sandbox evidence, pilot, upstream maintenance, restore and future migration |
| [Decisions and estimates](gettok-native-subscription-decisions-and-estimates.md) | Ranked alternatives, unresolved commercial choices, non-overlapping LOC estimates and review evidence |

The [broader Shared Billing plan](shared-billing-flexprice-implementation-plan.md)
continues to describe the controlled Flexprice and universal Commerce work.
Its remaining phases are not prerequisites for this launch. The implemented
host shadow remains useful observation/recovery infrastructure; enabling its
external dispatch is not required to buy or consume a native GetTok subscription.

## 2. Selected scope, recommendations and exclusions

### 2.1. Owner-selected product requirements

| Requirement | First-release interpretation | Evidence needed |
| --- | --- | --- |
| Integrate Agent Teams immediately | Existing Desktop is the first consumer | Real packaged Desktop using the candidate GetTok server |
| Reuse GetTok subscriptions | Native GetTok payer, plan, subscription and accounting | Existing and newly paid subscriptions retain correct funding |
| Convenient login | Browser login plus explicit, narrowly scoped Desktop authorization | Fresh login, existing SSO, cancellation, refresh and revocation |
| Keys are invisible to the customer | Application creates and manages owned runtime credentials; no key field, secret copying, URL setup or per-agent key assignment | Login reaches usable lead/teammate execution; lost response, restart and account switch do not orphan spend authority |
| Native GetTok presentation | Same subscription card on Dashboard/Settings, compact header quota ring and GetTok first in the existing provider/model picker | Shared state, exact named-window amount/denominator, hover/focus tooltip, mixed choices and distinct stale/exhausted/expired states |
| Shared use in the owner's projects | Different authorized agent keys can consume one GetTok subscription | Two teams/projects share the same allowance without issuing extra grants |
| Mixed connections within one team | Each selected teammate can use GetTok while others retain an existing supported connection; lead is explicit | Mixed launch, model selection, source attribution and no automatic paid fallback |
| Models supplied through GetTok | Show the permitted GetTok catalog; DeepInfra is the first internal upstream | Actual model/protocol, streaming, tools, usage and pricing path; a catalog entry alone is insufficient |
| Reuse usage statistics and separate GetTok | Native GetTok reports plus existing Desktop Usage with All / GetTok / Other filtering | Persisted historical source classification; consistent days/models/teams/agents and totals without double-counting; exact task/project charging is not inferred |
| Automatic, understandable Usage | Existing binding registers the source; existing refresh observes it without manual setup | First refresh, bind during refresh, restart/offline, partial data and late correction; subscription balance and attributed history have explicit scope |
| Use our Universal SDK route | Service profile for both TS/Go network boundaries; embedded profile for the reused Payments library | Owned contract, actual artifact, native generation/check/pack where applicable and real client calls; no copied shared checker or parallel API |
| Monthly allowance | One allowance for the actual paid subscription period | 28/29/30/31-day periods, late completions and renewal boundaries |
| Paddle is required | Native GetTok payment integration with automatic recurring collection | Sandbox purchase, renewal, failure, cancellation and recovery |
| Reuse the existing billing portal | Existing GetTok purchase/subscription/order UI with necessary Paddle additions | Purchase, next renewal, payment management and cancellation |
| Keep first delivery small | Focused integration and E2E; reuse functioning native mechanisms | No duplicate ledger, universal framework or helper-by-helper test project |

The user means a GetTok inference subscription. Licensing local Agent Teams
features is not part of this request. An agent runtime member is not a new
human membership/seat. Application authorization does not invent billing
administrator authority over another person's account or organization.

### 2.2. Recommended first commercial profile

Q4-A's customer protection is owner-selected. The remaining pricing, renewal,
refund and operator-exposure values below are proposed defaults for owner review:

- One first qualified monthly plan in one declared checkout currency/tax profile;
  the existing catalog can later host a small family of the same kind. Automatic
  switching/proration between plans is separately estimated, not implied here.
- One explicitly selected GetTok payer and eligible subscription per connection.
- A fixed recurring price with one allowance per confirmed paid period.
- Unused allowance expires at that period's end; rollover and pooling unused
  allowance across periods are excluded from this recommended first profile.
- **Selected:** no automatic extra card charge or customer wallet debit for
  uncovered usage under this new subscription-only profile.
  Uncovered in-flight excess is not automatically taken from a positive wallet
  either; customer coverage and operator-covered cost remain explicit.
- New requests stop when the selected allowance is unavailable or exhausted.
- Already admitted work retains its original payer, period and coverage policy.
- Any operator-funded in-flight excess has measured per-request/concurrency
  bounds; an unbounded model/request profile is excluded from this release.
- Cancellation takes effect at the paid period end; failed renewal issues no
  paid allowance. Any trial, grace or promotional credit requires explicit terms.
- Purchase and management remain in the GetTok portal; Desktop links there.

Current native GetTok can charge ordinary in-flight excess to the wallet. The
selected no-extra-debt policy is an explicit implementation delta, not a
property inferred from `billing_mode=subscription`. It does not by itself prove
a strict upper bound on aggregate upstream cost. The decisions document
separates this policy from optional reserve-before-inference work.

One selected recurring chain is sufficient for this launch. GetTok already
allows several plans/grants and queued packs, but a successor paid month is not
another subscription choice or another simultaneous allowance. Handle existing
eligible choices accurately; do not require a customer to purchase several
subscriptions, combine their limits or switch funding automatically on exhaustion.

### 2.3. Deliberately deferred capabilities

| Deferred work | Why it is not a first-launch dependency | Reconsider when |
| --- | --- | --- |
| Universal Commerce account/catalog/coverage model | Selected inference is consumed and settled in GetTok | An independent service needs to spend the same commercial allowance |
| First partner integration | The owner explicitly deferred partners | A named partner, service and commercial arrangement exist |
| Cross-product project budget and delegated billing administration | Native payer/subscription and agent keys cover the selected use | Independent consumers need one atomic project cap or delegated account management |
| New billing frontend or Agent Teams backend | GetTok hosts auth, purchases, subscriptions and accounting | A concrete capability cannot fit the current owner boundary |
| Flexprice financial patches and qualified image | SDK-backed Paddle collection with native GetTok accounting is the proposed route | A measured rating/invoice/provider need justifies qualification |
| Public multi-language SDK and generic provider framework | Desktop needs a small typed client and existing gateway contract | An independently versioned consumer needs a maintained shared public contract |
| Arbitrary proration, bundles, mixed currency pools and marketplace payouts | None is needed for the selected monthly plan | The exact policy and financial owner are accepted and estimated |
| Strict inference pre-reservation for every protocol | Native ordinary inference does not promise this guarantee | Operator exposure cannot be bounded for the selected launch profile |
| Web/mobile and additional CLI runtime support | This delivery targets the existing Desktop gateway paths | Each target has an actual owner adapter and qualification plan |
| Commerce migration of existing balances | Native GetTok remains the financial authority | The later Commerce capability is ready for a bounded account group |

Deferred does not mean impossible. Keep state ownership suitable for evolution,
but do not add unused tables, empty packages, universal event buses, parallel
authentication stores or speculative integration hooks.

## 3. Source baseline and what exists

These are inspected source snapshots, not evidence that this proposed
integration has passed E2E. Refresh the revisions before implementation and
reconcile active related PRs without writing to another agent's branch.

| Repository | Inspected revision | Relevant state |
| --- | --- | --- |
| GetTok | `3cf5b613627c5e5ee793dd2871d2bd559d656252` | Native plans, grants, gateway billing and portal; durable host shadow merged in PR #12; no native Paddle provider in the inspected factory |
| Agent Teams Desktop | `ece8522d7768e25fcc68de63dbb96ccba68c28f6` | Gateway feature exists; inspected mappings support Claude Code, Codex and OpenCode; per-teammate key ownership and daily usage import |
| Platform | `7fcc756aa123cfce86a1396cf69c8027aa8531f8` | ADR-0011 accepted; shared billing phase plans published in PR #76 |
| Controlled Flexprice fork | `01f6124a24987c08b0fbff154a07a229f6258be4` | Source/build preparation; financial behavior unqualified for this launch |
| Payments SDK | `83d8a68fb6b65d4f745368021a374b38e9c311e0` | Implemented TypeScript/Node Paddle adapter, durable custody/reconciliation and consumer delivery; no operated HTTP host verified |
| Engineering Foundation SDK guide | `f901cfdf82031e351935da040e023197ceb8b862` | Universal SDK Service authoring and real TS/Go consumer qualification; development tooling, not a runtime payment client |

Primary evidence:

- [Native subscription model](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription.go).
- [Native payment and quota rules](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/docs/domains/payments_and_entitlements.md).
- [Native payment provider factory](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/payment/provider/factory.go).
- [Existing Desktop gateway feature](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/README.md).
- [Existing GetTok browser identity](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/identity/httpapi/central_auth.go).
- [Shared Billing module boundary](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/shared-billing/README.md).
- [Payments SDK supported profile and package boundary](https://github.com/agent-teams-ai/payments-sdk/blob/83d8a68fb6b65d4f745368021a374b38e9c311e0/README.md).
- [Existing GetTok subscription screen](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/views/user/SubscriptionsView.vue).

### 3.1. Reuse gaps to close

1. A browser session is not a Desktop bearer credential. Existing MCP OAuth
   authority is not inference/key-management authority either.
2. A configured gateway is not the requested sign-in and automatic-key UX.
   Existing GitHub login code is a pattern, not a generic GetTok SDK.
3. Fixed-duration grants and 30-day quota windows are not calendar renewals.
   Paid period, allowance reset and finalization must agree.
4. Ordinary inference can put in-flight excess onto a negative wallet. The
   selected no-extra-debt policy needs its own financial treatment.
5. The per-teammate gateway excludes the lead. The launch must explicitly
   qualify a supported lead connection through existing mechanisms.
6. Missing `model_stats` can mean empty results or failed analytics. Desktop
   must not turn unavailable evidence into zero usage.
7. `/v1/usage` is a display input, not spending authority or an account token.
8. A Paddle provider interface implementation does not supply the complete
   recurring lifecycle, paid-period grants or adverse-event recovery.
9. Our Payments SDK already supplies provider operations, custody and recovery,
   but cannot be imported as a Go library. A qualified host and Go evidence
   consumer are still required; SDK fixtures do not qualify the deployed path.
10. The existing teammate gateway selector is currently hidden in production UI.
    Returning a native GetTok choice also requires consistent logical-team to
    project-copy binding; the old manual-key selector is not the selected UX.
11. GetTok and Desktop already have analytics mechanisms, but account quota,
    per-key gateway aggregates and per-run CLI observations have different scope.
    Register the native sources and qualify their import; do not add their money
    totals twice or infer exact per-project/task charges from daily aggregates.

## 4. Ownership and integration shape

[ADR-0011](../decisions/0011-gettok-commerce-commercial-authority.md) remains
unchanged. It assigns commercial ownership to GetTok Commerce and permits a
replaceable provider. This release retains existing native GetTok accounting;
it does not claim the universal Commerce target is materialized or impose its
future consumer gates on this bounded native profile.

| Owner | Responsibility | Must not become |
| --- | --- | --- |
| Existing Identity and GetTok auth | Human login, local binding, assurance and application authorization | A second user/membership registry in Desktop or Platform |
| GetTok native billing | Payer, subscription/grant, allowance, usage settlement and account history | A duplicate balance beside a new Commerce ledger |
| GetTok native payment integration | Purchase terms, authenticated SDK commands, durable consumer receipts and native order/grant reconciliation | Another Paddle mutation writer or a duplicate SDK webhook/operation store |
| Payments SDK in the proposed private host | Paddle operations, verified event custody, reconciliation and durable evidence delivery | Owner of GetTok quotas, customer balances or application permissions |
| Paddle | External collection, provider transaction/subscription state and paid-period evidence | Authority for arbitrary Agent Teams features or runtime permissions |
| Desktop main process | Approved connection, secrets and owned runtime credentials | Owner of commercial balances or price/quota arithmetic |
| Desktop presentation | Account/plan/status/usage and portal navigation | A privileged client holding merchant secrets |
| Existing gateway/runtime feature | CLI launch mappings, attribution and execution lifecycle | A new execution runtime named GetTok |
| Platform | Plan coordination and later product-policy integration | A native subscription store or temporary common administration system |

Management owns common administration under the
[organization direction](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/ecosystem-vision.md#management-and-shared-administration).
Consume existing qualified identity/account authority; do not count future
Management contracts, SDKs or UI as implemented reuse. Missing shared
administration is not filled with a temporary Platform copy.

Under the recommended Q10-A route, the Payments SDK host is the sole mutation
owner for the selected Paddle merchant/environment objects. GetTok consumes its
evidence and remains the only native allowance/settlement owner. A direct Go
Paddle implementation is an alternative, never a parallel writer or payment
fallback. A future provider change requires explicit custody transfer.

This recommendation corrects the earlier blanket exclusion of a payment runtime:
reusing the TypeScript SDK adds one small private process/container and an
authenticated versioned boundary. It requires no separate Agent Teams commercial
backend, new public service, new repository, billing frontend or second ledger.
It may share the existing deployment infrastructure; its host/build/lifecycle
work is counted and must be qualified rather than called a ready hosted API.

## 5. Customer journeys

### 5.1. Existing subscriber connects Desktop

1. Select GetTok and open the system browser to the configured trusted issuer.
2. Reuse a valid GetTok/central session or complete existing login.
3. Display the real account/payer and application permissions; approve the
   native connection without granting account-wide administration.
4. Exchange the single-use result using the reviewed native protocol. Store
   secrets only at the Desktop main-process secret boundary.
5. If there is one eligible subscription, use that choice; if several exist,
   request a subscription choice. Desktop automatically prepares the intended
   agents, including the separately admitted lead route. Keys and their binding
   are internal work, never a setup task presented to the customer.
6. Show plan, remaining allowance, paid period and management link.
7. Run a real model request; GetTok alone admits and settles its usage.

The visible card contains account, plan, available allowance, applicable period,
renewal/cancellation state and **Manage subscription**. It needs no developer
settings. Internal credentials still authorize the actual runtime requests;
native presentation does not require replacing the existing gateway protocol.

The eligible-subscription choice operates on a logical recurring chain, not
on every successive monthly grant row. Renewal must never prompt the user to
pick the next month. If multiple genuine eligible chains exist, display their
plan and scope and retain the explicit choice across restarts and renewals.

Desktop and the GetTok portal show the same subscription. Desktop handles daily
use and status; the portal handles catalog, purchase, orders and payment
management. Its current subscription screen already shows plans, dates and
used/limit windows. Paddle next-charge, cancellation and management information
are additions to that existing UI. Checking the remaining allowance must not
require opening the browser.

### 5.2. Missing or exhausted subscription

Desktop explains the state and opens the existing GetTok portal. It does not
quietly select a wallet, another subscription or another payer. The portal
presents the approved price/terms and completes checkout. A browser success
redirect is only navigation. UI waits for authoritative payment/grant state and
distinguishes delayed/pending fulfillment from paid, failed or unavailable.

Repurchase, upgrade or replacement of an exhausted recurring subscription must
follow explicit policy. Native self-revoke/queued-grant acceleration must not
shift Paddle's billing anchor or start the next paid month early.

### 5.3. Renewal, cancellation and failed payment

A subscription paid for 5 December to 5 January gets that exact allowance
interval. A confirmed subsequent payment grants the next provider-backed
interval once. Duplicate/reordered events do not replenish the first quota or
issue the next twice. Scheduled cancellation preserves valid access until its
effective end. Failed payment grants no implicitly paid month; grace, trials and
promotions require separate explicit terms.

Payment collection and GetTok's grant commit are asynchronous, so this plan does
not promise a zero-delay reset. At or after the new paid interval starts, a
matched completed payment makes the new allowance available once its native
application commits. An early advance payment does not reset the old period.
Desktop refreshes through its existing bounded status lifecycle and shows
pending fulfillment when needed, without asking the customer to reconnect or
manage credentials. Missing events are reconciled without issuing another
charge; the operational lag bound is measured during qualification.

Admitted work retains payer, grant, period and policy across renewal, logout,
key rotation and account change. Renewal affects future admission and must not
retarget old work. Account closure and security revocation keep their existing
stronger authority and runtime semantics.

### 5.4. Several projects use one purchased subscription

Several authorized keys can reference one eligible subscription of one payer.
Creating an agent/key/project does not issue another allowance. Key-level usage
remains attributable. A Desktop project tag is not a GetTok project-budget
entity or permission to spend for another account. This supports the owner's
model use across projects through GetTok; independent partner service charges
and cross-product project budgets remain deferred.

For illustration only, suppose the paid period contains 100 usage units. A lead
and teammate in project A consume 25, and agents in project B consume 15. The
same subscription then has 60 remaining. No agent, key or project receives its
own additional 100. These are example units, not a chosen price or token quota;
different model costs still follow the selected native rating policy.

### 5.5. A mixed team and the first model catalog

The user may assign GetTok to some teammates and retain another already supported
connection for others through the same existing provider/model picker. Runtime
(Claude Code, Codex or OpenCode), connection/funding and model remain distinct
internal facts; they do not require another visible Connection field. GetTok login is shared
by the installation; only the selected recipients receive its hidden managed
credentials. The lead follows its separately qualified existing connection path.

In a mixed launch, only requests actually routed through GetTok consume its
subscription. Exhaustion or an outage never silently reroutes a participant to
a different paid source. A changed connection applies to the next launch;
running work and historical attribution retain their original source.

DeepInfra is selected as the first upstream inside GetTok. Desktop reads GetTok's
authorized model catalog and keeps the DeepInfra secret server-side. Adding a
later upstream is a GetTok routing/catalog concern, subject to protocol support;
it does not automatically require another Desktop billing integration. Qualify
the actual first model/runtime combinations, including tools and streaming.

The [Desktop plan](gettok-native-subscription-desktop-integration.md) records
the hidden-selector/project-copy gap and the exact existing analytics boundaries.

### 5.6. Minimal placement and automatic Usage

The same feature-owned subscription card appears on Dashboard after the current
provider summary and in Settings → Providers. It shows plan, remaining quota
with unit, paid-until date, status and the existing GetTok management link. One
compact version in the global header shows a circular remaining-quota indicator,
using the owner's reference. Hover/focus exposes exact values and status; click
opens the existing Settings card. All presentations consume one account read
model, without independent timers or balance calculations.

The ring represents the current named paid-period allowance: remaining divided
by the positive limit of that same window. It does not mix day/week/month
remainders or use the Paddle price as denominator. A stricter exhausted daily
limit remains visible even with a positive monthly arc. Unlimited, stale,
unknown, expired and payment-pending states do not become fabricated percentages
or permission to launch. Only a committed effective renewal updates the period.

In the existing lead/member provider/model picker, GetTok is the first visually
distinguished provider entry. The same model area shows eligible models or the
sign-in action. The selected underlying runtime/model/managed binding is wired
through existing owners. First position does not silently change saved choices;
reopening and switching funding within the same runtime preserve the intended
source. There is no extra Connection field or bulk-apply action.

Sign-in from that picker returns to the same draft. Credential setup uses the
existing binding path and usage-source registration. No key, endpoint, source
configuration or statistics setup screen is required.

The existing Usage toolbar adds All / GetTok / Other. The source classification
is captured and retained at setup/launch, so GetTok remains GetTok regardless of
DeepInfra or the execution runtime. Other includes legacy unclassified records;
full named external-provider classification is conditional on actual evidence.
The filter applies consistently before existing totals/graphs are calculated,
without changing import, budget enforcement or current subscription allowance.

Complete daily/model observations replace their existing bucket; local CLI
estimates of that gateway run are not charged again. Offline or unavailable
history keeps saved values and their age. Other clients can consume the same
subscription, so Desktop history does not reconstruct its remaining allowance.

## 6. Delivery phases and parallel work

Independent lanes may proceed after their shared contract is agreed. Financial
and authorization semantics cannot be guessed differently by two contributors.
Keep one implementation PR per affected repository for this slice, unless its
owner selects another delivery shape. This assignment publishes the plan only.

### Repository handoff and order of changes

This plan covers both product repositories in one coordinated slice. Platform
contains the plan only; implementation does not add a Platform runtime.

| Implementation owner | Concrete changes and file families | Dependency and acceptance |
| --- | --- | --- |
| Desktop: 777genius/agent-teams-ai, E1 | Existing gateway-provider account/controller, custody and IPC; TeamModelSelector and lead/member binding; shared card in DashboardView/SettingsContent and ring in TabBarActions; token-usage DTO/persistence/projection/filter | Agreed GetTok Service contract; one native subscriber signs in, runs qualified lead/teammates and sees correct status/history without keys |
| GetTok: get-tok/get-tok, E2 | Existing identity/app, apikey and usage/billing readers; native client approval, managed keys, authoritative named-window status and owned TS client | Preserve native authority and scope; real installed Desktop client, expiry/revocation and lost-response recovery |
| GetTok: get-tok/get-tok, E3-A | Proposed integrations/payments-host with existing Payments SDK; Go payment client/receipt consumer; native orders and existing purchase/subscription/order portal | Private Service contract, durable custody/consumer commit, actual SDK evidence and bounded process lifecycle |
| GetTok: get-tok/get-tok, E4 and Q4-A | Native billing/payment persistence and migrations, exact paid cycles, original-period settlement, successor keys and no automatic customer overage | Real PostgreSQL concurrency/recovery plus provider qualification; retain legacy behavior outside the selected profile |

The Desktop document names its individual composition files and sequence; the
payments document names native GetTok files, host ownership and deployment
admission. Estimates assign all handwritten implementation once to these owners.
The provider filter adds bounded Desktop work; the dashboard/header design
replaces the prior UI proposal. No separate Agent Teams backend is introduced.

For Q10-A, GetTok owns the small Node host. integrations/payments-host/ is the
concrete proposed path, with an opt-in deployment overlay under existing deploy/.
N0 verifies owner policy, toolchain, package/build, lifecycle and CI before
creating it; gettok/ remains maintenance/docs/inventory, not a hidden runtime
home. Enumerate actual new paths in the existing fork-boundary inventory and
run its guard. Do not modify the existing Go/Vue stack to accommodate the host.

Payments SDK changes belong in its repository only if a required public-evidence
gap is demonstrated; reconcile its existing adoption PR. Foundation already owns
the common Service tooling. A shared REST qualification example is conditional
on a reproduced common gap, not a mandatory third product project. Neither
owner receives a duplicated SDK/checker or a new generic framework.

First agree the small auth/status and payment-evidence contracts. Desktop and
GetTok auth/status can then proceed together while the GetTok payment consumer
and paid-period work proceed in parallel on their owned paths. Join one existing
subscriber before paid purchase, then purchase/renewal before the full release
matrix. Missing merchant setup delays only its real-provider qualification.

### Phase N0 — confirm the bounded contract

1. Refresh GetTok/Desktop heads and related PRs, including runtime launch and
   native accounting work. Record the exact pair intended for qualification.
   Inspect the shared provider/model picker, managed-binding/project-copy
   resolution and persisted Usage source classification before treating E1 as
   only a visible label change.
2. Resolve initial catalog, interval semantics, overage policy, payer eligibility
   and native authorization profile. Record the first runtime/model manifest:
   exact CLI/version, isolated mode, lead/teammate role, allowed GetTok model/group,
   protocol, DeepInfra route and required streaming/tools/cancel/usage evidence.
   The OpenCode teammate path is a candidate spike; qualify the selected lead
   separately before admitting either option in the picker.
3. Inventory native APIs and lifecycle behavior. Qualify the existing Payments
   SDK against Q10-A, its small host and the Go consumer; pin exact packages,
   runtime and supported profile. Admit the GetTok-owned candidate host path,
   opt-in deployment and exact fork inventory. Compare the native Go alternative
   if that runtime cannot meet deployment constraints. Do not implement both.
4. Define the necessary durable identities, compatibility and failure results.
   Candidate routes/schema names are not public contracts until reviewed.
5. Freeze acceptance examples and disposable sandbox data with expected outcomes.
   Keep real Paddle account setup in the deferred external-input track from the
   payments document. Its absence does not stop source work or disposable
   contract/database/desktop checks; it does limit a real-provider claim.
6. Record Universal SDK adoption for both actual API owners: contract, applicable
   generator, public TS/Go facade, exact tool graph and real-client checks.
   Reconcile the SDK's existing embedded-adoption PR instead of duplicating it.

**Exit:** reviewable contracts with explicit remaining commercial decisions.
Dependent effects stay disabled until their relevant decision and test pass;
unrelated deferred Commerce/partner questions do not stop this documentation or
independently authorized engineering work.

### Phase N1 — native authorization and connection

**Owners:** GetTok auth and Desktop main/preload/presentation.

1. Add the bounded native-client authorization flow to the existing GetTok host.
2. Preserve central/local bindings, sensitive-access assurance and account
   revocation/closure; reuse established protocol machinery.
3. Implement secure storage, refresh, cancellation, switch and revocation recovery.
4. Add app-owned per-agent credential creation/recovery and immutable historical
   ownership. Add GetTok first to the existing provider/model picker, preserving
   saved selection, same-runtime funding transitions and project-copy bindings.
   Explicitly compose the selected lead route and preserve other participants'
   supported choices. Reuse bindMember's source registration and preserve the
   draft during in-picker browser sign-in; add no separate Connection field.
5. Qualify a disposable existing subscriber using actual gateway/CLI paths before
   making the test depend on external payment collection.

**Exit:** real GetTok sign-in, automatic credentials, intended agents consuming
one eligible native subscription, and bounded credential cleanup.

### Phase N2 — Paddle purchase and payment custody

**Owners:** the proposed small Payments SDK host and the native GetTok payment
application/consumer. Q10-A is the engineering recommendation; Q10-B is an
alternative implementation of E3, not another parallel lane.

1. Add configuration, authoritative price/product binding, checkout and exact
   correlation around durable native orders.
2. Compose the existing SDK operation/inbox/recovery machinery. Native orders
   retain its stable request and operation references; an unknown response never
   triggers a direct-Go payment fallback or a new checkout identity.
3. Qualify raw webhook custody in the SDK host and durable versioned delivery to
   Go. GetTok acknowledges only after receipt plus native effect/held obligation
   commits; replay recovers the same result after a lost acknowledgement.
4. Reuse native fulfillment with database-enforced cycle/transaction identity.
   Check SDK public evidence against the exact price/tax/period profile and close
   any required public-contract gap; neither an envelope labelled complete nor
   the native float-based helper establishes eligibility by itself.
5. Expose the bounded SDK status/cancel/management actions and retain its adverse
   observations. First-profile refund initiation is proposed as an authorized
   provider-console action followed by reconciliation, not a new Go refund API.
6. Extend the existing portal only for necessary Paddle selection, status and
   payment-management behavior.

**Exit:** one sandbox purchase produces one native entitlement through duplicate,
lost-response and restart cases. This alone is not recurring qualification.

### Phase N3 — recurring periods and quota policy

**Owners:** native billing and payment integration in GetTok.

1. Map provider subscription/cycle to an exact paid interval and one grant;
   preserve old fixed-day/native wallet behavior outside the selected profile.
2. Align admission, display, normalization, task release and finalization with
   that interval. Cover February and 31-day periods.
3. Carry admitted payer/grant/period/policy through completion and recovery;
   late completion must not choose a new period or wallet from current time.
4. Move future key/profile selection to the next paid grant without duplicating
   allowance or rewriting historical ownership.
5. Apply renewal, cancel, failed payment and refund/dispute policy from verified
   observations. Reconcile missing/out-of-order events against provider facts.
6. Enforce selected Q4-A and retain real cost plus explicit coverage;
   prevent native administrative/self-service operations from altering immutable
   externally paid intervals or accelerating queued paid grants.

**Exit:** the actual monthly promise passes concurrency/boundary/recovery cases.
Strict aggregate operator cost caps are claimed only when separately implemented
and measured for the declared request envelope.

### Phase N4 — customer experience and usage compatibility

**Owners:** existing Desktop feature and GetTok portal/API.

1. Complete connected/no-plan/expired/exhausted/payment-pending/error states and
   portal navigation without exposing credentials to presentation.
2. Distinguish subscription allowance from key limits, funding from transport
   labels, and unknown/stale data from zero usage.
3. Fix the demonstrated empty-versus-failed analytics contract and qualify
   UTC/day finalization and late repairs against actual GetTok behavior.
4. Verify eligible models, subscription choice, agent lifecycle, lead, restart,
   account switch, mixed-provider teams and unaffected provider settings. Use
   the GetTok catalog and qualify the initial DeepInfra routes behind it.
5. Reuse each host's existing accessibility and localization patterns.
6. Register and retain native GetTok source classification in existing Usage
   facts/persistence. Add All/GetTok/Other before daily/model/team/member
   projection, including runs and synthetic gateway aggregates. Verify unchanged
   bucket identity, totals, budget enforcement and old unclassified history;
   keep unsupported exact task/project attribution explicit.
7. Wire initial binding, foreground/completion observation and the existing main
   tick to coalesced refresh, including a trailing pass for a changed source.
   Qualify retained history, partial coverage and bounded repair within available
   retention coverage;
   one failed source must not zero or hide healthy sources.
8. Mount the shared card on Dashboard/Settings and compact ring once in the
   global header. Verify named-window denominator, extra-window restrictions,
   hover/focus/click and stale/unlimited states. Qualify the existing GetTok-first
   picker and Usage filter on compact widths. Model sync changes no funding.

**Exit:** a customer completes login, purchase, use, exhaustion, renewal and
cancellation with truthful status and no manual key manipulation.

### Phase N5 — E2E, upstream compatibility and pilot

1. Execute the validation matrix on exact candidate GetTok/Desktop builds,
   real PostgreSQL, real browser/Desktop and the selected Paddle sandbox.
2. Demonstrate financial outcomes and recovery, not merely HTTP success,
   replayed mock events or an unrelated passing login workflow.
3. Validate fresh install, upgrade with representative existing data, legacy
   billing regressions and genuine Ent/Wire regeneration.
4. Inspect upstream deltas and shared-file changes. Use a disposable sync branch
   when a newer upstream is being qualified; retain a semantic conflict record.
5. Set pilot scope, model/cost/concurrency bounds, metrics and numerical stop
   rules. Provider account readiness and real deployment configuration are
   separate from source CI evidence.
6. Enable a small authorized group after applicable gates; preserve evidence
   and verify deployed purchase/use/renewal/recovery behavior.

**Exit:** the declared profile is qualified and its pilot evidence is recorded.
Code merged, sandbox qualified and production enabled remain separate statuses.

### Parallel lanes and dependencies

| Lane | Work after N0 | Shared prerequisite |
| --- | --- | --- |
| Authorization and connection | N1 and connection UI | Native grant and owned-key contract |
| Paddle operations | N2 with disposable fixtures | Catalog, connection and order identity |
| Paid-period accounting | N3 against persisted observations | Interval/overage policy and provider facts |
| Usage/status presentation | N4 against candidate APIs | Empty, stale, unknown and funding semantics |
| Qualification and upstream review | Prepare from N0; execute N5 on joined candidates | Exact producer/consumer revisions and independent expectations |

Continue independent review/work while CI runs. Push authorized implementation
commits promptly, inspect exact-head checks and fix failures. Queued/skipped is
not PASS; repeat expensive checks only for an affected-input reason or required
gate. Do not change protections to shorten delivery.

## 7. Compatibility and later evolution

Use explicit semantics for externally paid intervals and funding policy. Do not
branch domain code on an Agent Teams brand string. Keep Paddle transport in its
adapter, preserve the Go/Vue stack and use admitted TypeScript/toolchains for
changed JavaScript-runtime code. Preserve existing runtime composition.

Maintain a small inventory of changed upstream files and why each change is
needed. Add uniquely named migrations without rewriting applied ones. Generate
Ent/Wire from their sources. Line count and a clean merge do not prove low
maintenance cost; review auth, billing and recovery semantics on each sync.

Future Commerce can reuse stable payer/subscription/period/payment references
and retained financial evidence. It may first serve new accounts while native
billing serves others. An active shared pool moves with all consumers and
unresolved obligations, under one writer, after dry-run and per-account
reconciliation. See the
[validation and migration plan](gettok-native-subscription-validation-and-operations.md).

## 8. Completion criteria

The implementation is complete for its declared profile only when:

- The customer completes the chosen journey without manual keys.
- Intended agents and lead use the selected subscription through GetTok.
- One confirmed paid month grants one matching allowance; duplicate observations
  and restart cannot create another payment, grant or debit.
- Unpaid/expired/exhausted states close affected new admission without silently
  changing funding source.
- In-flight work, late completion and adverse events preserve original identity
  and reconcile to the declared financial result.
- Real cost, customer coverage, held/unknown operations and failed analytics
  remain visible; uncertainty is not displayed as success or zero.
- Credential revocation, account switching and cross-account rejection pass.
- Native gates, affected E2E and required Paddle sandbox scenarios pass on the
  exact joined candidates, with unsupported cases named explicitly.
- Existing billing and unrelated providers retain their established behavior.
- Rollout/restore/rollback have owners, scoped configuration and observed
  evidence appropriate to the claimed deployment state.

This documentation PR can be complete before these runtime conditions are
implemented. Its deliverable is the reviewed plan, coherent navigation, explicit
decisions and a verifiable Draft PR; it does not mark a product release ready.
