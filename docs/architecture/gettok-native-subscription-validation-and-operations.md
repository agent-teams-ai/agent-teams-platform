---
id: architecture.gettok-native-subscription-validation-and-operations
type: architecture
status: proposed
owner: architecture/integration
summary: Focused end-to-end qualification, rollout, upstream maintenance and later Commerce migration for the native launch.
related:
  - architecture.gettok-native-subscription-launch-plan
  - architecture.gettok-native-subscription-payments
  - architecture.gettok-native-subscription-desktop-integration
  - architecture.gettok-native-subscription-decisions-and-estimates
  - architecture.shared-billing-phase-3-rollout-operations
---

# GetTok Native Subscription Validation and Operations

**Status: proposed acceptance and operating plan.** These scenarios are future
implementation requirements. None is claimed as executed billing E2E by this
documentation PR. Historical Identity or host-shadow tests do not establish
Desktop subscription or Paddle recurring qualification.

Read the [launch plan](gettok-native-subscription-launch-plan.md) for scope,
[payments](gettok-native-subscription-payments.md) for financial semantics,
[Desktop integration](gettok-native-subscription-desktop-integration.md) for
credential/UX contracts and [decisions](gettok-native-subscription-decisions-and-estimates.md)
for unaccepted policies, estimates and the actual documentation-review record.

## 1. Evidence levels and claims

| Level | Required evidence | Does not prove |
| --- | --- | --- |
| Source inspected | Immutable links and identified reuse/gaps | Correctness of unimplemented behavior |
| Plan reviewed | Ownership, failure cases, estimates and real review findings | Product E2E or acceptance of proposed commercial policy |
| Native integration | Candidate PostgreSQL/host and independent expected financial/credential results | Paddle API or packaged Desktop behavior |
| Paddle sandbox | Real checkout, transactions and lifecycle on the exact adapter/configuration | Production readiness or all payment methods |
| Joined Desktop E2E | Candidate Desktop, GetTok, identity and real gateway/runtime paths | Unsupported CLI, web/mobile or production deployment |
| Pilot deployed | Named scope, artifact/configuration IDs, operational evidence and stop rules | General availability or arbitrary scale |

Record producer/consumer SHAs, actual artifacts, DB schema, provider API/SDK,
environment, relevant time/seed, commands and observed outcomes. Retain needed
provider and financial references in restricted test evidence. Never publish
secrets, cookies, card data, customer prompts or unrestricted webhook payloads.

Use PASS, FAIL, RUNNING, QUEUED, NOT RUN and NOT APPLICABLE deliberately.
Skipped work needs an affected-input reason; it is not executed evidence.
Keep exact-run results on the PR/release record rather than changing source
merely to repeat a moving CI state.

## 2. Smallest meaningful environment and oracle

Reuse existing PostgreSQL/host fixtures, gateway stubs, browser identity and
Desktop Electron/CLI harnesses. Add missing boundaries and independent outcomes;
do not build another test runner or unit-test every mapper and UI helper.

Required disposable fixtures:

- Two distinct GetTok users/payers with separate subscriptions and credentials.
- One subscriber with two Desktop teams/projects and separate agent keys,
  including the explicitly configured lead.
- No-plan, exhausted, expired and pending grants; a funded wallet control to
  detect unintended fallback from the subscription-only profile.
- Existing fixed-day and wallet-only accounts that remain outside the new policy.
- Distinct Paddle connection/environment namespaces in fixtures and at least
  one actual approved sandbox connection for provider qualification.
- Admitted models with known pricing and enforceable input/output/duration and
  server-side concurrency bounds.
- Task holds, late completions, refund/dispute evidence and durable operation/
  inbox state that spans restart and restore.
- Under Q10-A, the exact SDK build/private host and Go consumer, with independent
  stored producer delivery and native receipts, plus lost-ACK and host-outage cases.
- A mixed team, one logical team with two project copies, multiple native plan
  chains including queued successor packs, and an explicit first DeepInfra
  model/protocol profile behind GetTok. No unverified vendor-wide model promise.

For each financial case inspect durable order, external transaction, period,
grant, customer coverage, wallet delta and actual provider cost. Expected values
come from fixture terms, not the same reducer under test. Assert no second effect.
Credential tests inspect ownership and actual rejection, not just UI labels.
Usage tests compare retained facts and projections; do not manufacture expected
historical usage from today's price.

Mocked events support deterministic fault injection but do not replace real
Paddle validation of signatures, correlation and lifecycle. Use disposable
systems and approved test identities. No production customer keys or real paid
mutations are authorized by this documentation PR.

## 3. Authorization and credential acceptance

| ID | Scenario | Required outcome |
| --- | --- | --- |
| A01 | Fresh browser login/native approval | Intended account authorizes the registered app; no key field, copying, URL configuration or per-agent key assignment in the native flow |
| A02 | Existing central SSO or supported local login | Existing binding and authority preserved; no email-based merge |
| A03 | Deny, cancel, close browser or timeout | No stale connection is published; pre-issuance denial creates no usable grant, while possibly committed issuance remains pending until reconciled, revoked or expired by its declared recovery path |
| A04 | Replayed result or wrong client/callback/proof | No extra credential; no weaker cookie fallback |
| A05 | Insufficient assurance, including idempotent replay | Existing sensitive-access policy rejects key management |
| A06 | Key creation response lost, then restart | Recover the original owned operation or retire it safely; no unbounded orphan keys |
| A07 | Rebind one key fingerprint to another teammate | Immutable historical ownership rejects retargeting |
| A08 | Switch payer A to B | New work uses newly authorized keys; accepted work/history stays with A |
| A09 | Revoke app or close account | New affected use rejected within declared propagation bounds |
| A10 | Logout offline | Local removal is distinct from pending remote revocation of issued keys |
| A11 | Refresh response lost, rotated or revoked token | Protocol recovery cannot restore revoked authority |
| A12 | Cross-app/account owned-key request | Reject unauthorized scope without leaking another account's resources |
| A13 | Secure credential backend unavailable | Declared failure policy; no silent plain-text storage |
| A14 | Lead and teammate run together | Both use intended GetTok routes and attribution |
| A15 | Inference grant expired or exhausted | Authorized account-status read and portal navigation still work |
| A16 | Generic renderer secret-reveal path | New credentials remain protected through all applicable existing paths |
| A17 | Restore a backup from before a completed application/key revoke | Restored grant, refresh and key state cannot restore revoked spending authority; reconcile native authority or invalidate and require fresh authorization |
| A18 | Installed TypeScript GetTok client calls the disposable Go native-app API | Owned Service contract preserves exact IDs/amounts, absent/unlimited/unavailable, scope and typed refusal; main retains credentials and Foundation remains development-only |

These are bounded contract tests in owned disposable systems. They do not
authorize unrelated intrusion testing or relaxation of a credential policy.

## 4. Payment and subscription lifecycle acceptance

Each assertion concerns persisted financial facts and provider evidence. A
checkout screen, HTTP success or a webhook fixture alone cannot prove it.

| ID | Scenario | Required independent observation |
| --- | --- | --- |
| P01 | Initial recurring purchase in Paddle sandbox | One external transaction maps to one local order and one paid-period grant |
| P02 | Browser returns before the payment webhook | UI remains pending; redirect parameters do not activate allowance |
| P03 | Same provider event is delivered repeatedly | One durable inbox identity, repeatable processing and one financial effect |
| P04 | Reused event or operation identity has conflicting contents | Conflict is visible and held; existing accepted facts are not overwritten |
| P05 | Valid event arrives before its local order is known | Persist before acknowledgement; reconcile the missing relationship |
| P06 | Wrong signature, connection or environment | No business mutation or cross-environment correlation |
| P07 | Checkout-create response is lost | Unknown outcome is retained; no blind second payable checkout |
| P08 | Provider succeeds but local finalization commit fails | Recover the existing operation and grant once |
| P09 | Payment row exists but entitlement finalization is incomplete | Resume unfinished stages; payment-row existence is not completion |
| P10 | Two workers/SDK host instances in one stable namespace process the same event or renewal | Database identities and receipt/ACK boundaries prevent two grants; a crash after consumer commit does not authorize another collection |
| P11 | An expired worker returns after another attempt | Attempt fencing prevents stale state changes |
| P12 | Price, product, payer, currency, amount or tax evidence differs | Hold for reconciliation; do not silently reinterpret the order |
| P13 | Unsupported amount scale or range | Reject or hold before lossy numeric conversion |
| P14 | Successful monthly renewal | Exactly one grant for the confirmed charged period and agreed allowance; it is usable only after native commit and the interval start, and Desktop refreshes without sign-in or key replacement |
| P15 | Transaction is merely created or billed; subscription updated | No paid allowance until qualifying payment evidence exists |
| P16 | Renewal fails or remains unknown | Apply the selected past-due policy; no fabricated paid month or extra charge |
| P17 | Cancellation is scheduled at period end | Keep paid access through the paid end; older events cannot restore renewal |
| P18 | Refund succeeds externally but its local commit fails | Reconcile the same refund; do not submit another refund on recovery |
| P19 | Refund or dispute concerns an older paid period | Preserve incurred usage and later periods; apply the explicit adjustment policy |
| P20 | Events arrive late, out of order, or with a missing predecessor | Resolve from authoritative current and historical facts, not arrival order alone |
| P21 | Provider service is unavailable | Bound retries and expose uncertainty; accepted local evidence remains recoverable |
| P22 | Customer changes the subscription through the provider portal | Server processes the lifecycle while Desktop is closed |
| P23 | Several events or connection aliases describe the same external transaction | One canonical merchant/environment transaction binding funds one native payment/cycle; credential rotation does not create another financial identity |
| P24 | SDK evidence delivery response is lost after the Go consumer commits | Replay of the same message ID/digest returns the retained receipt; no second grant and no acknowledgement before receipt plus effect/held obligation commits |
| P25 | SDK evidence lacks a paid line period, has adverse flags or uses an unsupported schema | GetTok retains a held obligation; a complete envelope or current subscription period alone cannot authorize allowance |
| P26 | SDK host restarts or is unavailable while native GetTok is running | Existing paid usage follows native availability; new payment work stays recoverable and pending, with no direct-Go Paddle fallback |
| P27 | Provider management link is requested for one visible subscription | Account-wide customer authority is established or the broad link is denied in favor of a narrower supported action |
| P28 | GetTok backup predates a consumer commit already ACKed by the SDK, or SDK backup predates GetTok | Reconcile both watermarks through qualified retained evidence/public recovery; ACK alone cannot prove a restored grant exists, and replay cannot duplicate a surviving grant |
| P29 | Actual Go client calls the disposable TypeScript host | One owned wire contract preserves exact money, supported revisions, absence, scope and typed failure/unknown states; Foundation and source aliases are not production runtime dependencies |
| P30 | More host instances or overlapping rollout workers are admitted | Recorded total provider-call and database budgets cover the actual count; a per-process mutation limit is not represented as a fleet limit |
| P31 | Paddle account setup is deferred | Independent auth/UI/native-grant/contract/database work remains runnable; real checkout is inactive and fixture success is not reported as real-provider qualification |
| P32 | New service facade maps the existing Payments public roles | Buyer-scoped reads/commands and worker capabilities remain distinct; existing evidence identity/digest and mutation-retry ownership survive TS/Go transport |

The first profile must define which adjustments it supports automatically. An
unexpected price change, partial refund or dispute is not dropped merely because
it is outside the first UI. It enters the durable reconciliation path and follows
the documented restricted/manual policy. General automatic allocation of every
possible partial refund is outside the baseline unless explicitly selected.

## 5. Paid periods, quota and late work

| ID | Scenario | Required independent observation |
| --- | --- | --- |
| Q01 | Months of 28, 29, 30 and 31 days | Grant follows the exact confirmed paid interval; legacy fixed windows remain unchanged |
| Q02 | Renewal occurs away from midnight or across a time-zone boundary | No early reset, missing day or extension from a display-zone conversion |
| Q03 | Daily, weekly and paid-period limits overlap | Applicable constraints are evaluated together; remaining amounts are not added |
| Q04 | Different projects and owned keys share the eligible payer | They consume the same applicable grant and preserve key attribution |
| Q05 | Subscription allowance is exhausted but wallet funds exist | The selected new profile follows its explicit funding policy, without accidental fallback |
| Q06 | Concurrent inference requests consume the last allowance | Actual cost, customer coverage and any permitted exposure remain explainable |
| Q07 | Owner-selected no-extra-debt profile handles uncovered excess | No automatic extra card charge or customer wallet debit, including a positive wallet; operator-covered cost is retained and bounded |
| Q08 | Existing accounts use legacy funding policies | Their established wallet and subscription behavior is preserved |
| Q09 | A request completes after its admitted paid period expires | Settlement refers to the original period; expiry does not redirect it to the wallet |
| Q10 | A request spans renewal | Its cost is neither duplicated nor silently charged to a newer paid period |
| Q11 | A held task is released on day 31 | Release references the correct period, without a hard-coded 30-day boundary |
| Q12 | Cancellation or partial completion occurs after period end | Correct original obligation is adjusted; newer allowance is not credited by mistake |
| Q13 | The same renewal is processed twice | Existing usage is not reset and allowance is not issued again |
| Q14 | A paid successor grant exists before its start and Desktop is offline | It stays inactive until its interval; GetTok performs the verified handoff without Desktop, and a later stale client update cannot restore the old grant or choose an unpaid successor |
| Q15 | Payment evidence arrives after its charged period began | Use its actual period, not webhook receipt time as a new start |
| Q16 | Self-revoke, admin extension/reset or queued-grant acceleration is attempted | Externally paid intervals cannot be moved or reissued through generic native operations |
| Q17 | Existing native grant overlaps a new recurring checkout | Apply an explicit coexistence or replacement rule, without accidental double allowance |
| Q18 | Accepted completion is retried after configuration or code changes | Retained schema, payer and period identity recover the same financial result once |
| Q19 | Unused allowance remains at renewal under the recommended no-rollover profile | It stays historical in its original period; it does not enlarge the new allowance or absorb unrelated new work |
| Q20 | Relevant server/database clocks disagree around the paid boundary | The declared time authority and tolerance govern admission/handoff; excessive uncertainty does not activate or backdate a grant |
| Q21 | Account has different native plans and several queued packs of one plan | Select the intended logical chain; pending packs and successor months are not extra current choices/allowances, and renewal does not prompt another selection |

### 5.1 Bounded operator exposure is a requirement, not a label

The owner-selected no-extra-debt policy deliberately allows a bounded operator cost
when concurrent work was admitted before the remaining allowance was settled.
It does not claim a strict aggregate reservation that the existing inference path
does not provide.

Before enabling that policy, identify the server-enforced limits on per-request
cost, request duration and admission across all keys and server replicas. Include
stale balance information, delayed settlement, price conversion and the maximum
number of requests that may enter during that delay. A Desktop limit of two
agents is not a server-wide exposure limit.

A calculation of concurrent requests multiplied by maximum request cost is valid
only if its admission bound covers every request that can be accepted before the
budget becomes authoritative again. Fast completed requests followed by further
requests against stale state can exceed that calculation. Exercise that case.

Exclude an unbounded model or execution profile from the first cohort, establish
an enforceable bound, or separately select the strict reservation option. Do not
erase real upstream costs, silently bill the customer through another wallet or
claim that focused tests establish an unimplemented hard cap.

## 6. Desktop acceptance and the combined user journey

| ID | Scenario | Required user-visible and persisted result |
| --- | --- | --- |
| D01 | First authorized sign-in | User reaches the GetTok account/plan/allowance card and usable agents with no key field, secret copying, endpoint setup or per-agent key assignment |
| D02 | Healthy new account has no usage; analytics later becomes unavailable | Show zero for confirmed empty usage and unavailable/stale for a failed query |
| D03 | Unlimited, zero, missing and key-specific limits | Show distinct states and units; do not confuse a key cap with account allowance |
| D04 | Daily buckets cross UTC, local midnight or daylight-saving changes | Label the time basis and preserve totals without duplicate imports |
| D05 | Usage is corrected after 24 hours and the original inference key has been revoked | An authorized account/client read repairs only its owned historical source without restoring spend authority; otherwise show a declared reconciliation limitation |
| D06 | Current funding changes after historical requests | Historical transport labels do not become invented historical payment sources |
| D07 | Plan restricts models or groups | Only eligible routes are advertised; server remains the admission authority |
| D08 | Desktop restarts, a key rotates or a member is removed | Resume or repair setup idempotently and preserve existing usage attribution |
| D09 | Open subscription management | Open a trusted existing GetTok/provider portal for the same authorized account/subscription; daily remaining allowance is already visible in Desktop |
| D10 | Claude, Codex and OpenCode supported runtime paths | Qualify each intended launch path with the intended payer and credentials |
| D11 | Gemini or a Web-only route is unsupported | Do not advertise unqualified coverage or silently substitute a different provider |
| D12 | Another provider was already configured | Its existing behavior and saved configuration are preserved |
| D13 | Lead and teammates execute and then cancel | Correct keys, payer, history and cleanup apply to every intended participant |
| D14 | Native setup partially completes or remote revocation is pending | Show recoverable status; do not claim account-wide logout from local deletion alone |
| D15 | Renewal completes while Desktop is running or closed | On its next successful bounded refresh, show the effective committed period/allowance without reconnecting; show pending fulfillment during a delay rather than inventing a reset |
| D16 | One teammate uses GetTok, another its existing connection and lead its selected route | Correct isolated credentials/model/funding for each; only GetTok-routed work consumes its subscription |
| D17 | Connection changes, or GetTok exhausts/fails during a mixed run | Existing run/source remains attributable; settings affect the next launch and no automatic paid-provider fallback occurs |
| D18 | A logical team launches in two project copies | Restored native selector resolves the intended binding through the existing team resolver without changing immutable source/credential ownership |
| D19 | GetTok catalog exposes the first DeepInfra model set | Actual runtime/protocol, streaming, tool call, cancellation, usage and pricing pass for the declared combinations; unknown/unavailable models are not invented or silently replaced |
| D20 | Existing Usage refresh sees native CLI work and managed GetTok sources | Sources register automatically; daily/model/team/member projections update once, without adding the same gateway run's CLI estimate again or claiming exact task/project cost |
| D21 | Sign in from Dashboard/Settings and the existing GetTok provider/model picker | Same account flow/read model; draft/focus survive browser return, cancellation and section switch; no native key/URL/source fields |
| D22 | GetTok is first in the existing picker; select it, reopen, switch back within the same runtime, sync models and cancel/save | List order changes no saved source; active tab/row restore from managed binding; returning to an ordinary provider clears GetTok funding even with unchanged runtimeId; model sync changes no funding |
| D23 | Bind a new source during an existing refresh; keep Usage closed with no active budget rules | Existing main lifecycle observes the new source through one trailing pass and bounded ticks; reopening/restart needs no manual statistics setup |
| D24 | Complete bucket changes 3 to 5; a later response is empty, failed or outside retention | One bucket becomes 5, never 8; only complete available success may zero absent models; failed/unavailable history retains old values and coverage state |
| D25 | Switch account during refresh or let one retained source fail | Old responses cannot update the new subscription card; history retains its owner and healthy sources remain visible with correct freshness |
| D26 | Rotate/revoke a key, renew without rotation and receive late usage for an old source | Source identity changes only when required; authorized history repair preserves old buckets and never re-enables a spend key |
| D27 | Inspect Dashboard/Settings, header, existing lead/member picker and Usage on compact widths, multiple panes and keyboard navigation | One shared status, header rendered once with no-drag/focus/hit area, hover/focus tooltip and click to Settings; GetTok-first existing picker, long-name handling and no extra Connection/bulk UI |
| D28 | Monthly allowance is positive while a daily window is exhausted | Ring shows remaining divided by the same paid-window limit; status shows the actual daily restriction; no ready claim from a positive monthly arc |
| D29 | Unlimited, invalid denominator, stale data, expiry and pending/early renewal | Explicit states without fabricated percentage; only committed effective renewal updates the ring; all status surfaces agree |
| D30 | Same model through GetTok and a direct provider; several runtimes through GetTok | Captured connection class distinguishes funding independently of model/CLI; All/GetTok/Other affects all applicable totals and charts consistently |
| D31 | Persist classification, restart, rotate keys, switch accounts/connections and load legacy records | Original source classification survives roundtrip and history is not relabeled; unknown legacy rows remain Other/unclassified; bucket identity is unchanged |
| D32 | Filter a mixture of real runs and synthetic gateway daily aggregates | Both run/event paths filter before projection; gateway rows survive without a real run join; compatible additive totals partition once |
| D33 | Change provider/date/team filters with active budgets and a selected subscription | Filters change only historical view; importer, ledger, budget enforcement, future source and current subscription ring remain unchanged |

The combined launch journey uses the relevant A, P, Q and D cases together:
sign in, select an eligible native plan in the existing portal, complete payment,
observe the grant in Desktop, run lead and teammates through GetTok, verify
consumption, process a renewal, exhaust or expire access, and return to the
portal. Run it with a real database and Paddle sandbox alongside controlled fault
injection. Mocked provider callbacks are useful for deterministic failures but
cannot replace provider qualification.

## 7. Ten implementation review rounds

These are future implementation gates, not tests already passed by this
documentation PR. Each round records the exact revision, a falsifying scenario,
findings, fixes and the focused recheck that closes each finding. Combine
related test execution when it proves several invariants; do not rerun a full
suite ten times merely to populate a table.

| Round | Review boundary | Evidence required before closing it |
| --- | --- | --- |
| 1 | Scope, reuse and ownership | One financial owner; reused paths and explicit excluded capabilities; no second backend added by assumption |
| 2 | Native authorization | Browser/native distinction, issuer/client/account scope, callback binding, rotation and assurance rechecks |
| 3 | Managed keys and lead lifecycle | Durable setup identity, per-member ownership, lead coverage, account switch and incomplete revocation |
| 4 | Payment intent and correlation | Persisted immutable commercial terms, provider/environment identity, exact amounts and bounded unknown outcomes |
| 5 | Durable inbox and finalization | Verified persistence before acknowledgement, deduplication, crash recovery, staged completion and fencing |
| 6 | Calendar periods and recurring lifecycle | Successful-payment evidence, 28/29/30/31-day intervals, cancellation and failed-renewal policy |
| 7 | Concurrency, late work and excess cost | Original-period settlement, old holds/releases, shared-payer concurrency and the selected exposure policy |
| 8 | Adverse events and recovery | Refund/dispute behavior, missing events, backup older than an external effect and replay without duplication |
| 9 | Desktop truth and upstream compatibility | Shared card/ring semantics, GetTok-first picker transitions, retained provider filtering, stale analytics, qualified runtime paths, legacy behavior and exact fork-boundary inventory |
| 10 | Combined E2E and launch claim | End-to-end evidence for the selected cohort, numeric operational limits, rollback readiness and honest release scope |

An independent agent review may identify defects and improve the plan or code.
It is not a GitHub `APPROVED` review and cannot replace required repository
approval or checks. Preserve branch protections and existing required checks.

## 8. Verification strategy and CI

### 8.1 Reuse the existing harness

For GetTok, inspect the current Makefile and CI at the implementation revision
before selecting commands. Reuse native Go tests, database integration suites,
architecture and fork-boundary checks, generated Ent/Wire verification, formatting,
frontend tests and build gates. Existing commands such as `make test-go` and
`make test-integration` are harness entrypoints, not evidence that the scenarios
in this plan already exist.

For Desktop, use its current repository scripts and existing gateway, secure
storage, IPC and runtime test fixtures. Verify the packaged native callback path
in addition to unit fixtures where packaging affects authorization. Do not invent
a parallel runner or a second native gateway abstraction merely for this feature.

Use targeted unit tests for pure interval boundaries, canonical identities and
state-reducer invariants when they catch a concrete failure cheaply. Use real
database tests for uniqueness, competing workers, transaction rollback, fencing
and financial recovery. Use browser/packaged-client and provider-sandbox tests
for the user journey and external protocol. Avoid duplicating implementation
line by line in unit tests or rewriting tests for existing unchanged helpers.

### 8.2 Evidence tied to the tested revision

Record the repository commit, dependency lock, schema version, provider
environment, selected product/price references and relevant configuration for a
qualification result. Keep secrets and live customer data out of evidence files.
Queued, skipped, cancelled or obsolete-head jobs are not passes. A retry must
identify why the failed result was environmental or which change addressed it.

While CI runs, continue independent documentation, review and bounded local
verification. Repeat expensive suites only for a concrete uncovered risk, an
implementation change affecting their boundary, or an existing required gate.
Do not disable assertions or checks to obtain a green run.

### 8.3 Universal SDK adoption and developer journey

Use the existing Foundation Service authoring route for the GetTok-owned TS
client and payment-host Go client. Preserve the Payments library's embedded
profile and reconcile its existing adoption PR. Map each actual SDK's native
generate/check/pack commands without introducing a task runner or empty
generation phase. Generated-file equality, wire compatibility, executed client
behavior and released/adopted artifacts are separate evidence.

Run A18 and P29/P32 with actual packaged/native clients outside source aliases
and real disposable Go/TS hosts. Exercise the success/refusal path documented
for the developer, applicable exact values and absence, cancellation and
unknown-outcome behavior. Preserve the existing SDK consumer's commit-before-ACK
tests; copying them into every facade is unnecessary. Foundation must not appear
in the runtime dependency closure.

If the same REST authoring gap is reproduced by both clients, route only that
shared mechanism/example to Foundation. Ordinary owner contract, facade,
authentication and financial policy remain in their SDK owners. An optional
shared REST example, unrelated toolchain migration or deferred Paddle account
setup must not suspend independent product integration.

The focused test estimates assume this harness reuse. If the required native
authorization, provider simulator or paid-period fixtures cannot be reused,
record that finding and revise the estimate instead of deleting acceptance cases.

## 9. Deployment readiness and first cohort

### 9.1 Required launch manifest

The implementation owner produces a small reviewed manifest, stored using
existing operational conventions, with:

1. Exact GetTok and Desktop revisions/artifacts, migration versions and supported
   client versions; for Q10-A, the SDK package build, private host and evidence
   contract versions, schema ownership and both recovery watermarks.
2. Native client registration, issuer, permitted callback destinations, granted
   capabilities and revocation behavior.
3. Paddle merchant, connection and environment; server-side product/price mapping;
   currency/tax comparison rules and secret references.
4. Published commercial terms: allowance units, paid-period meaning, renewal,
   cancellation, failed payment, refund/dispute and coexistence with older grants.
5. Allowed runtime/model profiles and enforceable cost, duration and admission
   bounds for the chosen funding policy.
6. Named initial accounts and the operator responsible for held work, financial
   reconciliation and customer corrections.
7. Numerical limits for unknown operations, inbox age, grant discrepancies,
   operator-covered cost, revocation backlog and reconciliation delay.
8. Backup and restore evidence, retained provider correlation, and stop/rollback
   instructions tested on the qualified build.

Values not established by this proposal remain open launch inputs. Do not invent
production thresholds or present unaccepted financial terms as owner decisions.
The existing configuration system is sufficient: keep native client admission,
Paddle connection enablement and the new funding profile independently
controllable. No general feature-flag service is required.

### 9.2 Ordered activation

1. Deploy additive schema and compatible code with new financial effects
   disabled. Verify existing native customers and provider paths still work.
2. Qualify Desktop sign-in and status against existing eligible test grants.
3. Qualify purchase, renewal and adverse events in the separate Paddle sandbox.
4. Prove exact periods, late work and the selected overage/failed-renewal policy
   with the actual database and concurrency profile.
5. Configure the production connection and catalog separately from sandbox;
   inspect its mappings and secret references without producing a payment.
6. After the implementation's launch authorization and required evidence, admit
   the selected small cohort under the manifest and published terms.
7. Expand only after per-account reconciliation and operational observations
   meet the recorded thresholds.

### 9.3 External setup may follow source delivery

The [Paddle configuration track](gettok-native-subscription-payments.md#101-deferred-owner-side-paddle-configuration)
names the account, catalog, checkout, notification and live-approval inputs that
the owner may supply later. Their absence is not a reason to suspend independent
implementation, reviews, existing-subscription UX or disposable database/contract
tests. A source-complete delivery may report those external checks as not run
with exact missing inputs and a ready procedure.

It must not report real sandbox or production payment readiness from simulated
events. Keep checkout activation separately disabled until its real environment
is configured and qualified. Likewise, a synthetic DeepInfra response can test
the integration boundary but cannot qualify the actual upstream model route.
When external inputs arrive, run only the dependent remaining scenarios and
checks invalidated by changed inputs; do not restart unrelated work.

This documentation PR does not authorize those production actions. Turning off
new checkout or new inference admission must not silently abandon an already
accepted webhook, payment finalization, completion or revocation obligation.

## 10. Monitoring, stop, restore and rollback

| Observation | Why it matters | Required bounded response |
| --- | --- | --- |
| Oldest unprocessed verified event | Paid access may lag behind a real external payment | Investigate worker/reconciliation backlog; expose pending state |
| Unknown external-operation age/count | Blind retries can duplicate an external effect | Hold affected intent and reconcile; stop new affected operations at its threshold |
| Conflicting or unmapped provider identities | Connection/catalog correlation may be wrong | Quarantine affected scope; do not guess the payer |
| Grant amount or paid-period discrepancy | Native access differs from paid commercial evidence | Stop affected new grants/admission and reconcile per account |
| Wallet debit in the no-extra-debt profile | Selected funding invariant was violated | Stop that profile, preserve facts and perform explicit correction |
| Operator-covered cost and its rate | Concurrent work can exceed the paid allowance | Enforce the manifest exposure budget and stop new affected admission |
| Accepted completion or old-hold backlog | Financial results or upstream obligations remain unresolved | Recover the retained original-period work; keep it visible |
| Remote key-revocation age/count | Local logout may leave usable remote credentials | Retry through the bounded revocation path; show pending status |
| Analytics lag or import-repair backlog | Desktop may show stale usage | Display freshness and repair independently from financial authority |
| SDK delivery age and native receipt discrepancy | A confirmed payment may not yet exist as a native benefit | Reconcile producer delivery against the consumer receipt/effect; do not issue another charge |

### 10.1 Stop procedure

Stop new affected financial intents and admissions at their own boundaries. Keep
safe processing of accepted durable work enabled where possible. Retain unknown
operations and their original identity; a stop is not permission to replace or
forget them. Cancel and join workers before closing dependencies. Document how
an operator distinguishes stopped, drained, held and unknown states.

### 10.2 Restore from a backup older than an external effect

1. Fence new affected payments and grants while restoring the database.
2. Determine the restored watermark and obtain authoritative provider history
   for the missing interval in the correct connection/environment.
3. Recover original operation, customer, transaction, subscription and period
   relationships; retain conflicting or insufficient evidence as held work.
4. Reconstruct or reconcile missing inbox/order/finalization records without
   issuing a second external payment or a second allowance for the same period.
   Under Q10-A, reconcile SDK and GetTok recovery watermarks separately. Retained
   producer ACKs do not prove effects survived a consumer restore; replay or
   historical repair must use the qualified public SDK contract and native
   receipt/cycle identities. Exercise either owner's backup lagging the other.
5. Recover accepted completions and outstanding holds using their original
   payer/period identity, including obligations older than the current period.
6. Reconcile restored application approvals, refresh families and app-owned keys
   with existing Identity/native authority. Paddle cannot recover native revoke
   facts. Where revocation history is insufficient, keep affected access closed
   or invalidate the restored authority through the established owner procedure
   and require fresh authorization; an old backup must not revive a revoked key.
7. Compare transactions, grants, usage and adjustments per account and period;
   one matching global total is insufficient.
8. Resume only the reconciled scope after its operational owner reviews the
   evidence and any remaining held cases.

If the required history cannot be recovered, retain the uncertainty and use the
documented manual process. A current balance or an active subscription flag does
not reconstruct all missing financial facts.

### 10.3 Rollback boundaries

Before new external effects, disable the new entrypoints and restore compatible
configuration. After an external payment, accepted completion or issued period,
retain schema, evidence and a compatible recovery path. Do not launch an old
binary that interprets new paid-period grants as ordinary fixed-duration grants,
or silently restores wallet fallback for the new funding profile.

Separate a UI/provider-card rollback from financial rollback. Desktop can stop
offering a new login while GetTok still finishes accepted billing work. Moving
balances or entitlements back to another authority requires an explicit reverse
migration or a held state; disabling a flag is not that migration.

## 11. Upstream compatibility and maintenance

GetTok's pinned [upstream maintenance document](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/gettok/UPSTREAM.md)
is itself marked proposed. This launch follows its described sync method as a
proposed maintenance procedure; actual fork-boundary checks remain separate
executable evidence. Neither promises conflict-free future merges. Preserve
upstream ancestry and existing native
interfaces. This plan does not replace Go/Vue, change every customer's monthly
definition or introduce Agent Teams branding into core financial rules.

| Likely change area | Containment strategy | Remaining maintenance risk |
| --- | --- | --- |
| SDK host client and configuration | Thin outer adapter behind native payment boundaries; provider behavior stays in the SDK | Native wiring may overlap upstream additions; host/SDK upgrades need contract qualification |
| Recurring connection and durable evidence receipts | Native payment capability with cycle/receipt identities; SDK owns provider operations/inbox | New upstream recurring support may require convergence |
| Exact paid-period grant | Explicit source/profile and immutable period fields | Subscription allocation, cancellation and repair paths need semantic review |
| Coverage of in-flight excess cost | Explicit funding policy and recorded coverage result | Settlement changes are more sensitive than adapter-only additions |
| Native app authorization and owned keys | Existing identity authority and assurance checks with narrow client capability | Upstream authentication or key-lifecycle changes can affect the contract |
| Generated Ent/Wire and migrations | Regenerate from canonical source using pinned tools | Clean generated diffs do not prove schema compatibility |
| Desktop gateway/provider card | Reuse existing runtime and key ownership | Runtime provisioning and credential-storage changes require qualification |

### 11.1 Each upstream sync

1. Record the fork revision, upstream revision and common ancestor.
2. Inspect relevant upstream changes before an isolated genuine three-way merge.
   Follow GetTok's upstream policy: preserve upstream ancestry and the merge
   commit when integrating the sync; do not substitute a squash or rebase flow.
3. Resolve source semantics before regenerating derived files and inspect the
   migration consequences on databases containing the new paid-period records.
   Follow the existing `NNN_gettok_<description>.sql` convention, select a unique
   dependency-correct prefix and retain the names/checksums of applied migrations.
4. Run affected new invariants and existing native behavior checks. A merge
   without text conflicts can still change billing meaning.
5. Record recurring conflict areas and remove an obsolete local patch only after
   the upstream replacement satisfies the same qualified behavior.

The central estimate rates ongoing upstream difficulty at roughly **6/10** as an
engineering judgment. No measured future conflict rate is available. Isolating
the adapter limits the surface; calendar and settlement changes remain material
and must not be described as a zero-conflict integration.

## 12. Later migration to broader Commerce

The native-first route leaves the larger Commerce workstream available. It does
not implement the migration now. Stable payer, application, provider connection,
transaction, paid-period and usage identities make later reconciliation possible.
Keep these identities independent of email, display labels and client-supplied
customer references. Do not create unused tables or generic plugin frameworks
solely for hypothetical partners.

Desktop status/portal UX, approved native authorization and some provider
integration can be reused if their future contracts remain compatible. Do not
promise a percentage of reusable code or assume provider business logic can be
copied unchanged into a different financial authority.

### 12.1 Prefer a new account/product scope first

Adding a new scope with no existing obligations is substantially simpler than
moving active balances and payments. The [decision document](gettok-native-subscription-decisions-and-estimates.md)
uses **5–6/10** for a bounded future extension and **7–8/10** for migration of
active financial obligations. These are judgment scores, not measured delivery
guarantees. First validate the future contract with a real consumer.

### 12.2 If an active shared payer is moved

1. Inventory active and future paid periods, consumed allowance, balances,
   credits, refunds/disputes, unknown provider operations and outstanding holds.
2. Create an explicit identity and currency mapping manifest; do not infer
   financial identity from email or merely a matching total.
3. Dry-run account-by-account and period-by-period reconciliation against
   immutable payment and usage evidence.
4. Pause or fence the whole shared pool across all projects, keys, workers,
   plugins and other consumers. Moving only one consumer does not establish a
   single financial writer for the common allowance.
5. Drain obligations or transfer them explicitly with recoverable ownership;
   opening a new calendar period does not eliminate old in-flight work.
6. Import opening facts once under stable migration identities and verify the
   destination's accounting for historical and outstanding obligations.
7. Switch exactly one settlement authority for that scope, including background
   repair and refund paths, and resume a limited cohort.
8. Retain source evidence and reconcile after activation. A rollback must state
   how obligations return or remain held, rather than turning both writers on.

The broader [rollout and operations plan](shared-billing-phase-3-rollout-operations.md)
remains the home for implementing that later migration. The current proposal
adds neither partner account federation nor shared external-product wallets.

## 13. Checks for this documentation PR

Review metadata, navigation, relative links, exact source pins, estimate
arithmetic and scope consistency across the five documents. Confirm that
accepted ADRs, implementation, migrations, dependencies, generated files and
repository protection settings are unchanged.

The owner reference image under docs/architecture/assets is a documentation
asset, not a runtime screenshot or implemented component. Verify its relative
link and preserve it unchanged alongside the selected presentation rules.

Run permitted repository documentation and static checks against the final
documentation revision. If a required tool is blocked by a repository or central
engineering policy, record the exact tool/dependency and the unexecuted gate.
Do not upgrade unrelated dependencies, initialize a prohibited legacy compiler
or weaken a validator merely to publish this plan.

The actual documentation-review record is in
[Decisions and estimates](gettok-native-subscription-decisions-and-estimates.md#10-review-record).
It is separate from the ten future implementation rounds above. A checked plan
is not a qualified Paddle build, a working native login or a production launch.
