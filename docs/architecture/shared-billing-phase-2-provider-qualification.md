---
id: architecture.shared-billing-phase-2-provider-qualification
type: architecture
status: proposed
owner: architecture/integration
summary: Qualify the controlled Flexprice provider build and Commerce-owned payment boundary without duplicate commercial state.
related:
  - ADR-0011
  - architecture.shared-billing-flexprice-implementation-plan
  - architecture.shared-billing-flexprice-critical-review
  - architecture.shared-billing-phase-1-host-shadow
  - architecture.shared-billing-phase-3-rollout-operations
  - architecture.shared-billing-review-and-decisions
---

# Shared Billing Phase 2 Provider Qualification

Part of the [implementation plan](shared-billing-flexprice-implementation-plan.md).
Provider implementation belongs to the owner-created
[Flexprice compatibility fork](https://github.com/agent-teams-ai/flexprice-compat).
Its [compatibility plan](https://github.com/agent-teams-ai/flexprice-compat/blob/main/compat/plan.md)
owns provider-local files, migrations and algorithms. This document owns the
cross-product contract, dependency order and acceptance evidence. It does not
require another repository or a second payment service.

## 1. Separate usage qualification from payments

The first usage profile accepts immutable operational observations from Phase 1.
It must not create spendable credits or another canonical customer debit.
Publisher acceptance, logical meter contribution, rating and reconciliation are
different facts; a test only qualifies the stages it actually observes.

Payment qualification is a separate capability. It consumes a Commerce-owned
payment intent and returns provider facts. It must not grant a Flexprice wallet
credit, create canonical subscriptions or decide entitlement. Exclude a capability
that requires dual authority until that conflict is resolved.

Both lanes can proceed with host development. Sandbox prerequisites do not block
local DB/contract tests, and local tests cannot be reported as Paddle qualification.

## 2. Step P0 — controlled source and build

Initial fork main is `409ade1266dffecf172dcf47654554fb3b8dadad`; its source tree is
`2e81f5a4192c334b7fd43d3bee6c8257cbf1ac8c`. The earlier targeted defect baseline is
`bfd81d7bc373b6b4fb25681df0a2b3b1973662e8`. The
[critical review](shared-billing-flexprice-critical-review.md) binds findings to
exact paths/blobs. Fork availability is not build or payment qualification.

| Owned surface | Purpose |
| --- | --- |
| `compat/README.md` | Fork ownership/classification, maintained scope and navigation |
| `compat/plan.md` | Provider-local phased implementation and tests |
| `compat/source-lock.json` | Immutable upstream source/toolchain and bounded change policy |
| `compat/check_source.py` and tests | Read-only source/provenance validation; no provider-runtime claim |
| Existing Docker/build definitions | Reproducible image from pinned dependencies |
| Existing Paddle files, workflow, migration/repository helpers and tests | Corrections in the original adapter |
| Owning native CI | Exact-source tests and source-to-image evidence |

1. Verify base and maintained diff. Record source, toolchain/SDK, dependency pins,
   license/provenance and build arguments. Never use moving `main` as a release pin.
2. A real fork can carry ordinary commits. Do not maintain a second mirrored patch
   series unless release tooling needs it; derive any patches from one source.
3. Bound changed paths to the actual Paddle/webhook/payment workflow, necessary
   schema/repository helpers, focused tests and build metadata. Explain shared
   helper effects and regression scope rather than broadening a blanket allowlist.
4. Preserve inherited workflow effect boundaries. Fork source validation must not
   accidentally publish upstream images, mutate vendor infrastructure or require
   copied production secrets. Qualification jobs use explicitly configured test
   environments; do not disable existing required validation to obtain green CI.
5. Run native tests, then build and record image digest/SBOM/provenance. Deploy that
   digest to isolated DB/queue/Redis/ClickHouse/workflow services as applicable.
6. Capture effective deployment configuration. Source defaults and Helm values
   alone cannot establish the actual running consumer/dedup settings.
7. Requalify base upgrades deliberately. No automatic rebase of financial changes.

Local consumer Docs admission remains pending separately from production
qualification. The [inspected central bootstrap observer](https://github.com/agent-teams-ai/.github/blob/7bcfb8a94cf3ff0f35cb962c3a26bbc856a4cc13/scripts/repository-bootstrap-observation.ts) excludes external forks before
stack checks, so this fork is `not_applicable_external_fork`, not a Go
`unsupported_stack_pending` blocker. Follow the exact applicable owner route;
source tests and applicability metadata do not certify runtime behavior.

## 3. Step P1 — usage endpoint qualification

Inputs carry explicit connection/customer/product, source identity/schema,
occurrence time and measured quantities. Merchant/Application/account references
come from trusted enrollment. A provider must not choose a customer by email,
reprice a canonical debit invisibly, or share product meters accidentally.

1. Confirm the exact documented single-event request and 202 acknowledgment,
   including echoed event ID and bounded payloads.
2. Send one disposable event. Record publisher receipt separately from eventual
   meter/rating observation using the same logical identity.
3. Replay same ID/body within the configured horizon; prove one logical meter
   contribution. Send a distinct-ID control that contributes separately.
   Changed-body/same-ID behavior must be explicit and preserve the original fact.
4. Qualify delayed consumption and eventual ClickHouse reads. Intermediate raw
   row counts are not automatically logical billable contribution counts.
5. Inspect rendered single-event Redis dedup and consumer-enable settings. Source,
   Helm and bulk defaults differ; retain the effective config with image evidence.
6. Exercise Redis failure in the disposable environment. The inspected source
   continues after lock-acquisition errors, so TTL alone cannot authorize safe
   ambiguous replay under that supported failure.
7. Exercise lost acknowledgment before/after insertion, consumer retry, restart
   and replay beyond horizon. Reconcile the original ID; do not generate a new
   identity to conceal an uncertain old contribution.
8. Enable ambiguous retry only if the exact deployed contract preserves dedup
   under supported failures. Otherwise hold/reconcile even if normal replay passes.

Exit evidence names quantities, meter namespaces, effective dedup/failure semantics,
maximum automatic replay age and aggregation observation. Fail-open Redis behavior
keeps ambiguous retry disabled; ordinary delivery may still operate with explicit
holds, bounded exposure and a reconciliation procedure.

## 4. Step P2 — Commerce-owned payment intent

The request binds connection, Merchant/Application, Commerce account, operation
ID and invoice/offer revision. It carries currency, exact amount/unit, item
fingerprint and selected tax-quote policy. Provider customer mapping is explicit
inside the connection. The same operation cannot silently change payer or amount.

The result carries provider transaction/payment identity, status, observed totals,
correlation and source event/version. A checkout URL is not a completed payment.
HTTP/workflow success or a local payment row is not proof of invoice reconciliation
or Commerce credit fulfillment.

| Concept | Owner | Mutation rule |
| --- | --- | --- |
| Offer, price version and entitlement | Commerce | Provider consumes the selected immutable version |
| Payment purpose / operation | Commerce-facing contract | Immutable account, amount, currency and source revision |
| External charge | Delegated provider connection | One unresolved mutation under the appropriate durable fence |
| Provider payment observation | Flexprice adapter | Replayable by external transaction identity |
| Credit grant/subscription transition | Commerce | Idempotent once per accepted payment transition |
| Tax quote / collected tax | Explicit quote-and-collection policy | Quote and actual total reconcile; no double taxation |

Do not reuse Flexprice `wallet_topup` / `PURCHASED_CREDIT_INVOICED` for Commerce
credits. Those native flows create Flexprice wallet state. Prove provider-only
one-off collection or exclude the capability from the supported profile.

## 5. Step P3 — charge correlation and uncertainty

Change the existing Paddle adapter and invoice workflow using the pinned official
SDK. Provider-local implementation details stay in the fork plan; its externally
observable contract must satisfy these steps:

1. Persist immutable operation intent before provider mutation: tenant/environment/
   connection, invoice/operation, subscription where applicable, item/amount/
   currency fingerprint and correlation reference.
2. Persist a fenced dispatch marker before HTTP. Timeout/crash afterward becomes
   unknown outcome, never permission for another charge.
3. Serialize unresolved immediate charges at the connection/subscription boundary.
   Do not hold a DB transaction open across the Paddle call.
4. Use operation metadata only where the exact endpoint preserves it. Verify its
   sandbox round trip. An SDK field does not prove API behavior; correlation
   metadata is not server-side idempotency.
5. Reconcile operation metadata plus the full fingerprint. Zero candidates stays
   pending/unknown; multiple or conflicting candidates are held. Never choose the
   newest transaction to make the workflow progress.
6. Workflow/activity retry resumes the stored operation. It cannot repeat an
   unknown external mutation directly.
7. After observation, mapping and invoice projection remain repairable without
   another charge. A lease fences the worker, not whether Paddle already acted.

State meanings include `prepared`, `dispatch_started`, `outcome_unknown`,
`observed`, `mapped`, `failed` and `held`; reuse compatible existing names where
possible. Each transition must state its durable evidence and retry authority.

## 6. Step P4 — webhook custody and local repair

Verify the unchanged raw body using the correct connection secret. Persist verified
provider event identity and payload under tenant/environment/connection scope
before 2xx. Classify unsupported events durably. Supported malformed events or
failed reducers cannot be silently acknowledged as applied.

- Enforce transaction identity uniqueness in the database; count-before-create
  is not concurrency control.
- Derive bounded payment idempotency from the external connection/transaction,
  not only invoice/amount/currency: two distinct payments can share those fields.
- Existing-payment replay resumes missing mapping, success and invoice stages.
  Payment existence is not event completion.
- Make each local stage repairable after crash or DB error. Best-effort deletion
  must not disguise an uncertain partial success.
- Preserve the exact subscription bootstrap exception; do not ignore every
  transaction that happens to contain a subscription ID.
- Distinguish duplicate delivery from different events describing one transaction.
  Retain ordering, source revision and adverse payment facts.
- Bound retry, poison-event handling and retention. Preserve unsupported evidence
  without allowing it to change commercial balances.

Commerce alone reduces accepted provider observations into credit/subscription
transitions. Provider replay cannot invoke native Flexprice wallet completion as
another fulfillment route.

## 7. Step P5 — one-off collection, tax and lifecycle

A standalone purchase must not acquire an artificial recurring subscription to
fit the subscription-charge API. The provider-only operation starts from an
immutable Commerce offer/invoice, creates the supported Paddle transaction and
stores its exact returned mapping before exposing checkout details.

1. Validate payer, Merchant/Application, product, amount, currency, offer version
   and connection. Browser selections do not authorize arbitrary provider IDs.
2. Obtain an appropriate tax/amount preview for the test customer/address and
   explicitly configured product tax category. Record quote identity, expiration
   and inclusion rules; a hardcoded default category is not qualification.
3. Compare preview with the Commerce-authorized contract/ceiling. Refresh customer
   acceptance or fail safely when totals change; never silently charge a different
   total or apply both providers' tax calculations.
4. Persist returned transaction and checkout mapping. Uncertain create remains
   unknown/held; do not issue a replacement checkout blindly.
5. Verified completion creates one provider observation, then one idempotent
   Commerce grant in its own transaction. Preserve causal identity without
   cross-context SQL or shared unit of work.
6. Expired, abandoned or canceled checkout does not grant credits. Define delayed
   payment semantics: cancellation alone cannot prove that payment did not occur.
7. Partial/full refunds, adjustments and disputes carry separate operation/event
   identities, preserving the original payment and usage facts.
8. Credits already spent create a Commerce debt/hold under its policy. Provider
   code cannot invent another credit or silently reverse a different balance.

Exclude unqualified tax/currency/payment combinations from the supported profile.
Do not expose every native provider route as supported merely because it exists.
No second Paddle client or payment service is needed.

## 8. Sandbox and fault matrix

| ID | Scenario | Required result |
| --- | --- | --- |
| P01 | Interleaved invoices on one subscription | Each maps only to its own operation/transaction |
| P02 | Provider acts, HTTP response lost | One effect; unknown preserved and reconciled |
| P03 | Provider acts, mapping commit fails | Bind original transaction without another charge |
| P04 | Concurrent workers/activity retries | Durable operation fence prevents duplicate mutation |
| P05 | Zero/multiple correlation candidates | Held; no newest-transaction fallback |
| P06 | Concurrent duplicate webhook | One inbox identity and idempotent reducer effect |
| P07 | Different event IDs for same transaction | Repair missing stages without duplicate payment/grant |
| P08 | Different transactions, same invoice/amount | Distinct observations retained; no identity overwrite |
| P09 | Payment insert succeeds, invoice update fails | Replay repairs invoice rather than short-circuiting |
| P10 | Malformed supported / unknown event | Retained classified disposition, no fake completion |
| P11 | Standalone purchase without subscription | Exact mapping; only Commerce grants credit |
| P12 | Checkout canceled/expired, delayed payment follows | Explicit reconciled policy, no assumed absence of effect |
| P13 | Quote expires or totals/currency disagree | Refresh/hold, no silent overcharge |
| P14 | Refund/dispute repeated or late | One Commerce adverse transition, original facts retained |
| P15 | Two connections sharing customer email | No cross-connection account reuse |
| P16 | Usage replay, Redis failure and TTL overrun | Accurate contribution and held unsafe replay |
| P17 | Restart/restore during unknown operation | Reconcile before new mutation |
| P18 | Derived rating differs from Commerce terms | Visible drift; provider cannot rewrite canonical terms |

Run deterministic unit and real DB/race cases before sandbox. Sandbox evidence
identifies exact source/image/config, disposable connection, operation/event IDs,
external observation and local reduction result. Keep secrets and personal
payment details out of source and evidence artifacts.

## 9. Completion gate

Qualification is per capability/profile, not a blanket “Flexprice ready” flag.
Publish tested API version, quantities/currencies, lifecycle events, unsupported
cases, retry horizon, credential scope and runbook. Bind that profile to image
and deployment config; requalify materially changed inputs.

If credentials, a permitted test merchant or API access are absent, finish source
and local tests and report the exact missing sandbox prerequisite. Do not use
live charges as an implicit substitute. A mock, readable fork or passing Python
source validator is not payment qualification.
