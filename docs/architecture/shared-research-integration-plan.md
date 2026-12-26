---
id: architecture.shared-research-integration
type: architecture
status: proposed
owner: architecture/integration
summary: Proposed research follow-through for deployment convergence, commercial authority and authorized views.
related:
  - ADR-0005
  - ADR-0007
  - ADR-0010
  - architecture.platform-orchestrator-boundary
---

# Shared Research Integration Plan

## Context

Proposed follow-through dated 2026-11-03 for source-backed competitor research.
The shared [Paperclip source dossier](https://github.com/agent-teams-ai/engineering-research/blob/12c40892e805944719d6fbec14d2c26874803b2c/docs/competitors/paperclip.md)
was published in [Engineering Research PR #1](https://github.com/agent-teams-ai/engineering-research/pull/1) at commit
`12c40892e805944719d6fbec14d2c26874803b2c`. The [shared research index](https://github.com/agent-teams-ai/engineering-research/blob/main/docs/README.md)
is the maintained discovery route. Shared facts, comparisons and methods belong
centrally. The central corpus merged to `main` on 2026-11-05; publication accepts
no product policy. Platform retains its own architecture, decisions, integration
mapping and qualification.

The source review inspected Paperclip at
[`61e8d5c7eb097664958e00c30ccd88bb51359043`](https://github.com/paperclipai/paperclip/tree/61e8d5c7eb097664958e00c30ccd88bb51359043).
No competitor tests or fleet benchmark were executed for this documentation
change. Its resource quotas, execution ownership and bounded authorized viewer
delivery are positive evidence; a limitation in configuration reconciliation
or steady-state topology does not invalidate those protections.

## Ownership and boundaries

[ADR-0007](../decisions/0007-platform-strategic-context-map-and-first-project-management-slice.md)
owns strategic Platform boundaries. [Commercial Access](../domain/contexts/commercial-access/README.md)
owns entitlements and restrictions, not provider usage accounting or operational
budgets. [Deployment Management](../domain/contexts/deployment-management/README.md)
owns installation intent and signed plans. [Access and Authority](../domain/contexts/access-authority/README.md)
owns product grants, delegation and revocation semantics. Their detailed tactical
models remain proposed where the dossiers say so.

[ADR-0005](../decisions/0005-managed-customer-installation-control.md) owns the
split-control and fenced writer model. [ADR-0010](../decisions/0010-fully-local-v1-and-shared-backend-profiles.md)
owns Fully Local V1 and shared backend profiles. The current deployment manifest,
not research wording, records whether a profile is designed, implemented or
qualified. Orchestrator owns business coordination; Runtime owns technical
execution, capacity, physical cleanup and native custody.

## Model

The rows below propose detail within existing owners and acceptance. They do
not create a new controller, runtime quota service, operational budget domain,
production package or independent qualification gate.

| Priority and question | Existing owner and route | Proposed acceptance refinement |
| --- | --- | --- |
| Before entitlement integration: what does a commercial restriction mean? | Commercial Access and the receiving product capability | Map one exact entitlement/restriction revision into a narrow accepted capability. Distinguish commercial permission, technical resource quota and operational budget. Reducing an entitlement must not silently expand authority while its projection catches up. |
| Before deployment integration: which revision is authoritative? | Deployment Management and [managed installation control](managed-installation-control.md) | Show desired, customer-accepted and observed revisions separately. A stored configuration or successful create request does not establish applied policy. Retain signed plan, customer acceptance and fenced writer identities. |
| Before changing a live profile: is the field mutable? | Deployment profile and installation owner | Classify selected fields as immutable with deliberate replacement, or mutable through an explicitly supported reconciliation operation. Do not infer update semantics from create-if-absent behavior. Avoid a universal infrastructure controller. |
| During reconciliation: can stale work enlarge access? | Installation writer and Access and Authority | Race two reconcilers, change quota/network policy while work runs, lose an acknowledgement and restart on an older revision. Reject stale writer expansion; expose pending, degraded or reconciliation-required state honestly. |
| During view delivery: who may observe which detail? | Owning Platform query capability and client delivery edge | Separate bounded latest summaries from explicitly selected detailed streams. Check current authorization at the applicable boundary; qualify subscription bounds, slow viewers, revocation, replay gaps and resynchronization. Runtime receipts remain their own authority. |
| During cross-product integration: what is completed? | Existing [Platform-Orchestrator review](platform-orchestrator-review/README.md) | Keep installation reconciliation, scope admission, Run admission, runtime allocation, dispatch and physical cleanup distinct. Removal or revocation may complete its own boundary while cleanup remains pending elsewhere. |
| Before profile qualification: what fleet is actually supported? | Deployment manifest and existing qualification owner | Record one large tenant and multiple tenants, active executions, sessions, pending work/bytes, viewers, pools, hosts, provider limits, output and cleanup debt. Qualify local, self-hosted and managed deployment compositions separately. |

### Practical sequence for entitlement and deployment integration

For the selected entitlement or deployment slice, first freeze the meanings and
owner mapping of the fields that slice consumes. Then define one concrete
installation change with
its accepted/preconditioned state transition and failure outcomes. Add the
smallest disposable integration that can falsify stale-writer rejection and
truthful observed state. Reuse the existing review matrices and executable
specification where they cover the same invariant; record uncovered behavior
there instead of creating another model of the same authority.

Keep full local and self-hosted capability in scope under the accepted profiles.
A local deployment need not instantiate Kubernetes resources. Profile selection
and provider infrastructure remain composition/adapters; core use cases consume
narrow capabilities. Managed BYOC retains customer-side acceptance and short-lived
writer fencing. Platform has no standing customer-cloud administration or
decryption path; raw provider credentials stay out of Platform and Orchestrator,
with AR using the declared customer-owned secret reference or ephemeral injection
boundary.

For views, first deliver bounded summaries for a real product journey and one
selected transcript route where that journey needs it. Bound retained bytes,
item count and subscription cardinality, and make gaps explicit. A separate
presentation service is an implementation alternative only after measured load
or isolation needs justify its extra failure and deployment boundaries.

## Fleet and rollout follow-through (2026-11-27)

The [research action index](https://github.com/agent-teams-ai/engineering-research/blob/e2a5f6c47e008f93094dc88ed39ea9618722f28d/docs/lessons/preimplementation-decisions.md#priorities-before-the-affected-implementation)
routes the latest source-backed findings to existing owners. The commitments
below guide the affected design; exact multi-cell and compatibility choices
remain proposed. They do not promote a deployment profile or add a release gate.

The [managed installation contract](managed-installation-control.md#distinct-authority-dimensions)
already separates desired revision, enrollment incarnation, local authority
epoch, writer lease and product/runtime generations. Its acceptance, recovery
and custody rules close those baseline findings; retain them instead of creating
another authority model. [Deployment profiles](deployment-profiles.md#scaling-rules)
keep stable identities, standalone independence and evidence-backed qualification.

1. **Placement ownership.** Platform owns managed installation intent and
   deployment topology. Orchestration Scope retains Project-to-runtime binding
   authority under [Orchestrator ADR-0079](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/3dccf2c53bf11f3939a19734a58f5e64d96673d0/docs/decisions/0079-runtime-authority-binding-cutoff-and-disposition.md).
   A route directory or observation cannot become a second binding writer.
   Keep physical cell placement out of stable product identity and do not move
   an existing Run implicitly when a routing or installation revision changes.
2. **Future physical moves.** A separately selected cross-cell profile must
   preserve original command IDs/digests, receipts, deduplication/tombstones,
   pending outbox work and unresolved obligations through each owning transfer
   boundary; do not assume atomic commit across stores. Name source fencing,
   destination staging, the authority handoff and recovery at each durable step.
   AR retains physical execution custody;
   lease expiry, a copied database or a deployment status does not prove release.
   This is a future profile refinement, not first-slice migration implementation.
3. **Mixed-version rollout.** Keep desired, accepted, staged, active and observed
   states distinct. A deployment or readiness ACK does not prove useful work
   by the intended generation. The receiving owner checks actual contract and
   capability versions; retain compatible old recovery/cleanup paths until
   their obligations end. Rollback to compatible content uses fresh authority,
   never an old epoch. Reuse existing [upgrade and rollback](managed-installation-control.md#upgrade-and-rollback)
   policy and owner receipts rather than a second update controller.
4. **Partition and revocation.** Access and Authority and the receiving owner
   specify the applicable freshness/cutoff and fail-closed boundary. Test stale
   grants, lost Platform connectivity, delayed revocation and restored state;
   no layer may expand another owner's authority or silently weaken isolation.
   Preserve [bounded offline reconciliation](managed-installation-control.md#offline-and-recovery)
   under accepted unexpired evidence. Do not require a synchronous Platform
   lookup on every agent step; delegated/local evidence needs its declared
   freshness and receiver enforcement, and uncertain effects remain unresolved.

Reuse the existing [cross-repository review matrices and failure traces](platform-orchestrator-review/README.md)
for stale-writer rejection, lost ACK, mixed versions and one isolated tenant/cell
while unrelated admitted work continues. Add only uncovered cases for the
selected profile. These are documentation targets, not executed qualification,
a new shared scheduler, or permission to rewrite accepted ADRs.

## Long-lived client contracts follow-through (2026-11-28)

The [decade-scale architecture study](https://github.com/agent-teams-ai/engineering-research/blob/main/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md)
records source-backed findings and counterevidence. Platform already has typed
readiness, command replay, generation fencing, split installation authority and
retirement epochs. The remaining work below makes the first relevant external
contract explicit; it does not reopen those foundations.

| First real seam | Existing owner and plan | Missing precision and first falsifier |
| --- | --- | --- |
| Expose Project preparation through a public adapter | [Project Management outcome contract](../domain/contexts/project-management/README.md#proposed-client-facing-outcome-contract) | Stable machine reasons, safe typed details and recovery mapping. Localize an error, supply an unknown detail, revoke an offered action and lose a dispatch ACK; client behavior must preserve the owner's safety semantics. |
| Expose an editable placement/release setting | [Deployment Management effective-setting contract](../domain/contexts/deployment-management/README.md#proposed-effective-setting-contract) | Effective value, source/scope/revision, apply timing and reset behavior. Change a parent default between preview and apply and during an upgrade; the view must explain or reject the change. |
| Promise a portable Project record | [Project Management portable-record boundary](../domain/contexts/project-management/README.md#proposed-portable-record-boundary) | Readable archive, logical import and execution continuation are separate promises. Read allowed records without the original service; reopening a retired target or unauthorized foreign-tenant mutation must be rejected, without dispatching historical effects. |

Complete each selected contract in its existing owning feature/decision and
adapter fixtures before that surface promises the behavior. The PostgreSQL
scope-admission increment can proceed independently. Later placement settings
and export are triggered by their own selected capabilities; these rows do not
require implementing them now or completing all products before one useful slice.

Project Management remains the owner of its result semantics and records;
Deployment Management owns its plan settings. Access and Authority, Identity,
Commercial Access, Orchestrator and Runtime keep their own decisions and exports.
Client-facing explanation cannot become a second authority. The common
[evolution-readiness guide](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/evolution-readiness.md)
provides agent guidance; this plan routes to concrete owners rather than copying
organization policy or adding a universal errors/configuration/export framework.

The linked owner sections distinguish inspected source and existing test source
from proposed acceptance cases. No new public compatibility promise, supported
deployment profile or executed product E2E follows from this documentation.

## Platform managed documentation admission

The managed admission observations and follow-through below retain their dated scope.
Current [ordinary documentation checks](engineering-foundation-adoption.md#ordinary-documentation-checks)
follow the existing owner guide and do not require this managed migration.
Any future opt-in managed installation still needs its own explicit authority.

Use existing [Central incident #477](https://github.com/agent-teams-ai/.github/issues/477)
as the execution record. This plan's `architecture/integration` owner carries
Platform's consumer evidence and handoff there; the existing Central source and
admission owners retain authority over the compatible mechanism or transition.
A reviewed planning handoff can be complete while that shared-toolchain incident
remains open; it does not qualify product contracts or block independent design.

At inspected Platform main `7b3b271ed33c6c477470d4358797af64fd1e4a57`, the
[managed state](https://github.com/agent-teams-ai/agent-teams-platform/blob/7b3b271ed33c6c477470d4358797af64fd1e4a57/architecture/foundation/docs-protocol-managed-state.json)
binds repository `1319378484` to generation-2 `docs-2026-10-03-stable31` and the
b304 caller. The [actual default-branch authorization](https://github.com/agent-teams-ai/agent-teams-platform/actions/runs/46206568625/job/141170533959)
failed with `DOCS_GATE_POLICY_REJECTED` before consumer checks. Platform managed
admission remains failed at this checkpoint; passing native documentation checks
does not repair it.

[Central PR #486](https://github.com/agent-teams-ai/.github/pull/486), inspected at
`9fe56c877016fa797c1979173d89c21ff4895fad`, has a
[finite subject set](https://github.com/agent-teams-ai/.github/blob/9fe56c877016fa797c1979173d89c21ff4895fad/scripts/docs-b304-policy-types.ts)
of Runtime, Token, EF and Orchestrator. Its merge alone supplies no Platform
transition or successful Platform admission. Re-read its actual scope before
preparing follow-through; this plan neither extends that source nor selects a cohort.

For the next Platform managed Docs adoption, use this route and completion criteria:

- Record the Platform-specific route under #477: a reviewed compatible Central
  mechanism or an explicitly authorized Platform transition. Re-read the live
  policy, registry, caller/source and managed state. A migration must bind this
  repository, exact source/preimage, an eligible qualified cohort and its
  authorized transition/rollback edges, preserving existing rollout order.
- Before declaring adoption or recovery complete, require actual Platform
  default-branch authorization, structural, qualification and aggregate check
  success on the selected head. Retain the original
  run/attempt/jobs and policy, source, receipt and observed-cohort identities
  through the existing admission records; another consumer's success is insufficient.
- Exercise the selected mechanism's accepting mixed-generation case and rejection
  of malformed or unauthorized coordinates, wrong repository binding and stale
  source/receipt evidence. Preserve unaffected consumers and existing protections;
  skipped gates, caller-only pin changes or rewritten immutable evidence cannot
  satisfy completion. Keep #477's Platform outcome open until these results exist.

## Evidence and open decisions

Read [deployment profiles](deployment-profiles.md),
[managed installation control](managed-installation-control.md), the
[Platform-Orchestrator boundary](platform-orchestrator-boundary.md) and its
[review index](platform-orchestrator-review/README.md) before applying these
lessons. Existing immutable research links and owner-specific matrices remain
valid historical evidence. Central publication cannot accept a proposed
cross-system wire contract or promote a deployment profile.

The shared [evaluation method](https://github.com/agent-teams-ai/engineering-research/blob/12c40892e805944719d6fbec14d2c26874803b2c/docs/methodology/evaluation-methodology.md)
and [decision cards](https://github.com/agent-teams-ai/engineering-research/blob/12c40892e805944719d6fbec14d2c26874803b2c/docs/lessons/preimplementation-decisions.md)
distinguish inspected source, existing upstream tests, reported component evidence
and unexecuted product qualification. The [source inventory](https://github.com/agent-teams-ai/engineering-research/blob/12c40892e805944719d6fbec14d2c26874803b2c/data/source-inventory.json)
retains original evidence identities; Platform's boundary and review matrices
remain local. Do not infer
active-fleet capacity from package/module counts, controller fixtures or
Runtime's ordinary S1-S5 program; its separate C0-C3 capacity delivery owns that
technical envelope. Cross-pool global/tenant/provider accounting needs one
explicit authority in the responsible product, not independent whole-allowance
counters in every pool.

This change adds documentation only: zero production implementation lines.
Future estimates subtract already-planned installation, authority and client
work and count the remaining slice once. Concrete alternatives receive the
repository's confidence, reliability and complexity scores with scoped
production, test and deployment costs when an implementation decision is needed.
No new production package or profile is admitted by this proposal.

## Evolution-readiness application (design guidance)

The organization [evolution-readiness proposal](https://github.com/agent-teams-ai/.github/blob/ea13fbfc7965fce16d9af3c4d7cf8dcca6ff6d29/docs/architecture/evolution-readiness.md)
supplies the common authoring and evidence baseline. These owner-local
applications are proposed design guidance, not new grants or adopted
deployment profiles.

- Deployment Management keeps desired/accepted/staged/active/observed
  revisions and rollout eligibility at its existing owner. Preserve mixed
  version and fresh-authority rollback semantics before implementing a
  cohort; use LMU only for the real qualified replacement operation, not
  another deployment controller.
- Project Management preserves stable logical identities and explicit
  authorized export/import and deletion epochs. Separate physical backup,
  installation transfer and mergeable offline drafts; do not introduce
  two authoritative writers for execution, grants or commercial state.
- Access and Authority retains subject, actor, audience, scope, expiry and
  current receiver enforcement; optional workload identity federation
  and delegated/local evidence must fit existing IAM decisions.
- Commercial Access and evaluation owners retain their own authoritative
  criteria and receipts; model quality/rollout eligibility cannot imply
  permission or a second budget authority.

Use existing review matrices and deployment/profile qualification for
stale grants, wrong cohort, incompatible rollback and restored/deleted data.
Reuse existing GM/EF/LMU mechanisms and Foundation evidence routes where
applicable; the local first profile does not require an extra flag server,
identity federation, sync engine, global version schema or new shared
scheduler. Select stronger guarantees only with a named consumer and
deliberately rejecting evidence.

## AgentField follow-through (2026-11-30)

The [pinned AgentField audit](https://github.com/agent-teams-ai/engineering-research/blob/253e4308d916064d91f8651b07cfda46c43653c6/docs/competitors/competitor-watchlist.md#agentfield-targeted-source-audit-2026-11-30)
retains exact upstream source, positive patterns AF-P01-P12, limitations
AF-A01-A12, proposed counterexamples AF-E01-E10 and conditional alternatives
with scores and sizing. Shared facts remain there; this section concerns
Platform applicability only. No upstream tests or deployment were executed,
and no accepted decision or profile qualification is changed.

| Finding and priority | Existing owner | Proposed design evidence |
| --- | --- | --- |
| P0, AF-A06/A07/E05 | Platform Access and Authority, shared Identity, [authority matrix](platform-orchestrator-review/01-authority-ownership-matrix.md) | AgentField middleware supports default-deny but also unmatched-policy allow for compatibility; its DID replay cache is process-local. Retain fail-closed tenant/principal/resource/operation authority. Test wrong tenant, no matching policy, expired/revoked grant, unavailable decision source and duplicate signed request across replicas/restart. No role/tag-only permission. |
| P1, AF-P08/A02/E09 | Deployment Management, [managed installation control](managed-installation-control.md), Orchestrator Run owner | Investigate canary of pinned profile/manifest versions on new Runs, stable cohort identity, health and rollback evidence. Keep desired, accepted, staged, active and observed installation versions separate from agent definition, worker boot and execution generation. Existing work cannot be silently moved to a new version. Overlap, partition, rollback and revocation must preserve a single writer and AR custody. |
| P1, AF-P04/A05/E03 | Commercial Access and Consumption Governance consumer; AR technical allocator | A process-local concurrency counter or per-pool cap cannot promise a fleet-wide entitlement. Keep one authoritative product allowance with explicit reservations and bounded subdivisions; actual usage, cost and provider estimates are distinct facts. Platform is not a scheduler or runtime grant ledger. |
| P2, AF-P10/E10 | Identity/operation owners and [principal/delegation model](platform-orchestrator-review/03-principal-delegation-model.md) | Explore optional verifiable execution receipts for enterprise audit only with a real consumer. Pin canonical digest, signer/key generation, audience, exact authority basis, operation/result reference, timestamp and revocation evidence. Verify rotation, replay, redaction, retention/deletion and cross-tenant denial. Signature is not proof of AI correctness, permission, or verified completion. No new DID stack or IAM migration. |
| P2, AF-P09/P11/E09/E10 | Existing connector and product owners | External catalogs and shared memory are not authorization; discovery, installation and invocation have distinct permissions and source lifecycle. Defer custom ARD/marketplace and trust federation until a scoped external-agent consumer; never expose customer workspace or raw provider credentials to Platform. |
| P1, AF-P12/A11 | Installation/deployment profile owners | Make first successful managed installation and Run easy, with truthful health/drain/rollback diagnostics. Require versioned signed artifacts and current readiness evidence; handler registrations and idle identities are not active coding-agent capacity. No hidden binary install or telemetry enablement. |

AgentField should not replace Platform, shared Identity, the customer
installation authority, Orchestrator, or AR. Reuse existing typed authority
contracts, scoped receiver enforcement, Get Modular, Extension Foundation
and accepted rollout/lifecycle mechanisms. For the conditional options and
estimated implementation cost, use the central record and subtract existing
owner work before sizing an actual slice. A separate signature service,
marketplace, flag server or fleet scheduler is not authorized. First test
uncovered failure cases in existing owner qualification, without production
credentials or customer environments. Zero production lines in this change.

### Deeper verification and owner follow-through

The [second pinned source review](https://github.com/agent-teams-ai/engineering-research/blob/3b8f8648a78e68292bf5cff64ace0373f69083f4/docs/competitors/competitor-watchlist.md#agentfield-deeper-verification-2026-11-30)
contains AF-R01-R08, thirty immutable source references, eight executed
isolated algorithm probes, counterevidence, alternatives and remaining
real-system E2E experiments. The extracted Go probe is not an upstream
server run or product qualification.

AF-R02 confirms an isolated routing selector treats non-positive weights as default 100 and has no
Run-affinity input. Separate disabled eligibility, cohort/desired revision and immutable selected Run
basis; test overlap and rollback. AF-R03/R05 distinguish request authenticity, durable idempotency,
historical signature validity and fresh revocation: generic upstream VC lookup failure is not proof of
non-revocation. Compare RFC 9421 only if signed HTTP is needed, typed signed receipts versus W3C VC only
for a named portable consumer, and do not add another IAM. AF-R06/R07/R08 require per-worker enrollment,
receiver-enforced binding, verified tenant/principal and fail-closed missing authority; preserve the
existing customer-side installation/custody split and defer external catalog until a real consumer.

Reconcile against current owner tests before any implementation. The
central record explicitly keeps unverified deployment behavior open.
Zero production changes; no adopted ADR, dependency or qualification.

### Retained evidence and owner gap reconciliation

The [third pinned review](https://github.com/agent-teams-ai/engineering-research/blob/d55ef151e3d0f12840764ee6e07041f24e43c7a2/docs/competitors/competitor-watchlist.md#agentfield-evidence-reconciliation-and-owner-gap-review-2026-11-30)
retains the previous eight and eight further executed isolated cases,
exact source/log Git blobs and the current owner evidence inventory.
All 16 cases passed their observation or control assertions, not an
upstream server or product E2E. No existing qualification is promoted.

The new SQLite probe and the upstream connector route establish that zero
can be written but the storage lookup may skip weighted selection; the
projected registration upsert can replace zero with the default. Keep the
operator-owned desired revision separate from runtime registration/health.
Test the real new-Run admission/rollout and rollback boundary, not only
weight acknowledgement. Existing managed installation ownership and
Project Management tests already cover accepted command receipts,
authorization freshness, atomic rollback and stale/cross-tenant controls
within their scoped model. Do not recreate those mechanisms. The upstream
VC tests intentionally ignore unavailable revocation lookup; retain the
distinction between historical proof and current receiver authorization.
No additional identity or rollout service is authorized.

Use the existing owner slices and negative tests for remaining real-system
qualification. No new dependency, production change or accepted decision.

### Signed receipt evidence refinement

The [proof-boundary study](https://github.com/agent-teams-ai/engineering-research/blob/4a9a8ccdb8f306d79542ea50d47963a544983416/docs/competitors/competitor-watchlist.md#agentfield-signed-receipt-proof-boundary-verification-2026-11-30)
retains eight further local signature assertions. The inspected AgentField
execution-VC methods use Ed25519 but do not implement the named W3C proof
suite's signing and serialization pipeline. The signature primitive covers
the typed document, not all proof metadata or unknown raw claims. The
generic verifier does apply separate purpose, time and revocation checks;
this is not a claim that every credential or authorization is broken.
Preserve owner receipts and current receiver authorization as the default.
For a real portable audit consumer, compare an established signed envelope
with a conformant W3C VC implementation, require independent test vectors,
and distinguish historical integrity from current trust and revocation.
No new signing protocol, IAM, dependency or release gate is authorized.

### Released-server evidence refinement

The [released-server verification](https://github.com/agent-teams-ai/engineering-research/blob/ea134a9cf6916080edecde8a0f388d740c058edf/docs/competitors/competitor-watchlist.md#agentfield-released-server-verification-2026-11-30)
retains the hash-verified AgentField v0.1.147 binary identity, three
successful local HTTP experiment scripts and five real-server scenario
groups, separately from the 53 isolated cases. The earlier inability
to acquire the binary is resolved. The control plane and SQLite were
real; worker and receiver were synthetic loopback fixtures.

The actual released-server routing test wrote v1 weight zero and v2
weight 100; four calls still reached v1 and none reached v2.
Re-registering v1 restored its weight to 100. The earlier SQL and
selector findings now have live HTTP evidence for this local profile.
Keep operator-owned desired revision and disabled eligibility distinct
from registration and health. The named-owner relay rejection is also
a useful positive control, not proof of tenant isolation or installation
authority. No new provider, rollout or identity service is proposed.

The initial released-server profile did not cover multi-controller
PostgreSQL, real provider continuation or shared-tenant qualification.
Later sections refine the PostgreSQL evidence. This document
promotes only the competitor evidence class for the tested scenarios;
no qualification of our product, new decision or release gate follows.

### Released Memory authority evidence refinement

The [Memory authority experiment](https://github.com/agent-teams-ai/engineering-research/blob/0db211120c59078fdcca68de82ec971925084192/docs/competitors/competitor-watchlist.md#af-l07--actual-memory-scope-and-caller-identity-boundaries)
adds 32 HTTP assertions on the verified v0.1.147 release, across
two local authorization profiles using a shared synthetic API key.
Registered actor ownership rejection and wildcard history filtering
are positive controls; explicit session/workflow reads and history
retain shared selector semantics. Unsigned identity assertions are
accepted even with DID request authentication enabled. These are
shared-key trust boundaries, not proof of compromise of independently
credentialed tenants or verified DID identities.

Preserve the existing Identity and Authority Provider contracts:
a verified principal and current tenant/resource/action grant must
be evaluated independently of an asserted selector. Check revocation
and stream access through existing receiver enforcement. Do not
create another IAM or promote signed historical receipts to current
authorization. No product qualification, dependency or new gate.

### Released signed DID evidence refinement

The [signed DID experiment](https://github.com/agent-teams-ai/engineering-research/blob/8311cc73702c94458e8a2483956d78dae7b03c2d/docs/competitors/competitor-watchlist.md#af-l08--actual-signed-did-request-and-memory-scope-boundaries)
adds 14 passing HTTP assertions on the verified release. Verified
DID precedence, body tampering rejection, timestamp checks and
same-process signature replay rejection are positive controls.
Two separately signed synthetic agent identities using one shared
API key still share session-scoped access. This is not an
independently credentialed tenant test or a signature bypass.

Use the existing Identity and Authority Provider contracts to bind
verified principal, current grant, resource and action. Signature
verification alone is not authorization; no new IAM is proposed.
Cross-process replay, resource-selector binding and DID revocation
are open qualification questions. No new dependency, adopted
architecture decision, product qualification or gate follows.

### Released worker replacement evidence refinement

The [released worker replacement experiment](https://github.com/agent-teams-ai/engineering-research/blob/35c858927d075a4a3c3db371a13f98d2e5d36c59/docs/competitors/competitor-watchlist.md#af-l09--live-worker-replacement-and-terminal-state-divergence)
demonstrates that accepting a replacement registration does not
prove the old instance has stopped executing. Its delayed response
produced inconsistent terminal execution and workflow records
in the tested competitor profile. The observation strengthens
the existing separation between installation/desired revision,
active registration and owner-verified execution custody.

Keep rollout authorization and receiver-side generation binding
separate from worker health and registration. Preserve existing
Runtime custody and Orchestrator Run ownership rather than
making Platform an execution-state owner. No new fleet service,
dependency, accepted decision or product qualification follows.

### Released automatic recovery and shared capacity evidence

The [automatic handoff experiment](https://github.com/agent-teams-ai/engineering-research/blob/c7e3bdb8b8abb480a8dd419688abac789b166a3c/docs/competitors/competitor-watchlist.md#af-l12--automatic-handoff-before-old-worker-completion)
observed a new Run succeeding before the old worker settled.
The old execution then reported success while its workflow stayed
failed. Early completion before the grace deadline correctly
prevented automatic restart.

The [shared PostgreSQL admission experiment](https://github.com/agent-teams-ai/engineering-research/blob/c7e3bdb8b8abb480a8dd419688abac789b166a3c/docs/competitors/competitor-watchlist.md#af-l13--shared-postgresql-and-per-controller-admission)
confirmed two real controllers each accepting one held invocation
of the same agent, despite each local limit being one. Both
rejected further local admissions and restored capacity after
completion. The knob is process-local, not a fleet-wide budget.

The [concurrent automatic handoff experiment](https://github.com/agent-teams-ai/engineering-research/blob/c7e3bdb8b8abb480a8dd419688abac789b166a3c/docs/competitors/competitor-watchlist.md#af-l14--concurrent-automatic-handoff-on-shared-postgresql)
used an intentional SQL timing barrier in a disposable database.
Both controllers dispatched successors before the source forward
pointer was committed. Both successors succeeded with distinct
Run IDs and the same source and attempt number; only one source
pointer remained visible. This reproduces the documented upstream
limitation, not an uninstrumented race frequency or actual duplicate
external provider effect.

Keep deployment registration and health separate from execution
custody, and distinguish installation-local throttles from an
authoritative shared capacity reservation. A replacement registration
or healthy replica cannot establish that a previous operation stopped.
Preserve existing Platform installation/rollout, Orchestrator Run
and Runtime custody ownership; do not introduce a second scheduler
or make Platform an execution-state authority.
The two-controller tests ran on one hosted Linux runner with real
PostgreSQL 16.16 and a hash-verified v0.1.147 binary. Network
partitions, independent tenants and native provider continuation
remain separate qualifications. No production change, dependency,
new architecture decision or release gate is introduced.

## Paradev implementation reference (2026-12-02; advisory)

[Central source-pinned research dossier](https://github.com/agent-teams-ai/engineering-research/blob/bac02d07ee3bce3a0b4b2efd318ce0510c9597e7/docs/competitors/competitor-watchlist.md#paradev-targeted-source-audit-2026-12-02) (PD-04–06/09/11/15/16). Hosted/remote workspace placement, automation, mobile access, commercial product integration and authorization examples. Compare independent Platform/Orchestrator/Management boundaries, existing authority provider and installation convergence; managed cloud dependencies are not qualification of standalone or BYOC.

Reference only: inspected source and documented claims, no executed competitor benchmark or adoption. First reconcile current owner evidence; preserve accepted decisions, existing gates, and smallest real consumer scope. Review counterexamples and independent evidence before changing any contract. No new implementation is authorized by this link.
