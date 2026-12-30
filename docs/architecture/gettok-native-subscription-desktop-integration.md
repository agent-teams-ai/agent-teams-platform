---
id: architecture.gettok-native-subscription-desktop-integration
type: architecture
status: proposed
owner: architecture/integration
summary: Native Desktop authorization, automatic agent credentials, usage presentation and existing GetTok portal integration.
---

# GetTok Native Subscription Desktop Integration

## Purpose and delivery boundary

The user selects GetTok in the existing Agent Teams Desktop application, signs
in through the system browser, and sees the native subscription allowance.
The application prepares its own inference credentials without asking the user
to copy API keys. Purchasing and managing the subscription stays in the existing
GetTok portal. GetTok remains the server that authenticates requests and charges
usage; this slice adds no Agent Teams backend.

This is a proposed implementation plan, not an implemented login protocol or
executed GetTok Desktop E2E. The [launch plan](gettok-native-subscription-launch-plan.md)
owns the product scope and sequencing. The [payments plan](gettok-native-subscription-payments.md)
owns Paddle, paid periods and settlement. The [validation and operations plan](gettok-native-subscription-validation-and-operations.md)
owns release evidence. The [decisions and estimates](gettok-native-subscription-decisions-and-estimates.md)
own unresolved alternatives and the combined estimate.

The selected consumer is `777genius/agent-teams-ai`, the existing Desktop app.
This is explicit existing-product integration, not admission of the future
`agent-teams-ai/agent-teams-frontend` architecture or a new renderer selection.
It does not implement app licensing, partner payouts, partner membership,
cross-organization delegation, a second billing portal or a general OAuth SDK.

## Source baseline and existing mechanisms

Source observations below are pinned to:

- GetTok: `3cf5b613627c5e5ee793dd2871d2bd559d656252`.
- Desktop: `ece8522d7768e25fcc68de63dbb96ccba68c28f6`.

Refresh the baseline against the actual implementation branch before editing
runtime code. A source inspection, a merged PR and an earlier test against a
different gateway are different evidence. None qualifies this new integration.

| Existing mechanism | Verified source observation | Consequence for this slice |
| --- | --- | --- |
| Desktop gateway feature | Per-teammate endpoint, credential ownership, launch mapping and usage import exist; the lead retains its existing connection | Reuse this feature and explicitly integrate the lead's existing route |
| Member provider/model picker | The existing picker is visible; the generic gateway selector is hidden and project-copy gateway binding remains a documented gap | Add GetTok first inside the existing picker and wire managed bindings; do not expose another connection field |
| Claude, Codex and OpenCode mappings | Runtime-specific environment/configuration mapping exists | Add GetTok account connection, not another execution framework |
| Credential storage | `ApiKeyService` supports encrypted storage and a secure-backend policy | Reuse its main-process custody; do not implement cryptography |
| PR Monitor sign-in | Main-owned authorization, cancellation, refresh and an isolated credential store exist for GitHub | Reuse qualified mechanisms where their contract fits; GitHub protocol code is not a GetTok SDK |
| Native key creation | GetTok derives the user from authenticated context and performs sensitive central-access checks before idempotent creation | Desktop authorization must preserve those checks |
| Native usage response | Funding metadata and optional analytics share `/v1/usage` | Separate subscription status from historical usage import |
| Native MCP OAuth | Code/PKCE and refresh machinery exists for administrator MCP grants | Do not reuse the MCP audience, administrator entitlement or grant as inference permission |

Evidence is linked in [source references](#source-references). Existing gateway
E2E uses a disposable sub2api stand; it does not establish GetTok compatibility.
The existing frontend and Management repository checkpoints likewise do not
provide a qualified replacement client SDK for this native slice.

The 2026-12-06 UX follow-up inspected the existing settings, roster and Usage
composition again. Desktop main still uses the source pin above. Active
[Desktop PR #982](https://github.com/777genius/agent-teams-ai/pull/982), inspected
at head [6b28ab09a783db36e0cb11bc9152e4e3e037b08f](https://github.com/777genius/agent-teams-ai/blob/6b28ab09a783db36e0cb11bc9152e4e3e037b08f/src/renderer/components/settings/SettingsContent.tsx),
adds a generic gateway settings section but does not deliver native GetTok UX;
its member selector remains hidden. Refresh that composition before implementing
this slice. Neither waiting for that PR nor exposing its manual gateway form is
a prerequisite for planning the native account experience.

## Ownership and identity boundaries

| Responsibility | Owner | Desktop responsibility |
| --- | --- | --- |
| Shared account authentication | Existing Identity integration and its configured authority | Open the approved browser flow and accept the native client result |
| Native GetTok session and client approval | GetTok identity/application boundary | Hold the approved application credential in main |
| Native key issue, ownership and revocation | GetTok API-key domain | Request and retain only application-owned key references |
| Subscription, paid period and charging | GetTok native billing and payment domains | Display the server's result and selected funding mode |
| Common memberships, roles and delegation | Management's owning direction and accepted successor contracts | Introduce no membership model, role store or parallel grant ledger |
| Runtime launch and cleanup | Existing Desktop/runtime integration | Supply the selected key only to its intended runtime |
| General partner commercial access | Deferred commercial owner work | Make no partner entitlement or redistribution claim |

The native application approval is permission to use GetTok's existing account
capabilities through this installed client. It is not a new enterprise authority
system. Inspect current public Identity and Management contracts again before
implementation; reuse an applicable qualified mechanism without forcing an
unqualified service or package into the launch.

Keep these identities separate: authenticated account, financial payer, native
subscription, application installation, client approval, local teammate, runtime
session and API key. A display name, email, project path or teammate name cannot
select a financial payer. GetTok derives permitted payer/subscription choices
from its native authenticated account and ownership rules.

The Desktop team lead is an execution role. A GetTok team owner is a financial
role in native billing. Their similar names establish no identity mapping.
The launch manifest selects eligible account profiles; existing native team
ownership is not automatic admission of organization sharing in this launch.

## User journey and visible states

### Placement in the existing interface

Owner clarification on 2026-12-06 selects the layout below. It supersedes the
previous separate Connection field and one-time roster bulk action. Reuse the
existing provider/model picker and one subscription read model. No extra
GetTok navigation, connection form or persistent funding-default hierarchy is
part of this slice.

| Surface and existing component | Selected placement and visible content | Interaction |
| --- | --- | --- |
| Dashboard, DashboardView | The shared GetTok subscription card immediately after DashboardProviderSummary | Sign in if needed; otherwise account/plan, remaining allowance with unit, paid-until date and state; Manage subscription opens the existing portal |
| Settings → Providers, SettingsContent | The same card component before CliStatusBanner in settings mode | Same status and actions; account selection/disconnect use this card's existing detail/menu affordance |
| Global header, TabBarActions | Compact circular remaining-quota indicator in the existing no-drag actions group, before notifications; one instance for the app | Hover or keyboard focus shows amount/unit/status/dates; click opens Settings → Providers at the subscription card |
| Create/launch/edit lead and member through TeamModelSelector | GetTok first in the existing provider list, visibly distinguished with the existing theme tokens and a text/logo cue; models remain in the same model area | Select GetTok and an eligible model; sign-in appears in that area when needed; existing selection is preserved until an explicit change |
| Existing TokenUsageDashboard | Keep its current analytics and controls; add All / GetTok / Other to the existing filter toolbar | The same graphs and totals show the selected source class; a compact current-subscription summary may reuse the shared status component |

The verified shell and picker seams are
[DashboardView](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/components/dashboard/DashboardView.tsx),
[SettingsContent](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/components/settings/SettingsContent.tsx),
[TabBarRow](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/components/layout/TabBarRow.tsx),
[TabBarActions](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/components/layout/TabBarActions.tsx)
and [TeamModelSelector](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/components/team/dialogs/TeamModelSelector.tsx).
LeadModelRow, MemberDraftRow and EditTeamMemberDialog retain that shared picker.
The active PR #982 moves some picker props/runtime wiring into
TeamModelSelector.types.ts and useTeamModelSelectorRuntime.ts; refresh the actual
implementation head rather than duplicating those owners.

A proposed GetTokSubscriptionStatus component inside the existing gateway
feature supplies card and compact presentations. Dashboard and Settings mount
the same card implementation; the header mounts its compact variant. Shells
contain placement only. One main-owned account controller and sanitized read
model supply all views, without independent fetches, balance caches, timers,
login attempts or subscription selections. Preserve the Settings container's
existing mounted forms and the main-owned authorization attempt.

### Header indicator and shared quota semantics

The owner-provided reference is visual direction, not an implemented screenshot:

![Owner reference: thin remaining-quota ring on a dark track with a small central mark](assets/gettok-subscription-ring-reference.webp)

Use a small SVG circle, the existing Tooltip and current theme tokens. A new
chart library is unnecessary. The light arc represents **remaining** quota,
with a subdued track for the full named window. A central mark may use the
existing GetTok identity; color alone must not communicate status.

For the first monthly profile, the displayed quantitative window is the
**current paid-period allowance**. The exact numerator and denominator come
from the same authoritative window and unit: remaining divided by a positive
limit. The visual fraction may be clamped to 0–1 only after validating the
response; clamp must not conceal contradictory financial data. An unqualified
legacy profile without that window shows a neutral status, not an invented
monthly percentage.

Do not divide a key-specific remaining amount or the minimum of daily/weekly/
monthly absolute remainders by a monthly limit. Do not divide allowance by the
Paddle price. The [native progress model](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription_service.go)
uses Percentage for consumed share; its display helper does not itself advance
windows or validate lifecycle.
The existing authoritative status work in E2 must normalize these facts before
rendering them.

The card shows plan, remaining amount/unit and paid-until date. Tooltip text
names the window and shows its remaining/limit, subscription status and paid
period end; add window end if different. Additional active day/week constraints
show their available amount/reset when relevant. For example, 35 of 100 monthly
units with an exhausted daily window retains the 35% monthly arc but clearly
shows Daily limit reached and the server-reported next availability. It must
not look ready solely because the arc is positive. The server still decides
whether each request is admitted.

| Read-model state | Card and indicator behavior |
| --- | --- |
| Known active finite window | Exact remaining amount/unit and date; arc represents that named window |
| Confirmed exhausted window | Zero remaining and exhausted state; no empty-response inference |
| Unlimited window | Explicit unlimited text/mark, not a fabricated 100%; any other finite restriction remains visible |
| Missing, invalid or incompatible values | Neutral indicator and Status unavailable; no fabricated zero or denominator |
| Expired, revoked, no eligible plan or pending renewal | Show the actual state; an old positive number does not imply current permission |
| Stale/offline observation | Muted last-known value with update time; no current-availability assertion |
| Disconnected, with no saved account | Dashboard/Settings offer sign-in; no numerical header indicator |
| Authorization in progress or saved account needing reauthentication | Neutral header state and truthful tooltip; continue the same account operation |

Use the existing header button hit area, no-drag behavior, focus ring and tooltip
accessibility. Tooltip opens on hover and focus; the SVG is decorative and the
button has a textual accessible label with status. Click/touch reaches the
existing Settings card, so essential information is not hover-only. Several
panes must not duplicate the indicator. Long plan names, compact widths, theme
contrast and localized dates use existing product conventions.

Status refresh publishes one snapshot to all presentations. Renewal changes
the arc only after the effective new paid interval is committed by GetTok;
a local timer or browser payment-success redirect cannot refill it. Historical
Usage date/team/provider filters never change this current-subscription view.

### Minimal visible copy and progressive disclosure

The first card has a short explanation, **Use your GetTok subscription in Agent
Teams**, and **Sign in to GetTok**. After login it shows the account and plan,
**Available … until …**, and **Manage subscription**. Use the actual allowance
unit and period, including any additional applicable daily/weekly constraint;
do not invent token counts or hide a stricter limit.

Keep the current provider/model picker. Its first provider entry is **GetTok**,
visually emphasized without silently selecting it. Use the existing model list
and collapsed row; the row shows GetTok plus the selected model when its saved
managed binding is active. No extra Connection field or bulk-apply button is
added. Other providers keep their existing choices and behavior.

Do not show API keys, endpoints, gateway profiles, source IDs, SDK versions or
DeepInfra configuration in the native flow. A generic manual-provider surface
may retain its existing owner and audience; choosing GetTok must not route the
customer through that surface. Payment instructions, invoices and account-wide
management remain in the existing authorized GetTok portal.

Signing in from a recipient row starts the same account operation and preserves
the draft, focus and selected recipient. Return to that row after browser
completion; do not send the user through Settings and then require them to
recreate the team. Cancellation leaves the prior connection unchanged. No
toast stream is needed for ordinary refreshes; use inline progress and one
appropriate next action when the connection cannot be used.

| Situation | Plain visible state | Action |
| --- | --- | --- |
| First connection | Sign in to GetTok | Sign in |
| Browser is open | Finish signing in in your browser | Cancel |
| Recipient setup is pending | Preparing GetTok for this participant | Automatic recovery; Retry only on a recoverable failure |
| No eligible subscription | No active subscription for this connection | View plans in GetTok |
| Payment is being applied | Payment is being confirmed; allowance will update automatically | Wait or open the existing subscription page |
| Usage is refreshing | Updating usage; retain the previous values | No action required |
| A statistics read fails | Could not update usage; show the last successful update time | Existing Refresh action |
| Saved model is unavailable | Choose another available model | Model selector; no silent replacement |
| Allowance is exhausted | Limit reached; show the server-reported period/state | Manage subscription or wait for the reported renewal |

These labels are copy proposals to localize using the existing product system.
They are not new protocol states. Unknown, stale and empty remain distinct in
the read model even where the view uses short text.

### Existing picker, with explicit internal selection

The current TeamModelSelector provider identifiers also select execution
runtimes. Its isTeamProviderId guard is not a generic billing-provider registry.
Do not add gettok as a fake TeamProviderId or forward it to the runtime callback.
The existing OpenCode source tabs illustrate the narrower separation between
a visible source choice and its real underlying runtime.

Add a presentation entry for GetTok and resolve the chosen qualified option to
its actual runtime, model and managed GetTok binding through the existing owner.
Commit that coherent selection together. GetTok's first position changes list
order only; signing in or opening the picker changes no existing team, member,
lead or payment source. The model pane offers authorized qualified GetTok models
or the same sign-in/status action, preserving the draft through browser return.

Required transitions:

1. On reopen/restart, derive the active GetTok tab and collapsed-row label from
   the saved managed binding, not runtimeId alone. A GetTok-funded Codex launch
   must not reappear as an ordinary Codex subscription selection.
2. Choosing ordinary Codex from GetTok when runtimeId is already Codex still
   changes the next launch's funding source. Explicitly clear/replace the native
   binding through its owner; a no-op runtime setter must not leave it active.
3. Selecting a GetTok model preserves a compatible current runtime or uses its
   explicitly presented qualified option. Show a required runtime change in
   the existing option information; never silently change execution engines or
   assume every DeepInfra model works with every CLI.
4. Unsupported combinations remain unavailable with a short explanation and an
   available choice. A saved unavailable model is not replaced automatically.
5. Existing model sync changes compatible models only, never another member's
   subscription or payment source. Lead remains explicitly selected and uses
   its separately qualified launch path.
6. Save/cancel and edit/restart/relaunch keep their current semantics. Changes
   apply to future launches; accepted runs retain source snapshots and history.
   Unpublished prepared credentials follow the existing cleanup/recovery owner.

A mixed team needs only the ordinary per-member selections. The previous
separate Connection selector and roster bulk action are outside the selected
UX; this plan introduces no persistent global/team/member funding hierarchy.

### Connect and use

1. Start sign-in from the Dashboard/Settings card or select GetTok in the existing
   lead/member provider/model picker.
2. Show the configured service identity and a **Sign in to GetTok** action.
3. Open the system browser. GetTok uses its existing login, including Identity
   where configured, then asks the user to approve this native client.
4. Return the result to Desktop's main process and durably save the credential.
5. Read permitted subscription and model choices. If several eligible plans
   exist, ask for an explicit selection; do not choose the most recent payment.
6. Automatically prepare the selected recipients through the existing gateway
   feature, including its existing usage-source registration. This internal work
   creates/binds their distinct owned credentials; the customer sees only
   connection progress, never a key or statistics setup wizard.
7. Display the subscription state, allowance unit, applicable periods and
   observation time. Provide **Manage subscription** to open GetTok's portal.
8. Launch only the recipients whose credentials and runtime mappings are ready.
   The server makes the actual authorization and billing decision per request.

The native GetTok flow must contain no API-key field, secret reveal/copy step,
endpoint URL setup or manual key-to-agent assignment. If one eligible
subscription exists, select it automatically; ask for a subscription choice
only when multiple eligible choices actually require one. Internal API keys
still have custody, ownership, renewal and revocation responsibilities. They
are implementation details, not customer configuration.

The customer sees a GetTok account card with plan, remaining allowance and its
unit, paid period, renewal/cancellation state and **Manage subscription**. This
is the intended native experience. It does not require turning third-party CLI
authentication into a vendor-issued Codex or Claude subscription credential.

### Desktop and the existing portal

Both views use the same GetTok payer and subscription; there is no independent
Agent Teams subscription to synchronize with a second customer account.

| Surface | Existing or proposed behavior | Customer purpose |
| --- | --- | --- |
| Desktop account card | Proposed native view over authorized GetTok status | Daily use, remaining allowance, current period and whether work can start |
| GetTok `/subscriptions` | Existing active/pending plans, starts/ends and used/limit windows; add Paddle renewal/cancellation fields | Detailed subscription information and management |
| GetTok `/purchase` | Existing plan catalog and purchase flow; add the qualified Paddle option | First purchase or an explicitly supported replacement |
| GetTok `/orders` and authorized provider management | Existing order history; Paddle receipt/payment-method/cancel actions require integration | Billing administration, not mandatory navigation to check quota |

The inspected native **Renew now** action starts another purchase; it is not
already automatic monthly collection. Current receipt/invoice actions cannot be
assumed to support Paddle because another provider supports them. Reuse the
screens and add only the selected recurring fields and supported actions. A
provider customer-management link requires authority over that customer account,
not just visibility of one subscription. If that authority is unavailable, offer
only the narrower qualified management action.

Source: the existing
[subscription screen](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/views/user/SubscriptionsView.vue),
[subscription DTO](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/api/subscriptions.types.ts)
and [order screen](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/views/user/UserOrdersView.vue).

### State presentation

| State | User-facing meaning | Permitted next action |
| --- | --- | --- |
| Not connected | No usable GetTok client credential | Start sign-in |
| Waiting for browser | One active authorization attempt | Finish or cancel that attempt |
| Saving connection | Approved result is being stored | Wait; no inference launch yet |
| Connected, no eligible subscription | Account is known; funding is unavailable | Open portal or select an eligible subscription |
| Preparing connection | Connecting the account for the selected agents | Wait; offer a plain retry action if setup cannot finish |
| Ready | The account and selected agents are ready | Start work using the displayed subscription |
| Payment fulfillment pending | Payment/renewal is still being confirmed or applied | Show the observed state and refresh automatically; do not ask for a key or another purchase |
| Allowance exhausted | Native selected subscription has no admitted allowance | Wait for the reported period or manage subscription |
| Subscription inactive | Expired, suspended, revoked or otherwise unavailable | Show the exact server state; no wallet substitution |
| Status unavailable | Network/query failure or incompatible response | Show last observation as stale and offer refresh |
| Sign-in expired or revoked | Sign in again to reconnect the account | Reauthenticate; do not change payer automatically |
| Disconnect pending | Local use stopped; remote revocation is unconfirmed | Reconcile or complete disconnect in the portal |

Do not collapse successful login, completed key setup, positive displayed
allowance and successful inference into one boolean. A ready card is not an
offline spending authorization or a guarantee that a later request will pass.

### Several native subscriptions and one recurring choice

GetTok supports several plans/grants for an account. Repeated purchase of the
same native plan normally queues the next pending pack after the earlier expiry;
its subscription screen groups that chain by plan. Those monthly rows are not
independent simultaneously spendable subscriptions. The
[native subscription service](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription_service.go)
owns these existing semantics.

For the first recurring profile, select one logical subscription/recurring chain.
Do not expose a choice for each successor month or offer multiple concurrent
Paddle subscriptions as a launch prerequisite. If the account already has
different eligible chains, explain the plan/scope and retain the explicit
selection. A pending future pack is not current spend authority. Exhaustion does
not combine quotas or choose another plan/wallet. Controlled server succession
preserves the original choice without another user prompt.

### A separate connection for each teammate

Support a mixed team using the current per-member runtime architecture: one
participant can use GetTok while another uses its existing supported account or
gateway connection. Keep three meanings distinct: execution runtime, connection
and model. GetTok is a connection/funding choice, not a new runtime implementation.
One account login prepares invisible credentials only for recipients assigned
to GetTok. Do not overwrite other participants' saved provider configuration.

The current source deliberately hides gateway settings in
[MemberDraftRow](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/components/team/members/MemberDraftRow.tsx).
The [per-project parity record](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/docs/team-management/per-project-parity-matrix.md)
also requires logical-team bindings to resolve for project copies. Returning the
old manual-key selector unchanged would not deliver the native GetTok flow.

Implement this bounded correction inside E1:

1. Reuse TeamModelSelector in the existing lead/member editors. Put GetTok first
   with account/model state and wire its managed binding, without another field
   or key input. Restore selection and same-runtime funding transitions.
2. Use the existing logical-team/project-copy resolver for binding lookup and
   launch. Preserve immutable credential/source ownership; a copy name is not
   permission to rebind an existing fingerprint to another historical owner.
3. Save the chosen connection/model for the intended member and capture the
   source at launch. A later settings change affects the next launch; it does
   not rewrite a running request's payer or historical Usage attribution.
4. Prepare only the recipients on GetTok. Preserve separate-process requirements
   and rejected helper/in-process combinations; qualify lead independently.
5. Test one logical team in two project copies and a simultaneous mixed launch.
   On exhaustion or provider failure, show the affected connection's state;
   never fall back silently to another charged account or the lead's credential.

This is a concrete missing UI/binding seam, not a new team-management rewrite.
Confirm that the existing resolver can carry the binding and source contract
before keeping the E1 estimate. A wider required change is a named re-estimation
trigger; the fact that a selector exists is not evidence that this part is free.

## Proposed native authorization contract

### Protocol selection and missing server work

The recommended candidate is authorization code with PKCE for a public native
client, opened in the system browser. The decisions document compares device
authorization and other credible delivery options. This document does not
accept the choice or freeze endpoint paths by publication.

GetTok's existing browser cookie session does not already issue a native
Desktop credential. Add that bounded client authorization surface inside
GetTok. Preserve native and central authentication checks instead of reading
browser cookies, exporting a panel session or collecting the user's password.

The authorization result must be scoped to the intended GetTok service and
application capabilities. It grants neither administrator access nor MCP access.
Do not embed a client secret in a distributable Desktop app. Reuse applicable
protocol-library primitives through a native profile; do not broaden the
existing administrator-only MCP server into an inferred public login API.

### Authorization sequence

1. Main verifies that the configured GetTok origin and secure storage are usable.
2. Main creates a bounded attempt with fresh correlation state and PKCE verifier.
3. The chosen native return channel is registered before opening the browser.
   The recommended loopback channel binds only a loopback address and the exact
   expected callback; its lifetime ends with completion, cancellation or timeout.
4. The browser uses the existing GetTok login and an explicit native-client
   approval screen naming the client, account and requested capabilities.
5. GetTok validates the browser session and sensitive-access continuity before
   creating a short-lived, single-use authorization code for that request.
6. Main validates correlation and issuer, exchanges the code with its verifier,
   checks the returned account/resource and writes the credential atomically.
7. Only the winning attempt publishes a sanitized connected view. A late result
   from a cancelled or superseded attempt cannot replace the active account.
8. Close the callback listener and discard temporary verifier/code material.

Callback success is not credential persistence success. If storage fails after
exchange, report incomplete connection and follow the selected server recovery
contract; do not display success because the browser reached a success page.
Never place an access token, refresh token or inference key in a browser URL.

### Candidate operation surface

The following is a contract checklist, not a claim that these operations exist.
Choose final routes and DTOs in the owning GetTok implementation review. Use the
existing server's API conventions and a bounded contract version; do not build
a general client registry, API gateway or discovery framework for one client.

| Operation | Required binding and result | Failure behavior |
| --- | --- | --- |
| Begin/approve authorization | Client, service resource, return channel, challenge, browser account and bounded expiry | Confirmed pre-issuance denial creates no usable grant; local timeout/cancel after possible issuance retains uncertainty until reconciled, revoked or expired under the declared recovery contract |
| Exchange/refresh | Exact client/resource, single-use code or refresh family | Invalid or revoked authority requires sign-in; uncertain refresh follows its documented recovery rule |
| Read connection | Authenticated account, grant/installation reference and allowed capabilities | No token or unrelated account data in the public view |
| Read subscription status | Server-authorized selected subscription and observation time | Unavailable analytics remains distinct from unavailable funding |
| Ensure recipient key | Stable operation ID, app binding reference and selected funding policy | Repeated identical operation returns/reconciles the same result; conflicting payload is rejected |
| Reconcile recipient key | Existing binding/operation under the same approved account | Never adopts an arbitrary key from a matching display name |
| Revoke application connection | Native grant and its explicitly associated keys | Remote outcome retained until confirmed; subscription purchase is unaffected |

Candidate ordinary capabilities are status read and management of this
application's own inference credentials. They are not permission to enumerate,
read or rotate every key on the user's account. The server must intersect
requested model/group access with the account's native permissions.

Every response that changes a binding carries its observed revision. Reject
stale replacements rather than letting an earlier login or refresh overwrite a
newer choice. Derive ownership from authenticated context; client-supplied
account, payer or subscription references are selectors requiring validation.

Candidate payloads need these explicit semantics before implementation:

| Payload | Minimum declared meaning |
| --- | --- |
| Connection | Contract version, canonical service/resource, opaque account/grant/installation IDs, allowed capabilities and credential expiry |
| Recipient operation | Stable operation ID, opaque binding ID, expected revision, selected subscription and requested permitted group/model scope |
| Key result | Native key ID, binding revision and recovery outcome; the literal is restricted to the main-owned response and storage path |
| Subscription view | Observation time, availability/reason, selected funding mode, subscription/plan identity, paid interval and explicitly typed allowance windows |

Encode new cross-language identifiers without losing native integer precision.
Declare amount representation, unit, unlimited sentinel and absent/error states
instead of relying on JavaScript coercion. Status DTOs do not become financial
commands. Unknown required versions/capabilities stop setup with an explicit
compatibility error; optional fields may be ignored under the declared version.
Retained operation records keep their original schema and identity on recovery.

Subscription status must remain readable under the approved account capability
when no inference key can currently spend. Requiring a funded gateway request
to discover an expired or missing plan would break the intended portal journey.
This separate read permission does not bypass inference admission.

An active application grant and an active paid subscription are independent
states. Expiry, exhaustion or failed renewal blocks the affected inference
admission; it does not by itself revoke the client's account connection. Keep
status, portal navigation and authorized recovery available while that client
grant remains valid. Account closure, security revocation and the grant's own
expiry still deny their applicable operations.

### Errors, limits and cancellation

Return stable machine-readable categories for authorization required, approval
denied, expired attempt, revoked grant, incompatible version, unavailable
subscription, unsupported runtime, ownership conflict, stale revision,
idempotency conflict, throttling and temporary service failure. Preserve native
error categories where equivalent; display safe explanations without secrets.

Use finite request deadlines and response-size bounds in main. Retry reads with
bounded backoff; retry a mutation only under its declared idempotency contract.
Respect server retry delays. Cancellation stops local waiting and prevents stale
publication; it does not prove that a remote key mutation was rolled back.

Only one authorization attempt and one refresh write per connection may be
active. If device authorization is selected instead, honor its interval and
slow-down responses, stop at expiry and cancel polling on window/app teardown.
Do not run device polling beside a completed code flow as an automatic fallback.

Refresh rotation needs its own lost-response case: the previous refresh token
may already be consumed while the new pair was never saved. Use the server's
qualified bounded recovery rule or require fresh sign-in. Blindly replaying a
consumed refresh token is not a generic recovery strategy. A late refresh result
cannot revive an explicitly disconnected generation.

## Main, preload, renderer and runtime custody

### Universal SDK adoption for Desktop to GetTok

Owner direction on 2026-12-06 is to use the shared Universal SDK mechanisms
where they apply. Apply the **Service profile to this boundary as well as the
payment host boundary**. A convenient private payment client alone does not
remove duplicated account/status/usage HTTP code in Desktop.

| Adoption item | Bounded first-launch result |
| --- | --- |
| API and contract owner | GetTok owns one REST/native-application contract and its behavior; Desktop does not define a competing server schema |
| Consumer artifact | Narrow TypeScript client/facade consumed by Desktop main; ordinary public contract entries remain independent of Vue, Electron, Node payment infrastructure and Foundation runtime |
| Needed operations | Native authorization exchange/refresh under the chosen protocol, connection/status, permitted models, owned-source usage and idempotent recipient operations; exact route/export names are finalized with their owning implementation |
| Native behavior owners | The main connection controller retains login attempts, credential custody and UI publication; GetTok retains account permission, key ownership and billing; the client maps the wire contract |
| Generation | Inventory the existing REST contract and selected generator; use that owner route with exact tools where generation applies, without a second Buf/Connect IDL |
| Checking and packaging | Existing native build/package commands, generation drift where applicable, compatibility checks and a real installed TypeScript client calling a disposable Go server |

Follow the [current Universal SDK standard](https://github.com/agent-teams-ai/.github/blob/main/docs/universal-sdk-standard.md)
and [Foundation authoring guide](https://github.com/agent-teams-ai/engineering-foundation/blob/main/docs/reference/universal-sdk.md).
The source review uses the
[delivered standard at d0a65c6c](https://github.com/agent-teams-ai/.github/blob/d0a65c6c702e1783dd5ab606371b6ce3797f850b/docs/universal-sdk-standard.md)
and [Foundation at f901cfdf](https://github.com/agent-teams-ai/engineering-foundation/blob/f901cfdf82031e351935da040e023197ceb8b862/docs/reference/universal-sdk.md).
These are an engineering route and reusable checking tools, not an already
published GetTok client. The inspected Vue API files and its package scripts
do not establish a generated, packed, native-client SDK.

Implement the facade with injected main-owned transport/credential capability.
It returns typed results such as unavailable subscription, expired permission,
incomplete analytics and pending mutation; views do not parse provider payloads.
Do not transplant the Vue browser-cookie client into Electron or move token
custody to the renderer. Headless connection logic and reusable wire mapping
remain separate from the existing React presentation.

Use Foundation's public generation-directory comparator for generated-only
leaves where appropriate; do not copy that algorithm into GetTok or Desktop.
Keep authored facade and package/module manifests outside generated output.
Map sdk:generate, sdk:check and sdk:pack to actual owner commands; no empty
generator, second task runner or whole-GetTok API rewrite is required. Any new
independently consumed contract/client package is materialized with this first
real client, following the owner's package rule, rather than as an empty SDK
repository. Existing Vue clients are not migrated as a prerequisite.

The minimal installed-consumer proof calls the real Go endpoint for one useful
status/usage operation and a rejecting authorization/scope case, then exercises
the relevant exact IDs/amounts, absence, unlimited/unavailable, revision and
stale-response rules. Include recipient unknown-outcome recovery at its owning
integration boundary. Foundation's example service does not qualify GetTok
authorization, and successful compilation alone does not qualify this client.

The [payment SDK adoption](gettok-native-subscription-payments.md#24-shared-sdk-mechanisms-and-owner-adoption)
owns reuse on the other network boundary and any demonstrated shared-tooling
gap. This client replaces the already planned wire-facing GetTokAccountClient
work; the Desktop adapter keeps product orchestration. Count each implementation
once inside E1/E2, and keep Foundation development-only.

### Existing process boundaries

| Boundary | Allowed data and work | Excluded data and work |
| --- | --- | --- |
| Main | Authorization attempts, network client, secure-store references, key literals during owned operations and runtime preparation | Logging secrets or accepting arbitrary renderer-selected privileged endpoints |
| Preload | Narrow typed commands and sanitized status subscriptions | Generic fetch, credential reads, arbitrary file access or shell commands |
| Renderer | Account label, plan/allowance status, explicit selection and action progress | Refresh/access tokens, PKCE verifier, inference keys and browser cookies |
| Selected runtime | Only its required inference credential/configuration | The Desktop refresh token, unrelated teammate credentials or account management authority |

The existing `ApiKeyService` supports weaker fallback storage in some generic
paths. Its existence is not proof that every stored credential uses an OS
keychain. The proposed GetTok client-credential profile uses its secure-backend
policy and an isolated main-only store, following the existing PR Monitor
pattern. An unavailable required backend produces an explicit connection error.

Qualify the selected storage policy on each supported Desktop OS. Do not change
storage defaults for unrelated providers. New GetTok IPC never returns raw
credentials, even though the existing manual gateway path accepts key input.
Reuse atomic credential replacement and serialize refresh persistence.

Keep GetTok-managed inference keys outside generic renderer credential-reveal
routes as well. Resolve their main-only storage through the existing gateway
credential port and qualify that integration; restricting only the new IPC
would be insufficient if a generic key-editor route could return the literal.

Runtime artifacts remain owned by the existing writers. OpenCode configuration
can contain its inference credential; keychain custody does not imply that a
launched CLI never receives a secret. Preserve file/cleanup policy and retire
only owned artifacts after their live consumers have finished.

## Automatic recipient credentials

### Preserve the existing owner invariant

Desktop already binds a credential fingerprint to a canonical endpoint and one
teammate owner. Reusing that literal for another endpoint or teammate is
rejected. The native UX must satisfy this rule rather than relaxing it to make
automatic setup shorter.

Create a distinct app-owned native key for each admitted recipient. Those keys
may select the same authorized GetTok subscription and consume its common
allowance. Do not distribute one account-wide master key to all teammates.
Bind through `GatewayProviderService`; retain its immutable usage-source history.

The server records the relationship between client approval, native account,
owned key and opaque application binding reference. Local teammate labels are
display/attribution input, not server authority. Preserve current team/member
identity rules; do not introduce a new global project/teammate registry.

### Idempotent setup and lost acknowledgements

1. Persist a local pending operation ID and its non-secret binding request before
   calling GetTok. Reuse that identity for recovery of the same operation.
2. On the server, authorize the native account and selected subscription, then
   bind the operation to the app-owned recipient and payload fingerprint.
3. Use the native key service and existing idempotent write coordinator. Check
   its replay lifetime and response custody; a short cache alone cannot provide
   recovery after an arbitrarily long Desktop outage.
4. Return the created/reconciled key only through the authorized main-process
   connection. Atomically retain the literal in the existing credential store.
5. Bind the exact fingerprint and endpoint through the gateway owner, then mark
   setup complete. A key response alone is not completed local setup.
6. After a lost response or restart, inspect the durable binding/operation before
   creating anything else. A new random operation ID is not a safe retry.

The implementation review must prove one bounded way to recover the same
credential under its approved grant, or safely retire a confirmed previous key
and replace it through the native rotation/revocation operation. If neither
outcome is known, retain a visible held setup operation. Never create repeated
live keys until one response happens to arrive.

Generic native idempotency remains subject to sensitive central-access checks
on replay. The Desktop endpoint must not bypass those checks because an earlier
operation was authorized. Reauthentication may be needed before recovery.

### Editing, removing and rotating a recipient

Keep draft roster binding receipts separate from saved recipients. Reuse the
existing dialog-owner and startup-recovery rules. Cancelling an unsaved member
may retire only its unused app-owned key, after checking that no saved binding,
launch record or live runtime owns it. Do not infer abandonment from age alone.

Rotation creates a new credential fingerprint and source as required by existing
history rules. Do not rewrite old usage to the new key, another account or a
renamed teammate. Complete local binding replacement before discarding the
recovery record, and retain confirmed remote retirement evidence.

A user edit/deletion in the generic key editor is a missing/changed credential
state. The native flow offers reconnection or managed repair; it must not ask
the user to recover a hidden key manually or silently adopt another secret.

### Account changes and subscription renewal

Switching accounts starts a new connection generation. Cancel old status reads
and pending setup publication, and preserve the original ownership of existing
keys, history and in-flight work. Explicitly retire/rebind selected recipients;
do not replace an account field under an existing fingerprint.

The payments owner defines whether renewal extends a native grant or introduces
a successor subscription. Desktop must not assume a subscription ID is permanent.
Resolve any successor through the server's authoritative linkage and allowed
funding policy; do not select another subscription merely because it is active.
A late completion retains its original server billing identity and period rules.

Under the recommended one-grant-per-paid-cycle option, GetTok owns the controlled
handoff of application-owned keys to the verified eligible successor. Renewal
must not depend on an online Desktop session, and a stale Desktop selection must
not move a key back to an expired cycle. Preserve the selected payer, subscription
chain and effective period, enforce the native key revision, and leave unrelated
manual keys untouched. Changing a permitted funding pointer does not change the
key fingerprint or rewrite earlier usage-source ownership.

The server denies new use during an unpaid gap. It does not manufacture a
successor, accelerate a queued grant or delete recoverable connection metadata
to make the UI look connected. Qualify late payment, cancellation, old-key use,
offline Desktop renewal and a concurrent stale key update together with the
payments owner. Credential rotation is a separate operation when actually needed.

After the confirmed cycle is committed and its interval is effective, Desktop
refreshes account status through the existing bounded refresh lifecycle. It must
not require sign-out/sign-in, manual key replacement or a browser visit to expose
the new allowance. When fulfillment is delayed, preserve a truthful pending
state and recover on the next successful status refresh. This plan introduces
no separate push service and promises no instantaneous cross-system update.

## Logout, revocation and running work

Local disconnect, revocation of the client refresh family, revocation of issued
inference keys and cancellation of a paid subscription are separate operations.
The disconnect UI must describe the selected action accurately.

The recommended candidate stops new launches through the disconnected profile,
requests revocation of that installation's grant and associated app-owned keys,
and retains reconciliation metadata until the server confirms the outcome.
It does not cancel the subscription or alter unrelated native API keys.

The effect on already running work is an open product choice in the decisions
document. Finishing admitted work and immediate credential revocation have
different costs and user outcomes. Do not silently choose one while implementing
logout. The runtime owner performs any authorized cancellation and cleanup.

Server confirmation must cover the declared grant/key revocation operation,
including durable unfinished cleanup where needed. Revoking only the refresh
family must not return a result claiming that every inference key is disabled.
Preserve ordinary account security revocation even if the user selects a more
gradual logout treatment for already admitted work.

An offline local logout cannot prove remote keys are revoked. Show pending
remote disconnection and the portal recovery route; do not retain a normal
reusable login just to hide this uncertainty. The server must provide a bounded
revocation/recovery path under fresh authorization when the old grant is gone.

Likewise, an expired access token alone does not invalidate a separately issued
inference key. Server grant/key lifecycle and request-time enforcement must be
qualified together. Native account closure and revocation preserve their
existing owner rules; this plan does not invent a new account deletion system.

## Existing runtime integration and explicit lead behavior

| Runtime | Existing mechanism to reuse | Qualification required |
| --- | --- | --- |
| Claude Code | Per-process Anthropic-compatible base URL/auth token mapping | Model selection, streaming, restart and no conflicting provider credential |
| Codex | Existing custom provider configuration and per-process API key | Correct `/v1` endpoint, API login mode, model and session continuity |
| OpenCode | Existing member-specific provider artifact writer | Correct model route, secret custody and cleanup without changing global defaults |
| Team lead | Existing lead provider connection/launch path | Explicit native GetTok selection, distinct app-owned key and actual launch evidence |

The gateway feature excludes the lead today. A connected GetTok account must
not falsely imply that the lead also uses GetTok. Integrate its existing route
with an explicit choice and test it as required by the launch plan. During
implementation, keep an unchanged lead visibly on its current connection;
that intermediate state does not complete the selected launch. If the admitted
lead/runtime combination cannot be qualified, report the exact release gap.

Preserve existing rejection of unsupported per-member execution combinations:
shared in-process environments and the lead API-key helper cannot substitute
for isolated teammate keys. Main revalidates the exact key before launch and
restart. No fallback to the lead's credential is acceptable.

Gemini, browser/Web execution and arbitrary provider CLIs are not claimed.
Neither a compatible HTTP API nor a new GetTok selector establishes support for
them. Keep unrelated provider selections, account storage and launch paths
unchanged except where an explicitly reviewed shared interface requires it.

### First runtime and model qualification manifest

N0 records one small table on the exact implementation heads before enabling
GetTok options. Each row contains role (lead or teammate), CLI/runtime and
version, supported isolated launch mode, GetTok group, client model/alias,
protocol, DeepInfra route and pricing identity. Record evidence for normal and
streaming responses, tools, cancellation and usage, then a state of candidate,
qualified or available in the picker. A model-list response alone closes none
of those checks.

Start the engineering spike with the existing OpenCode/OpenAI-style teammate
route where the configured model supports it. This is a candidate, not a release
promise or forced runtime switch. Qualify the actual selected lead route in
parallel. A release needs both the intended lead and teammate path; a successful
teammate spike cannot waive lead acceptance. Other runtime/model combinations
become available only after their own applicable evidence, without advertising
all Claude/Codex/OpenCode paths as ready at once.

### GetTok model catalog and initial DeepInfra routing

Reuse the existing gateway model probe for `GET /v1/models`, authenticated by
the managed connection. The response is GetTok's configured/requestable catalog,
not a promise to list every model offered by its upstream vendors. It includes
local model aliases, mappings, group and protocol constraints. Keep client model
ID, display name and pricing identity distinct. An empty catalog is an explicit
configuration/availability state, not permission to invent model names.

DeepInfra is the first selected upstream inside GetTok. Its key remains at the
server. Desktop shows GetTok and its available models; a future upstream can be
added through GetTok routing/catalog configuration without changing the payer
or creating a second subscription system. The inspected source does not itself
qualify a live DeepInfra route.

For each first-release combination, prove the intersection of the subscriber's
allowed model, runtime/API protocol and actual upstream capability. Include a
normal response, streaming completion, tool call/result, cancellation, usage
reporting and native pricing. Claude's message route, Codex's required route and
OpenCode's selected adapter must each be qualified; OpenAI compatibility or a
model-list entry alone does not prove all CLI combinations work.

Refresh catalog/model availability through the existing gateway feature and
retain a clear unavailable state for a saved model that was removed or denied.
Do not silently choose a differently priced model. GetTok remains the request
authorization owner even if the Desktop catalog was previously valid.

Source: [GetTok model catalog contract](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/docs/interfaces/model_catalog_and_marketplace.md)
and the existing [Desktop model selector/probe](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/renderer/ui/MemberGatewaySelector.tsx).

## Subscription status and historical usage

### Existing reports and the scope of Desktop Usage

The native [GetTok Usage screen](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/views/user/UsageView.vue)
already has date selection, daily/hourly graphs, model/group/endpoint breakdowns,
key/model filters and request details such as tokens, cost, duration and TPS.
Its existing report/export paths need not be rebuilt in Desktop. GetTok's native
team-member reporting does not by itself identify Desktop agent/project owners.

The existing [GatewayUsageImporter](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/main/infrastructure/GatewayUsageImporter.ts)
already feeds the Desktop token-usage feature during its normal refresh. Its
[snapshot projection](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/core/domain/snapshotProjection.ts)
supports gateway source/day/model aggregates with the following limits:

| Information | Existing mechanism | First-launch requirement |
| --- | --- | --- |
| Current subscription allowance | GetTok authoritative status, potentially including usage by other clients | Show account/chain scope and observation time |
| Daily history and totals | GetTok daily/model records; Desktop gateway daily importer and trends | Register the managed source and qualify dates, units and late repair |
| Model, team and teammate breakdowns | Desktop gateway source ownership and corresponding projections | Preserve attribution and sum each observed gateway fact once |
| Direct/native-provider activity in a mixed team | Existing CLI/runtime usage discovery | Keep those sources and label their meaning; GetTok does not collect requests that bypass it |
| Exact gateway cost per task, session, project or command | Current gateway daily aggregates do not feed those exact projections | Deferred unless an actual finer-grained correlation contract is separately requested |
| Detailed GetTok hourly/request/error reports | Existing GetTok portal and its scoped API | Link to the existing portal; no requirement to copy all its screens |

Automatic credential setup must register the confirmed key's source with the
existing gateway usage store, preserving ownership through restart and rotation.
Launch records must carry that source so CLI-log estimates for the same
gateway-paid run are not imported again. Merely logging in or receiving a key
does not connect the two analytics systems by itself.

The source review makes that step concrete:
[GatewayProviderService.bindMember](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/main/application/GatewayProviderService.ts)
already creates/restores the source when it saves the binding. Native setup must
call this existing path; do not add another source registry, registration API or
customer-facing Connect statistics step.

After this integration, normal Usage refresh imports the declared gateway
statistics without another scheduler or a new analytics service. The account's
remaining allowance and Desktop-attributed history may cover different clients
and therefore need not have identical totals. A displayed gateway cost or quota
consumption is not automatically an additional card charge under the fixed-price
subscription. Keep upstream cost, customer-rated usage and collected payments
separate in both data and labels.

### Automatic observation through the existing lifecycle

The existing [Usage hook](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/renderer/hooks/useTokenUsageSnapshot.ts)
refreshes initially and every ten seconds while the document is visible.
The [main feature](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/main/composition/createTokenUsageFeature.ts)
already ticks every sixty seconds, but its current service imports for budget
activity or rollover rather than unconditionally for managed sources.
The [binding callback](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/main/services/gateway/composeGatewayProviderRuntime.ts)
currently retires stopped artifacts without requesting an initial usage refresh.
These are existing cadences and missing wiring, not a promised freshness SLA.

Implement this sequence inside the current connection and analytics owners:

1. Reconcile the server-owned recipient operation and retain its native
   account/key/binding references under the current connection generation.
2. Save the existing gateway binding/source through bindMember. Source identity
   and launch attribution must be durable before the recipient becomes ready.
   Failure to fetch optional analytics does not invalidate an otherwise usable
   inference connection.
3. Request initial refresh through the existing analytics service. During first
   load show Updating usage; successful known-empty data can then show no usage.
   A missing/error response is not evidence of zero.
4. Persist the source in the existing launch metadata before spawning. Reuse
   that immutable fact when native sessions are discovered; do not infer the
   old run's connection from today's roster settings.
5. Route initial setup, startup/reconnect, foreground return and completed-run
   observation through the same coalesced refresh entry. A completion signal
   starts observation; settlement may become visible on a later pass.
6. Extend the existing main tick's applicability to connected managed sources
   and authorized pending reconciliation. Preserve visible Usage refresh and
   its current owner; no per-card/per-member timers or additional scheduler.
7. Resume from saved source/import state after restart or offline periods.
   Re-read authoritative status on portal return/renewal observation through
   the same account controller; no manual source reconnection is required.

GetTok records the authoritative request/settlement facts independently of
whether Usage is open. Desktop observes them and updates its local projections;
it never uploads a locally calculated balance to overwrite GetTok. The current
app process can refresh while Usage is closed. When the app itself is closed,
local refresh resumes on the next startup within the qualified history coverage;
this proposal adds no always-running Desktop agent or cloud-sync service.

Keep requests bounded and respect throttling/backoff. Foreground and periodic
triggers must not fetch the same connection separately for each rendered card.
Use the existing serialized refresh, plus one coalesced trailing pass when a
binding/source or connection generation changes during an in-flight pass. The
current promise-joining behavior alone can miss a newly registered source if
the earlier pass already read its source list. A burst of member preparation
sets one dirty generation rather than launching one concurrent scan per member.
Ordinary polling while a scan is slow must not create an endless trailing loop.

Serialize reads/publication within the owning account generation. A response
from before account switch, explicit disconnect or source reconfiguration
cannot overwrite the new account card. Existing immutable historical sources
may receive their own authorized corrections; they never become the new payer.
Stop network activity on teardown/revocation while retaining allowed local
history and visible reconciliation state.

### Updating aggregates once and retaining meaningful history

The existing importer identifies a daily model bucket by source, UTC day and
model. Its stable event ID is derived from that tuple, not the response payload.
The [existing ledger](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/main/infrastructure/JsonTokenUsageLedgerRepository.ts)
replaces values by event ID and commits events/source states together through
its atomic write. Preserve those mechanisms and the existing exclusion of
gateway-marked runs from CLI monetary import.

| Observation | Required update |
| --- | --- |
| Same complete bucket changes from 3 to 5 units | Replace 3 with 5; do not add them to produce 8 |
| A confirmed complete available day no longer contains a previously recorded model | Replace that model's bucket with zero using the existing identity |
| Request failed, fields are missing, or the interval is outside available retention | Retain prior values; report unavailable/partial coverage instead of replacing them with zero |
| Another key/source reports its own usage | Add that distinct source's buckets, without adding an account-wide total again |
| The same run also has a local CLI cost estimate | Keep the captured gateway source as its monetary source; do not import a second charge |
| Key rotates | Register the new fingerprint/source through the existing path; retain old source/bucket identities and authorized repair |
| A paid month advances without a key change | Keep the source identity and history; renewal does not create an empty replacement history |

The local watermark and a newly written snapshot timestamp are not producer
revision or proof that old usage is financially final. The current API does not
supply a per-bucket revision/digest contract; do not invent one. Keep hot-day
observation frequent and perform older available-day repair in a bounded portion
of the same refresh lifecycle with a retained local cursor. Do not rescan full
history on each ten-second UI poll. Freeze the small work budget in the native
implementation and qualify progress, fairness and cancellation.

Repair may replace old values only inside a confirmed available and complete
history interval. After raw/aggregate retention removes an interval, an empty
query result cannot erase previously observed history. Preserve that interval
as retained/provisional or awaiting reconciliation. A qualified available-range
contract or the selected narrow deployment retention profile is sufficient;
this scope does not require a universal event/revision API.

For revoked keys, reuse native account-authorized queries after checking their
scope. The existing [GetTok usage API](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/frontend/src/api/usage.ts)
already calls dashboard/models with key, date and timezone filters. That query
is a reuse candidate, not proof that a native-client grant may read every key.
Qualify access only to the approved application's owned historical sources and
preserve expired/revoked-grant refusal. Never reactivate a spend credential
solely to retrieve history.

### One understandable Usage presentation

Show **GetTok subscription — available … until …** as current account-level
state. Show **Usage in Agent Teams** for this Desktop's attributed history, with
the existing date/team/model/member views. Its requested date range does not
change the current-period subscription card. Usage from other supported
connections retains its existing sources and labels.

Do not reconstruct allowance by subtracting Desktop totals. One subscription's
balance repeated in several key responses is one balance; account totals and
their key breakdown are not independent costs to sum. If other clients also use
the subscription, a short explanation beside the summary is enough: **The
subscription balance includes usage outside this app**. Avoid new configuration
or a separate reconciliation screen for that expected difference.

Use source-level last successful observations already stored in the ledger to
show freshness/partial coverage for the current connection. A global timestamp
missing because one retained source failed must not hide healthy sources or
turn all their numbers into zero. Keep saved values during refresh/offline
periods, and show Last updated with a short delayed-data message where needed.
Routine recovery is automatic; the existing Refresh action remains optional.

Historical consumption keeps its original account/funding meaning on logout
or account switch. The current subscription card is scoped to the new selected
account; retained history is not relabeled as that account's spending. Apply the
existing local-history/access policy and distinguish the source when displaying
mixed retained history. Display subscription consumption as allowance usage,
not a second Paddle charge; keep direct API estimates and collected payments
separate in the existing billing presentation.

### GetTok separation in the existing Usage page

The current Usage toolbar has date/team controls; the projection has runtime,
model, team and agent dimensions. It does not yet have a reliable commercial
provider filter. providerId may identify a CLI runtime, and gateway cost or
runtimeKind unknown is not a GetTok identity. This is bounded new E1 work,
not an existing feature revealed by changing a label.

Add **All / GetTok / Other** beside the existing filters. Other includes retained
records whose connection was never classified; a concise helper explains that
legacy history can be unclassified. In GetTok, retain the same daily graphs,
models, teams and agents. All may reuse an existing breakdown row for GetTok and
the remaining records; a second analytics screen or chart suite is unnecessary.
The filter composes with dates and team selection. GetTok remains the visible
provider even when its internal upstream is DeepInfra or its execution CLI is
Codex/OpenCode. Individual external-provider filters can follow only where a
verified historical identity exists; this launch guarantees GetTok separation.

Capture one small optional origin/classification attribute in existing source
and launch facts. The native managed account flow establishes GetTok origin;
a user-entered profile name, endpoint string, runtime or model name cannot
establish it. Preserve the source reference before spawn and carry its verified
classification into imported events or an immutable source snapshot consulted
by projection. No independent provider registry is required.

Update the owning DTO, normalizers and JSON persistence together. The existing
repository explicitly serializes fields: adding a TypeScript property alone
will lose the classification after restart. Rotation retains old sources and
creates a new correctly classified source. Account/connection changes affect
future launches without reclassifying old facts. Legacy records without evidence
stay unclassified; do not infer a historical account from today's roster.
Existing source + UTC day + model bucket identity stays unchanged, so the new
attribute does not create duplicate events or charges.

Apply the requested filter before existing snapshot projection builds totals
and charts, to both runs and events. Filtering JSX alone produces inconsistent
summary values; filtering only events leaves unrelated run counts. Gateway
aggregates with a synthetic appRunId must remain selectable without requiring
a real execution-row match. Use their captured source classification.

One filtered snapshot feeds summary, trends, heatmap, model/team/agent views and
relevant existing breakdowns. All partitions into GetTok and Other including
unclassified for compatible additive metrics; it does not add an account-wide
GetTok total on top of per-key history. Existing unknown/estimate/exact cost
meanings and the lack of exact gateway task/project attribution remain visible.

The filter is view-only: it changes no ledger facts, import schedule, budget
enforcement, future launch source or current subscription allowance. Keep
budget evaluation on its existing complete scope, even if the screen requests
a filtered snapshot. Historical account coverage and last-update/partial state
remain truthful when several retained sources belong to different accounts.

Owning source seams are
[Usage DTO](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/contracts/dto.ts),
[normalization](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/contracts/normalize.ts),
[snapshot projection](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/core/domain/snapshotProjection.ts),
[JSON persistence](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/main/infrastructure/JsonTokenUsageLedgerRepository.ts)
and [existing toolbar](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/renderer/ui/TokenUsageDashboard.tsx).
Carry the new request through the used IPC/HTTP normalizers and existing
[tokenUsageSnapshotRoute serializer](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/renderer/api/tokenUsageSnapshotRoute.ts);
its explicit field list must not discard the filter. This is parity for the
existing transports, not admission of a new Web execution product.

### Status contract and rendering

Return an explicit observation timestamp, selected funding mode, opaque account
and subscription identity/status, paid-period bounds when known, and applicable
named usage windows. Each window has a unit, finite limit/used/remaining or an
explicit unlimited state, and its bounds. Include authoritative availability
and reason separately from amount, plus freshness/partial state. These are the
inputs to the shared card and header ring, not independently inferred values.

Server-owned renewal/cancellation information is displayed only when present;
Desktop must not calculate the next Paddle charge.

The native quota is expressed in its billing unit, commonly USD-denominated
allowance. Do not present that number as tokens or convert it to a guaranteed
number of requests. Model prices and applicable rates can differ.

| Native fact | Required display behavior |
| --- | --- |
| Positive finite remaining amount | Show amount, unit and relevant window |
| `-1` from the documented subscription display helper | Show unlimited for that allowance, subject to subscription state and other limits |
| Zero remaining | Show exhausted when the server identifies a valid exhausted allowance |
| Missing/null/invalid remaining | Show unavailable; do not coerce to zero or unlimited |
| Multiple day/week/month constraints | Show the constraints; do not sum them as independent balances |
| Subscription unavailable | Preserve that funding source and reason; do not display wallet funds as its remaining quota |
| Stale observation | Retain the value with its age and refresh state; do not claim current admission |

The display helper alone does not validate subscription status or advance
persisted windows. Use the server's authoritative status result, not a local
reimplementation. Payment totals, wallet currency and quota units are separate
fields even when the initial profile uses USD for each.

### No hidden wallet substitution

Bind app-owned inference keys to the launch's selected native funding policy.
Do not fall back to `auto` or `balance` when subscription setup fails. Current
native `subscription` mode can charge an already-admitted request's excess to
the wallet; its name therefore does not establish a strict prepaid cap.

The payments plan owns the selected overrun policy and any necessary native
admission/settlement changes. Desktop must reflect the accepted policy before
promising that a subscription is the user's maximum charge. A UI warning or
remaining-amount check cannot repair server-side overrun semantics.

### Empty analytics, UTC and delayed settlement

At the pinned GetTok revision, `/v1/usage` omits `model_stats` both when a model
query succeeds with no rows and when the query fails. Desktop's existing
gateway importer requires an array. Treating an absent field as `[]` would turn
an outage into a successful zero-usage import.

Qualify the smallest native response/client change that distinguishes a
successful empty interval from unavailable analytics while preserving existing
clients. An explicit success status plus an empty array, or an existing strict
read surface with equivalent semantics, is sufficient; no analytics service is
needed. Funding status may still succeed while historical analytics is down.

The existing importer asks for daily dates and assumes UTC buckets. GetTok
interprets dates through its configured calendar and an optional timezone.
Send an explicit supported UTC request or qualify an equivalent deployment
contract; test non-UTC server settings and a DST boundary rather than assuming
the host's timezone matches Desktop.

The current importer consumes model statistics. GetTok's start/end date inputs
bound that section, while its daily section uses a separate day-count/calendar
input. A shared response envelope does not establish identical coverage; do not
sum or reconcile the two sections as if they were the same interval.

Desktop currently stabilizes old usage after 24 hours. GetTok durable settlement
recovery may appear after that horizon. Qualify a correction/re-read strategy
for retained source days, or retain an explicitly provisional display and a
bounded repair path. Do not declare a day financially final solely because its
timestamp is old. This is a compatibility requirement, not evidence of an
already implemented GetTok repair protocol.

After inference-key revocation, historical corrections need an authorized
account read of that owned source, not a working revoked inference credential.
Reuse a qualified native read route under the client/account capability or
retain the source as awaiting reconciliation. Never re-enable spending just to
fetch history or discard late usage because its original key is inactive.

Keep the change bounded to newly admitted GetTok sources and the required shared
contract behavior. It does not authorize a full analytics rewrite or migration
of unrelated gateway history. If an optional historical view remains
unqualified, label that view unavailable/provisional and retain authoritative
subscription status; never advertise an unverified finalized spending total.

### Attribution and charge meaning

The existing importer labels gateway records `billingMode: api` and maps
`actual_cost` into its billable amount. Do not infer historical wallet spending
from today's subscription selection. Confirm the producer meaning of each
amount before adapting labels or including it in spending totals.

Account subscription consumption may include other clients using the same
payer. Per-key daily/model aggregates are useful attribution but do not prove
exact task, run or project charges. Preserve gateway usage-source deduplication
and avoid also importing the same gateway-marked run's CLI cost as another bill.

Using the same payer's plan from several projects is allowed only through
authorized keys and the one native server allowance. It does not copy an
allowance into each project. This does not provide cross-account pooling,
organization delegation or commercial acceptance by partners.

## Components and implementation sequence

The paths below identify real seams. Proposed new filenames are examples
inside existing owners, not a new package graph or generated scaffold.

| Owner/component | Existing files to inspect or extend | Bounded change |
| --- | --- | --- |
| Desktop account/controller | `src/features/gateway-provider/main/application/`, `contracts/index.ts` | Proposed `GetTokAccountService.ts`; account state, fenced operations and sanitized views |
| Desktop HTTP and custody | `main/adapters/output/`, `main/infrastructure/`, existing `ApiKeyService.ts` | Proposed `GetTokAccountClient.ts` and `GetTokCredentialStore.ts`; native protocol and existing storage reuse |
| Desktop IPC/UI | `main/adapters/input/registerGatewayProviderIpc.ts`, `preload/index.ts`, `renderer/ui/` | Narrow account actions; one reusable subscription card/compact ring from the account read model |
| Dashboard, Settings and header shells | `DashboardView.tsx`, `SettingsContent.tsx`, `TabBarActions.tsx` | Mount the same feature component; one header instance, tooltip/focus/no-drag, no shell-owned polling |
| Recipient binding and visible choice | `TeamModelSelector.tsx` and its current props/runtime hook, `LeadModelRow.tsx`, `MemberDraftRow.tsx`, `GatewayProviderService.ts`, `JsonGatewayProviderStore.ts`, logical-team/project-copy resolver | GetTok first in the existing picker, presentation/runtime mapping, same-runtime funding transition, automatic keys and correct copy lookup |
| Runtime integration | `TeamProvisioningMemberGatewayRuntime.ts`, `GatewayRuntimeMappings.ts`, existing lead provider connection | Select the prepared native key at existing launch seams |
| Usage import | `HttpGatewayClient.ts`, `GatewayUsageImporter.ts`, existing source store and snapshot projection | Automatic source registration, explicit empty/error, timezone, captured GetTok classification, no duplicate CLI cost and late repair |
| Usage filter and persistence | `token-usage/contracts/dto.ts`, `contracts/normalize.ts`, `JsonTokenUsageLedgerRepository.ts`, `snapshotProjection.ts`, `TokenUsageDashboard.tsx`, `tokenUsageViewModel.ts`, used IPC/HTTP request serializers | Retained source classification; All/GetTok/Other applied to runs/events and all existing projections without changing budget enforcement |
| GetTok authorization | `backend/internal/identity/`, its `httpapi`/`postgres` adapters, `internal/app/` assembly | Bounded native-client profile and durable approval/refresh lifecycle |
| GetTok keys | `internal/apikey/httpapi/key_handler.go`, native key service and repository | Authorized app-owned binding, idempotent setup, reconciliation and revocation |
| GetTok status | `internal/usage/httpapi/public_handler.go`, native subscription readers | Authoritative subscription view and narrowly scoped analytics compatibility |

1. **Freeze the candidate contract.** Review the account/payer distinction,
   authorization option, grant-to-key lifecycle, status units and scope against
   current owner contracts. Record accepted choices in the decisions document.
2. **Implement server authorization first.** Add only the native client surface
   and persistence needed for code/refresh/approval and owned-key lifecycle.
   Preserve existing browser/central authentication and unrelated clients.
3. **Connect main-process custody.** Implement cancellation, atomic persistence,
   refresh fencing and account switching before exposing a ready UI state.
4. **Add automatic recipient setup.** Exercise lost create responses, restart,
   duplicate clicks, draft cleanup and native key revocation through real stores.
5. **Wire admitted runtimes and lead.** Reuse existing mappings and validate each
   actual CLI with disposable accounts/projects; keep unsupported paths explicit.
6. **Add status and portal UX.** Mount the same card on Dashboard/Settings and
   its compact ring in the global header. Qualify named-window math, extra-window
   blocking and freshness; open only an approved HTTPS GetTok portal route.
7. **Qualify usage compatibility and provider separation.** Resolve empty/error,
   UTC and late repair; persist captured GetTok origin and pass All/GetTok/Other
   through existing projection. Verify partitioned totals, restart and unchanged
   budget/allowance scope before release claims.
8. **Run the cross-repository acceptance slice.** Use the exact Desktop/GetTok
   candidates and the payment-qualified profile; retain evidence and limitations.

The portal action uses the system browser and existing browser login. Main
validates the origin/path policy before opening it. Do not append Desktop
credentials, accept a free-form renderer URL or reconstruct a Paddle management
URL from an untrusted subscription identifier.

## Required rejecting and recovery cases

These cases feed the validation owner's matrix; they are planned assertions,
not completed runtime tests. Use native server integration tests for database
and ownership behavior, Desktop tests for local state/custody, and real E2E for
the browser-return and CLI boundaries.

| Case | Required result |
| --- | --- |
| Cancel login, then receive an old callback | Old attempt cannot connect or replace the account |
| Two login attempts complete out of order | Only the active generation is published |
| Code consumed, local persistence fails | UI reports incomplete connection and follows bounded recovery |
| Browser session/central access revoked before key replay | Native sensitive-access denial remains effective |
| Key creation commits and the response is lost | Recovery identifies the same app-owned operation; no duplicate live key |
| Same operation ID with different recipient or funding selection | Server rejects the conflict |
| Same literal submitted for another teammate/endpoint | Existing immutable-owner rejection remains effective |
| Account switched during status/setup/refresh | Old results cannot alter the new account or historical ownership |
| Remote revoke succeeds and its response is lost | Reconciliation confirms revocation without recreating the key |
| Offline logout with an active CLI | UI distinguishes local stop from remote revocation and follows the accepted running-work policy |
| Subscription expires while a CLI continues | Native request checks and chosen in-flight policy govern; no hidden wallet/key fallback |
| Application grant remains valid after paid access expires | Account/status/portal remain available while new inference is denied |
| Renewal succeeds while Desktop is offline | Only the verified successor becomes eligible; a later stale client cannot undo the controlled handoff |
| Lead configured separately | UI and real launch agree on the lead's actual provider and key |
| Successful empty analytics versus failed query | Empty is zero usage; failure stays unavailable |
| Unlimited, missing and zero allowance | Three distinct display outcomes; invalid data never grants access |
| Non-UTC server and delayed settlement beyond 24 hours | Buckets and correction totals remain attributable to the original source |
| Same payer uses two projects plus an external client | One native allowance is consumed; Desktop does not claim its own rows explain all account usage |

## Scope estimate and handoff

The [owning estimate](gettok-native-subscription-decisions-and-estimates.md)
defines E1 and E2. The following repeats those inputs for implementation routing,
not as an additional subtotal. P means handwritten production/integration code;
T means incremental tests/fixtures. Generated output, docs and deployment work
are excluded. The owning table controls any subsequent estimate revision.

| Part | P | T | Engineer-days | Included boundary |
| --- | --- | --- | --- | --- |
| E1. Desktop TypeScript/TSX | 1,000–1,930 | 450–850 | 6–12 | Native picker/card/header, main authorization/custody, recipient setup, existing launch/usage integration and retained GetTok separation |
| E2. Existing GetTok native authorization | 800–1,500 | 400–750 | 5–9 | Native client authorization, app-owned key lifecycle and bounded status surface |

The owner-selected card/ring/picker layout replaces the earlier UI subset.
Provider separation is additional work: 200–430 P and 100–200 focused T are now
inside the revised E1 row. Ring/status presentation is approximately 90–190 P
inside its UI subset, not a second increment. These are estimates, not measured
diff sizes; the owning estimate explains overlap and remaining uncertainty.

T assumes reuse of existing native PostgreSQL, Desktop and gateway scenario
harnesses. It estimates additional behavior cases and fixtures, not rebuilding
standalone suites. Inventory the actual reusable fixtures before implementation;
missing callback, storage or cross-repository support changes the owning
estimate. Neither a small T range nor reused setup proves coverage, and required
counterexamples must not be removed to meet a line target.

E2 is principally Go, with bounded consent-UI integration included under the
owning language assumptions; it is not an all-TypeScript server estimate. Paddle,
calendar periods, renewal-key handoff and overrun treatment have their separate
E3/E4 and selected Q4-A rows; do not count them again as Desktop work.

The owning table records complexity, expected reliability, fitness confidence
and estimate confidence per row. Its days assume existing prerequisites and
focused review. These are engineering judgments, not delivered behavior,
probability, SLA or a schedule commitment; source and integration spikes may
change them without reducing the required acceptance behavior.

Handoff requires a documented contract, resolved dependent choices, qualified
storage/runtime profiles, migration/recovery notes and the exact source-bound
evidence defined by validation. Documentation review alone completes none of
those runtime requirements. Keep initial enrollment and rollout with the launch
owner instead of creating a second activation mechanism in Desktop.

## Source references

- [Desktop gateway ownership, runtime boundary and test stand](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/README.md).
- [Immutable key owner and binding behavior](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/main/application/GatewayProviderService.ts).
- [Claude, Codex and OpenCode runtime mappings](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/main/adapters/output/GatewayRuntimeMappings.ts).
- [Existing member-runtime restrictions](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/main/services/team/provisioning/TeamProvisioningMemberGatewayRuntime.ts).
- [Current credential storage and secure-backend policy](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/main/services/extensions/apikeys/ApiKeyService.ts).
- [Main-only PR Monitor credential-store pattern](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/pr-monitor/main/infrastructure/githubCredentialStore.ts).
- [Existing GitHub authorization attempt and refresh state](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/pr-monitor/core/application/deviceAuthorization.ts).
- [Gateway analytics response requirements](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/gateway-provider/main/adapters/output/HttpGatewayClient.ts).
- [Usage import, stabilization and amount classification](https://github.com/777genius/agent-teams-ai/blob/ece8522d7768e25fcc68de63dbb96ccba68c28f6/src/features/token-usage/main/infrastructure/GatewayUsageImporter.ts).
- [Native GetTok key creation and sensitive-access continuity](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/apikey/httpapi/key_handler.go).
- [Native GetTok funding and optional analytics response](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/usage/httpapi/public_handler.go).
- [Native subscription display sentinel and window semantics](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/billing/subscription.go).
- [Native funding selection and in-flight excess rules](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/docs/domains/routing_and_billing.md).
- [MCP OAuth administrator/resource boundary](https://github.com/get-tok/get-tok/blob/3cf5b613627c5e5ee793dd2871d2bd559d656252/backend/internal/identity/provider/mcp_oauth.go).
- [Current Management ownership and implementation status](https://github.com/agent-teams-ai/agent-teams-management/blob/main/README.md) and [current shared administration direction](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/ecosystem-vision.md#management-and-shared-administration) are owner navigation, not pinned implementation evidence.
