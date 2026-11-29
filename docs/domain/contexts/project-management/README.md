---
id: domain.contexts.project-management
type: bounded-context
status: accepted
owner: product/project-management
classification: core
package_target: context.project-management
owner_decision: ADR-0007
first_feature: managed-project-scope-admission
first_feature_public_exports:
  - CancelProjectPreparationResult
  - CreateProductProjectCommand
  - CreateProductProjectResult
  - GetScopeAdmissionReadinessQuery
  - GetScopeAdmissionReadinessResult
  - Instant
  - ProductProjectId
  - ProjectManagementApplication
  - ProjectPreparationCommand
  - ProjectPreparationCommandId
  - ProjectPreparationOperationRef
  - ResumeProjectPreparationResult
  - ScopeAdmissionReadiness
  - TenantRef
  - projectManagementInputs
summary: Accepted ProductProject identity and first managed scope-admission slice.
related:
  - ADR-0007
  - ADR-0004
  - architecture.platform-orchestrator-review.project-provisioning
---

# Project Management

## Ubiquitous Language

- `ProductProject`: stable product identity with lifecycle `OPEN -> RETIRED`.
- `ProjectRestriction`: exact source-owned restriction fact.
- `ProjectAdmissionAuthority`: effective gate, revision, and lifecycle epoch.
- `ManagedProjectScopeAdmissionProcess`: durable Platform process for preparing
  an Orchestration Scope.
- `ProductProjectRetirementProcess`: product commitment and owner obligations.
- `ReadinessProjection`: non-authoritative view over current owner receipts.

The bare term `provisioning` is forbidden. Scope admission, customer
installation, Run execution, and runtime activation are different lifecycles.

## Ownership

Project Management owns ProductProject identity, Platform Project admission,
managed scope-admission intent, product retirement commitment, Platform-local
disposition coordination, and customer-facing readiness projection.

## System of Record

The Project Management store is authoritative for ProductProject identity and
epoch, exact restrictions, admission revision, command receipts, managed
scope-admission process state, retirement process state, owner-local obligations,
and readiness projection inputs. Orchestrator operation receipts remain
external evidence referenced opaquely.

## Aggregates

- `ProductProject` owns only stable identity, lifecycle revision, and monotonic
  retirement epoch.
- `ProjectRestriction` and `ProjectAdmissionAuthority` form a separate
  consistency boundary from ProductProject identity after initialization.
- `ProductProjectRetirementProcess` owns commitment, immutable policy/catalog
  references, bounded obligations, and opaque receipts.
- The accepted create Unit of Work atomically initializes ProductProject, a
  denied ProjectAdmissionAuthority, command receipt, scope-admission process
  intent, and outbox before any external call.

## Invariants

- ProductProject transitions only `OPEN -> RETIRED`; retirement is terminal and
  identity/incarnation is never reused.
- Missing ProjectAdmissionAuthority means denied; no read path defaults open.
- Project creation commits all initial owner-local authority and recovery records
  together or does not create ProductProject.
- Provisioning, readiness, suspension, export, and physical disposition are not
  ProductProject identity states.
- One restriction source can clear only its exact identity and source revision.
- Restriction mutation and effective admission revision advance atomically.
- Retirement cancel and irreversible commit race through one ProductProject CAS.
- A process records bounded obligations and opaque owner receipts, never an
  unbounded external resource inventory.
- Duplicate command identity plus identical digest replays its receipt; a
  conflicting digest is rejected.
- Durable lifecycle receipts are retained only for commands that changed
  process state. Repeated `not-found`, stale, and already-terminal no-op commands
  do not create unbounded idempotency rows.
- Canonical command preimages and their versions belong to Project Management;
  composition supplies only the cryptographic digest primitive.
- Cancel and resume compare the expected generation and resumption count; each new
  resumption advances that count to fence delayed lifecycle commands, including no-ops.
  Readiness exposes both preconditions. Resume creates generation
  N+1 only when a new downstream dispatch is required; an admitted receipt is
  re-authorized in generation N. Delayed predecessor evidence cannot mutate a
  successor generation.
- Same-generation reauthorization consumes the process's bounded resumption
  budget. Exhaustion is explicit and non-resumable, so retained receipts and
  recovery work cannot grow without limit.
- Scope-admission authority is checked at dispatch CAS and receipt
  linearization. Deferred receipt authority is rechecked durably with bounded
  retries; retry exhaustion remains blocked and explicit.
- A dispatch lease and authority expiry are carried to the outbound adapter and
  rechecked immediately before its first externally visible side effect.
- Preparation generations and retained outbox/evidence growth are bounded.

## Lifecycle

ProductProject identity is confirmed as `OPEN -> RETIRED`. Managed scope
admission and retirement are independent process lifecycles. A partially
prepared Project remains fail closed and recoverable; `READY`, `BLOCKED`,
`SUSPENDED`, `DELETING`, and `DELETED` are derived classifications only.

## Commands and Events

The first slice accepts `CreateProductProject`, `CancelProjectPreparation`,
`ResumeProjectPreparation`, `DispatchManagedScopeAdmission`,
`ReconcileManagedScopeAdmission`, `RecheckScopeAdmissionAuthority`, and
`GetScopeAdmissionReadiness`. Caller and Tenant facts are created only by a
trusted inbound authentication adapter; public input helpers cannot mint a
trusted requester. Later
commands remain proposed:
`AddProjectRestriction`,
`ClearProjectRestriction`, `RequestManagedScopeAdmission`,
`RequestProductProjectRetirement`,
`CancelProductProjectRetirement`, and `CommitProductProjectRetirement`.
Proposed domain events cover identity creation, exact restriction changes,
admission revision, retirement commitment, and local process transitions.
Orchestrator commands belong to the receiving Orchestrator Published Language.
Platform owns its intent and consumer port; the ACL maps between them. Receipts
and events belong to their publishers and are not ProductProject domain events.

## Features

- create ProductProject;
- maintain exact admission restrictions and gate revision;
- admit and reconcile managed Orchestration Scope;
- project readiness projection;
- request, cancel, and commit ProductProject retirement;
- coordinate Platform-local and Orchestrator disposition obligations;
- recover lost responses and unknown outcomes by original command identity.

## Dependencies

Tenancy supplies an opaque active TenantRef and lifecycle evidence. Access and
Authority supplies operation-specific authority. Commercial Access contributes
exact restriction facts. Deployment Management may supply placement intent.
Orchestration Scope is an external downstream owner behind the Project
Management-owned `OrchestrationScopeAdmissionPort`.

## Integration

The private Managed Lifecycle ACL implements the Project Management-owned
`OrchestrationScopeAdmissionPort` by mapping Platform intent into an
Orchestrator-owned provider contract. Platform treats Orchestrator as one
participant and never imports OrchestrationProject, RuntimeScopeBinding, Run,
Work, Workspace, or AR domain models. Lost acknowledgement is resolved through
the original request/Operation identity and exact receipt query.

## Published Language

Project Management publishes minimal revisioned ProductProject lifecycle and
admission facts for Platform consumers. The private managed lifecycle contract
contains Platform intent and opaque correlation only; the ACL maps it to the
future Orchestrator-owned scope-admission service. `TechnicalExecutionGrant`,
runtime scope identity, and AR readiness never enter this language.

## Forbidden Dependencies

- no import of Tenant, Principal, Subscription, PlatformInstallation,
  OrchestrationProject, Run, Workspace, or AR aggregates;
- no cross-context SQL, shared Unit of Work, or direct Orchestrator database
  access;
- no synchronous external call inside ProductProject, restriction, receipt, or
  process-state transaction;
- no global resource inventory or physical deletion of another owner's data;
- no readiness boolean used as identity lifecycle or authorization authority.

## Not Owned

- Tenant, principal, membership, subscription, or installation lifecycle;
- OrchestrationProject identity, local admission, runtime binding, or Runs;
- workspace materialization or execution isolation;
- runtime scopes, technical grants, provider effects, or readiness;
- physical deletion of another owner's data.

## Materialization Gate

ADR-0007 accepts this package and the `managed-project-scope-admission` first
feature. Materialization remains fail closed unless the package, implementation,
focused tests, content-addressed Foundation Plan, committed Apply Receipt, and
accepted dossier land together. Public, composition, and worker exports remain
separate, every package runs its own mandatory `check`, and every source file is
classified by the Foundation dependency graph. The first slice owns narrow Tenant-admission,
create-Project-authority, commercial-authority, and Orchestration-scope-admission
ports. Test fakes prove application semantics only; they do not qualify a
production persistence or transport adapter.

### Proposed next persistence increment

Extend this existing feature through `ProjectManagementStore` and its Unit of
Work ports; do not create another context or repeat the application state
machine in a database adapter. Native PostgreSQL is selected by ADR-0009. The
next slice still needs its concrete schema/migration mapping and qualification.

- Persist the five-record create transaction atomically and enforce command
  identity/digest replay and conflict behavior with database constraints.
- Persist dispatch leases, expected revisions, process generations, bounded
  authority rechecks and cancellation/resume receipts. CAS must reject stale
  workers and predecessor evidence after restart or a successor transition.
- Resume pending dispatch/reconciliation from durable state. Keep network calls
  outside transactions and preserve the original downstream intent after an
  unknown outcome; a worker restart cannot mint a replacement request.
- Reuse the existing conformance scenarios against the PostgreSQL adapter and
  add the actual competing-transaction, crash/restart and migration evidence.
  Record retention and restore assumptions for the records this slice owns.

Contract-respecting authority and scope-provider fakes may support this isolated
qualification, only in tests. The increment grants no public API admission,
real managed authority, Orchestrator wire compatibility or deployment-profile
qualification. Production authority adapters stay with their owners; the real
scope adapter waits only for the exact composite Orchestrator contract described
by ADR-0008. Future authority features and AR runtime activation do not block
owner-local persistence work. The [incremental integration handoff](../../../architecture/platform-orchestrator-boundary.md#incremental-iam-and-managed-integration-delivery)
owns cross-repository sequencing without duplicating those owners' logic.

### Proposed client-facing outcome contract

Before the first transport, SDK or UI projection exposes this feature to external
callers, settle its owner-scoped outcome mapping and supported consumer behavior.
The existing [application contracts](../../../../packages/contexts/project-management/src/features/managed-project-scope-admission/application/contracts.ts)
already separate result kinds, but `denied` and `unavailable` carry
`dependency: string` and `reason: string`, while `invalid` carries
`issues: readonly string[]`. The [readiness model](../../../../packages/contexts/project-management/src/features/managed-project-scope-admission/domain/scope-admission-readiness.ts)
already has explicit reasons and `allowedActions`. The missing work is the
external representation and compatibility promise, not a replacement of these
state machines or evidence that current recovery is broken.

Project Management owns the meaning of its results; Access and Authority owns
the underlying authority decision. The inbound/client adapter maps the selected
representation without exporting another owner's private diagnostics. Define
only the codes needed by this slice:

- Keep a stable machine category/code and bounded typed parameters separate from
  localized explanation. Validation issues identify permitted field paths,
  codes and safe parameters; SDKs never parse exception messages or translated
  prose. Map dependency failures into the owning public vocabulary instead of
  passing arbitrary provider `reason` or `dependency` strings through.
- Preserve distinctions among denial, unavailable or expired evidence, stale
  command preconditions, digest conflict, non-resumability and an unknown
  downstream effect. Document which unknown additive details an older supported
  consumer can ignore and the safe fallback for an unknown code or variant.
  Fallback must not turn an unknown outcome into success, permission or a new
  execution retry.
- Declare what safe correlation/evidence reference the caller may receive and
  inspect. Keep credentials, raw policy/provider responses and foreign resource
  existence out of messages and parameters. Preserve the current cross-tenant
  `not-found` behavior of the [readiness query](../../../../packages/contexts/project-management/src/features/managed-project-scope-admission/application/get-scope-admission-readiness.ts).
- Treat readiness actions as advisory. A receiving command checks current
  authority and the expected generation/resumption count again; an old screen
  cannot authorize a transition. Offer only actions whose owning capability is
  actually supported. A derived `retire` action does not implement retirement.
- Bind recovery to the existing command, Operation and receipt semantics.
  `retryAfter` advises scheduling only; it grants neither authority nor proof
  that an external effect was absent. Unknown acceptance is reconciled by the
  original identity. Cancellation acknowledgement does not undo an observed
  effect, and a successor generation follows the owning resume rules.

First rejecting cases for the selected public adapter:

| Case | Required observation |
| --- | --- |
| Change the language or validation message text | Machine classification and corrective field selection stay unchanged. |
| Send a supported outer category with an unknown detail code, then an unsupported variant | The consumer gives a bounded, honest fallback; neither case authorizes blind replay or claims success. |
| Read another tenant's Operation or include a secret in an adapter failure | The existing non-disclosure boundary holds in the full response, including detail, parameters and diagnostic links. |
| Read an offered action, then revoke authority or advance the generation | The command rejects the stale/unauthorized transition; the screen's earlier action is not a grant. |
| Lose a dispatch acknowledgement, then cancel or recover from the client | Unknown effects remain reconcilable under the original intent, without a replacement submission. |

Reuse the existing [admission](../../../../packages/contexts/project-management/tests/features/managed-project-scope-admission/managed-project-scope-admission.test.ts)
and [preparation lifecycle](../../../../packages/contexts/project-management/tests/features/managed-project-scope-admission/project-preparation-lifecycle.test.ts)
fixtures for the underlying semantics. Their source already covers authority
failure, original-identity reconciliation, stale lifecycle commands and tenant
isolation; it does not qualify the future external adapter. These additional
cases are planned, not executed E2E evidence.

[RFC 9457, sections 3.1.4, 3.2 and 5](https://www.rfc-editor.org/rfc/rfc9457.html)
supports separating machine details from human explanation and reviewing
information disclosure. Its HTTP format is not adopted here. Use the selected
host's existing contract mechanism; no global error registry, new transport or
shared domain model is introduced. Exact codes, parameter schemas, diagnostic
visibility and any supported compatibility window remain decisions of the
first external surface. This work does not block the isolated PostgreSQL
increment above or admit a public API by itself.

### Proposed portable-record boundary

Before promising Project export or import, record the exact Project
Management-owned data categories, schema versions, permitted references and
retention/deletion policy that the promise covers. Follow
[ADR-0004](../../../decisions/0004-project-retirement-authority-and-disposition.md):
export is a separately authorized operation; a retired identity cannot reopen.
A physical backup, installation move and readable user archive have different
contracts.

| Promise to select explicitly | Scope and unsupported inference |
| --- | --- |
| Readable archive | Preserve permitted product records and provenance in a documented representation; mark omitted, policy-retained, unavailable and unsupported categories explicitly. Readability does not grant import or execution. |
| Logical import, if supported | Validate owner schema and identity mapping, current authority, lifecycle/deletion epochs and retention policy before writing. Historical grants, credentials, receipts and unresolved effects cannot mint new authority or replay work. |
| Execution continuation | Requires the actual Orchestrator and Runtime owner contracts and fresh admission. An archive or successful import alone makes no engine-history, provider-session or in-flight continuation promise. |

Project Management coordinates only its own records and opaque downstream
receipts. It must not enumerate or export private Work, Run, Workspace, Identity
or Runtime data, nor build a cross-context database/graph warehouse. The
[contract ownership matrix](../../../architecture/platform-orchestrator-review/08-contract-conformance-ownership.md)
and downstream export decisions own those contributions. Missing optional data
must be visible rather than silently treated as a complete project.

For the first selected archive, test one allowed owner-local record plus an
opaque external reference on a clean reader with the originating service
unavailable: retained material stays readable and absent external content is
reported accurately. If import is promised, attempt to reopen or write to a
retired target identity, apply a stale lifecycle epoch, and mutate an unauthorized
foreign-tenant target/reference; those mutations must be rejected. Whether
permitted historical records may be copied into a new authorized identity is a
separate import contract decision, not a revival of the old identity. No path
dispatches historical commands. These are proposed acceptance cases, not claims
of an existing exporter. They do not add export implementation to the persistence
increment.

The long-term access argument comes from [Local-first software, The Long Now](https://www.inkandswitch.com/essay/local-first/).
Applying it here is a scoped product design inference; it does not require CRDTs,
override retention or make every owner's execution state portable.

## Open Decisions

- Exact production persistence, migration, outbox-dispatch, and crash-recovery
  qualification.
- Exact Project create input beyond the accepted non-unique mutable display
  name; names never become identity.
- Transport schema for cancellation and resume beyond the accepted
  generation-bound, idempotent successor-process semantics.
- Orchestrator managed scope-admission service schema and compatibility window.
