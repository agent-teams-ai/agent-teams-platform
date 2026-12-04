---
id: architecture.platform-orchestrator-review.index
type: index
status: proposed
owner: architecture/integration
summary: Review index for the eight proposed Platform-Orchestrator boundary artifacts.
related:
  - architecture.platform-orchestrator-boundary
  - ADR-0004
  - ADR-0005
  - ADR-0007
  - ADR-0008
---

# Platform-Orchestrator Design Review

These drafts integrate independent read-only reviews of Platform, Orchestrator,
AR, and the legacy failure model. ADR-0004 accepts the ProductProject authority
and retirement rows explicitly. ADR-0005 accepts the managed installation
split-control, plan-acceptance, customer-fencing, custody, and lifecycle rows.
Orchestrator ADR-0058, ADR-0062, ADR-0071, ADR-0079, and ADR-0080 accept the
narrow realtime, workspace/security, operation-identity, runtime-binding, and
Orchestration Scope semantics cited below. AR ADR-0003 and ADR-0004 accept
cutoff, disposition, and pre-materialization prevention semantics while
deliberately leaving their wire contract and implementation qualification open.
AR ADR-0005 accepts private runtime package identities only; it is not a wire or
cross-repository contract. Platform ADR-0007 accepts the seven Platform
strategic boundaries and PO-PLAT-001 through PO-PLAT-007, while authorizing only
the first Project Management package slice. Platform ADR-0008 additionally
accepts one composite managed Project scope capability request and terminal
readiness receipt; create, bind, and admit remain internal Orchestrator substeps.
All remaining proposed rows stay
review material, not permission to materialize another bounded context or freeze
a cross-repository contract.

1. [Authority ownership matrix](01-authority-ownership-matrix.md)
2. [Resource identity and binding matrix](02-resource-identity-binding-matrix.md)
3. [Principal and delegation model](03-principal-delegation-model.md)
4. [Capability authorization-port catalog](04-capability-authorization-port-catalog.md)
5. [Decision freshness and failure matrix](05-decision-freshness-failure-matrix.md)
6. [Project provisioning and binding state machine](06-project-provisioning-binding-state-machine.md)
7. [Deployment and administration capability matrix](07-deployment-administration-capability-matrix.md)
8. [Cross-repository contract and conformance ownership](08-contract-conformance-ownership.md)

Supporting concurrency evidence:

- [Managed scope admission and binding failure traces](concurrency-failure-traces.md)

## Reviewed authority baseline

| Repository | Accepted semantic sources | Still open or unqualified |
| --- | --- | --- |
| Platform | ADR-0001 through ADR-0008 | Tactical models for six not-yet-materialized contexts, composite managed-scope wire schemas, and production qualification |
| Orchestrator | ADR-0058, ADR-0062, ADR-0071, ADR-0079, and ADR-0080 | OD-006 tactical aggregates, OD-012 principal/provider topology, OD-019 public identity representation, and OD-032 generic last-mile safety |
| Agent Runtime | ADR-0001 through ADR-0005 | Exact Published Language identities, services, messages, fields, retention windows, implementation, and production qualification |

The matrices cite these accepted sources at the narrowest applicable semantic
boundary. A source accepted in another repository confirms only the stated
ownership or behavior. It never confirms a Platform aggregate, a cross-system
wire schema, an implementation, or production qualification by implication.

## Decision closure order (2026-11-30)

The strategic split is already accepted by the sources above: Platform owns
commercial/customer authority and managed deployment intent; Orchestrator owns
collaboration and business execution coordination, including its own scope and
Run admission; AR owns technical execution and effect custody. Standalone and
Fully Local use their selected authority providers without requiring Platform.
Neither a shared identity mechanism nor an installation revision grants access
to a product resource or authorizes a runtime effect.

The following is the review order for the remaining cross-product contracts.
It is a navigation and decision-closure record, not a new ADR, readiness gate,
parallel backlog, or approval to implement proposed schemas. Before assigning
an affected slice, resolve its open choices at the linked semantic owners and
record the selected contract, rejected alternatives, compatibility scope and
positive/rejecting conformance cases. Exclude unsupported capabilities
explicitly; unrelated slices need not wait.

1. **Principal, organization, and authority binding (before protected
   cross-product reads or writes).** Reconcile
   [identity binding](02-resource-identity-binding-matrix.md),
   [delegation](03-principal-delegation-model.md) and
   [authority ports](04-capability-authorization-port-catalog.md) with
   [Orchestrator OD-012](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-012-identity-authorization-tenant-isolation.md)
   and [OD-019](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-019-public-resource-identity-and-scope.md).
   Shared Identity authenticates; the configured product authority owns its
   membership and grant facts. Specify stable realm/incarnation, actor,
   subject, client, membership period, exact scope/action and grant evidence;
   do not equate a Platform customer organization with an Orchestrator
   Agent Organization, a product Tenant with a deployment, or an IdP account
   with a grant. Resolve the exact principal mapping, provider SPI, decision
   request/result, concealment and freshness/expiry parameters. A useful
   initial comparison is one managed direct-grant read versus the equivalent
   standalone read. Reject wrong scope, stale proof, ended membership and
   managed-to-local fallback. Orchestrator #111 has a candidate for this first
   IAM increment; refresh its adoption status rather than duplicating it.
2. **Managed Project lifecycle (before the first real managed scope adapter).**
   Preserve ADR-0004 and ADR-0008: Platform accepts ProductProject and owns
   its gate; one composite capability at Orchestrator owns internal create,
   bind and admit. Resolve the exact request, original-outcome query/replay,
   terminal readiness and authoritative-negative receipts, canonicalization
   and stable public error mapping in the
   [state machine](06-project-provisioning-binding-state-machine.md) and
   [contract ownership matrix](08-contract-conformance-ownership.md).
   Specify whether and when cancellation or abandonment can finish the
   customer operation, the readiness vector and the separate capacity view.
   Exercise a lost response after remote commit, a delayed predecessor after
   retirement, and a repeated intent with a conflicting fingerprint. A binding
   receipt, process liveness or Platform READY projection cannot assert
   current downstream admission or technical readiness.
3. **Revocation and dispatch (before permitting external effects).**
   The [freshness matrix](05-decision-freshness-failure-matrix.md),
   [failure traces](concurrency-failure-traces.md) and
   [Orchestrator OD-032](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-032-last-mile-side-effect-safety.md)
   own the next decisions. Select per-capability source evidence, maximum
   observation-to-use interval, expiry/skew, suspension propagation objective,
   receiver check and cutoff/reconciliation outcome. Platform revokes its
   grant, Orchestrator closes its Run/scope gate, and AR enforces technical
   prevention/containment; these are separate confirmations. No zero-window
   revocation or blind retry after unknown external acceptance. Verify both
   commit orders, including revoke after the last local check but before send.
4. **Independent restore, retention and transfer (before durable managed
   records or portable/offline writes are frozen).** Resolve the retention
   horizon for command receipts, reuse guards, tombstones, outbox and recovery
   evidence with
   [remaining failure-trace decisions](concurrency-failure-traces.md#remaining-open-decisions),
   [Orchestrator OD-009](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-009-event-journal-retention-and-replay.md)
   and [OD-029](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-029-data-retention-and-erasure-policy.md).
   Specify the authority continuity proof and who may reopen admission when
   stores restore to different times. Unprovable continuity stays closed or
   enters explicit owner recovery; never assume a shared transaction or
   infer permission from an old receipt. Test delayed original commands,
   deleted data and old grants after restore. Readable archive, import,
   synchronization and continuation are different promises; coordinate the
   separately proposed [offline design](https://github.com/agent-teams-ai/.github/pull/475)
   without selecting an engine here.
5. **Commercial and deployment boundaries (before paid capability or managed
   rollout exposure).** GetTok Commerce owns canonical commercial agreements,
   subscriptions and entitlement lifecycle under
   [Platform ADR-0011](https://github.com/agent-teams-ai/agent-teams-platform/blob/docs/propose-shared-billing-flexprice-adoption/docs/decisions/0011-gettok-commerce-commercial-authority.md).
   Platform Commercial Access consumes versioned evidence and owns product
   capability decisions and CommercialRestriction outcomes. Qualify evidence
   freshness, restriction mapping, expiry and in-flight behavior through that
   boundary and [Orchestrator OD-037](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-037-commercial-capability-entitlements.md).
   Consumption Governance owns operational budgets, Usage Accounting owns its
   usage facts, AR owns technical capacity and provider obligations; do not
   infer a budget, grant or allocation from a commercial subscription.
   Deployment Management and customer installation control retain their
   separate intent, acceptance and writer authority per ADR-0005. Use the
   [administration matrix](07-deployment-administration-capability-matrix.md).
   Verify standalone without Platform, managed outage/expiry, and cancellation,
   cleanup, recovery and permitted export despite commercial expiry.
6. **Versioned producer contracts (before releasing either dependent adapter).**
   Use the [conformance ownership matrix](08-contract-conformance-ownership.md).
   Each producer owns its semantic language, version, compatible evolution
   and independent fixture; consumers own their narrow ports and translation.
   Choose explicit supported producer/consumer versions and recovery horizons.
   Qualify old/new pairs, unsupported required capabilities, malformed selected
   receipts and genuine lost acknowledgements. No shared domain package,
   foreign database write, second ACL ledger or synchronized release
   requirement without an accepted reason.

The closing record is the existing owner decision and its linked conformance
evidence, not this list checked off by an agent. Keep the exact choices open
until their owners accept them; update only the affected matrix/trace when the
meaning changes. For the first concrete increment, prefer the smallest real
managed/standalone contract with a meaningful rejecting case over expanding
all seven Platform contexts at once.

### Additional decision evidence (2026-11-30)

The [critical boundary study](https://github.com/agent-teams-ai/engineering-research/blob/b75daa4b91f0561536eb49c536389285e2a2e244/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md)
compares the existing contract choices and reports small abstract
counterexamples. It does not establish a product failure or qualify a provider.
The first owner contracts should explicitly settle the following refinements:

- **Protected reads (I1):** reuse the existing OD-012 direct-read candidate.
  A current grant and projection check is not sufficient if the consumer
  then returns a different, newer resource version. Bind the decision to
  the selected resource snapshot or validated version, invocation and
  deadline; recheck or refuse a changed result. The feature owns resource
  resolution and disclosure. A revision comparison must be valid within the
  owner's proven history: after restore, reused binding or resource revision
  numbers can refer to different facts. Reject an old proof when continuity
  cannot be established; a fresh compatible replica of the same logical
  authority is a positive control. Neither this proposal nor cache bypass
  establishes instantaneous global revocation. Test a check before revoke
  followed by new content before disclosure, alongside wrong scope and
  delayed projection cases. Include the separately restored histories and
  reused revisions from the [bounded continuity model](https://github.com/agent-teams-ai/engineering-research/blob/a88423f9b5a4d0e7d4d6869e4ffecd6b122cb921/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md#restore-continuity-equal-revisions-are-not-equal-histories).
- **Composite preparation:** retain ADR-0008's one producer capability.
  Before publishing its schema, distinguish acceptance, terminal readiness,
  cancellation after a remote commit, authorized receipt disclosure and an
  authoritative negative result. A Platform Project can remain visible,
  denied and recoverable; READY is not technical execution permission.
- **Restore and retention:** in the existing
  [failure traces](concurrency-failure-traces.md), decide which continuity
  proof survives the selected restore boundary. A missing record in a
  rolled-back store is not proof of no effect. Close affected admission
  until current owner authority and original-effect recovery are established;
  retain an explicit unresolved outcome if proof is lost. A fresh incarnation
  does not settle the predecessor's effect. Separate full receipt lifetime,
  reuse guards, deletion fences and unresolved recovery obligations. Before
  compaction, prove that the supported combined offline, queue, retry and
  restore paths cannot admit the old identity as new. Test a restored sender,
  compacted receipt, delayed original intent and an independently authorized
  fresh intent.
  Use the [composed-delay and restore cases](https://github.com/agent-teams-ai/engineering-research/blob/6f7669f070011e4751550b343471fb11e99ab31d/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md#compaction-across-delayed-delivery-and-restored-queues)
  to evaluate the supported original-identity admission horizon; a finite
  bound needs established continuity and cutoff evidence.
- **Outage behavior:** use the existing
  [freshness matrix](05-decision-freshness-failure-matrix.md) to select
  bounded evidence and outage behavior per capability, including already
  admitted work, cutoff and recovery. A Platform outage does not authorize
  switching to a different authority provider. Commercial expiry does not
  disable owner-authorized cleanup or baseline/export; user-initiated
  disclosure still needs current authority.
- **Independent versions:** the
  [contract matrix](08-contract-conformance-ownership.md) must cover the
  supported producer/consumer pair, not just serialization or compilation.
  If an older receiver ignores a newly required safety field, negotiation or
  admission must prevent the protected operation before mutation; do not
  assume the old receiver understands that field. The merged common
  [contract-first guidance](https://github.com/agent-teams-ai/.github/blob/6621fe57f25f4fbb44afb81733b6edaba2495832/docs/engineering-quality-standard.md#contract-first-module-and-plugin-authoring)
  applies at independent package boundaries without changing private
  contract visibility or adopting consumer pins.

These are proposed refinements of the existing owner decisions, not accepted
field names, a retention duration, a global recovery service or a new gate.
Use the smallest meaningful positive and rejecting cases with the affected
implementation; preserve the study's distinction between model evidence and
real producer/consumer qualification.

### First contract decisions following owner selection

The [owner-selected strategic boundary](../platform-orchestrator-boundary.md#owner-selected-strategic-boundary-2026-11-30)
is settled. Preserve this direction while resolving the exact contracts.
The [additional research](https://github.com/agent-teams-ai/engineering-research/blob/45887cc6476955e8a1ca9990be4f4d214eaf3c5b/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md)
records three new bounded counterexamples. Carry these open refinements to
the existing owners; do not create a second authority or scope process.

- AuthorityProvider: distinguish compatible replacement of an implementation
  from a change of authority realm/incarnation. Bind evidence to the current
  scope and authority binding; reject a delayed predecessor decision.
  Qualify the first direct-read contract with managed and standalone adapters
  separately. An outage must not select another authority, and an independent
  grant ledger cannot be treated as a replica of the configured source.
  Exact public SPI and migration are still open under OD-012/019.
- Composite scope preparation: settle whether a distinct narrow preparation
  capability is required before ordinary Platform admission opens. Otherwise
  Platform may wait for Orchestrator readiness while Orchestrator waits for
  Platform admission. Preserve denied ordinary Work/Run access until the
  applicable gates open. Authorize the actual preparation intent and scope;
  do not bypass current lifecycle/restriction checks or AR ownership.
  Test legitimate preparation, unauthorized preparation, a revoked or retired
  scope and a late receipt. Keep ADR-0008's one composite producer capability.
- Command recovery: specify the stable scoped command identity separately
  from current credentials, wait options and tracing. Renewed credentials
  cannot make an accepted command new. A changed semantic fingerprint is
  a conflict, and outcome lookup/disclosure requires current authorization.
  Preserve the original identity after loss of response, including a
  narrowly authorized owner recovery path. An absent result without
  continuity is not proof that no effect occurred. Resolve the supported
  replay and retention window with the existing receipt owners.
  Include the [cross-version replay cases](https://github.com/agent-teams-ai/engineering-research/blob/6f7669f070011e4751550b343471fb11e99ab31d/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md#replay-compatibility-across-contract-versions)
  when comparing supported representations; semantic equivalence remains a
  receiver-owned decision, separate from current disclosure authority.

The separate preparation authority and exact evidence coordinates are
proposed. Do not accept a new schema, role or authority migration from this
review, or extend first-slice admission to unrelated contexts.

## Status discipline

- `CONFIRMED` means an existing accepted source already establishes the rule.
- `PROPOSED` means the review recommends it but no owning ADR has accepted it.
- `OPEN` means implementation must not choose silently.
- `OUT_OF_SCOPE` means another owner or design track decides it.

`CONFIRMED` is a semantic status, not an implementation status. Every confirmed
row names an accepted source and states any representation or qualification
limit. A row backed only by an open decision, design review, or proposed contract
cannot be confirmed.

The automated gate validates frontmatter, canonical status syntax, known source
citations, evidence maturity, review-input classification, and substantive trace
shape. It cannot prove that arbitrary prose is semantically entailed by an ADR.
That remains the responsibility of the owning-repository review and is why these
artifacts stay `proposed` until explicitly accepted.

Taken together, the matrices and linked traces cover ownership, consistency,
failure, idempotency, retention, stale-event, and conformance dimensions. Each
row states its applicable dimensions and links to the owning matrix or trace for
the rest; it does not repeat fields that do not apply to that surface. A later
accepted integration ADR may reference these drafts, but it must state exactly
which cross-repository rows it accepts or changes and close the complete claim
record for each accepted row. ADR-0007 confirms only the cited Platform
strategic and product semantics, and ADR-0008 confirms only the composite
capability boundary. Neither accepts these drafts as wire contracts.
