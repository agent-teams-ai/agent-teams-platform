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
| Platform | ADR-0001 through ADR-0005 and ADR-0007 through ADR-0011; ADR-0011 supersedes only ADR-0007 commercial-record ownership | Tactical models for six not-yet-materialized contexts, composite managed-scope wire schemas, and production qualification |
| Orchestrator | ADR-0058, ADR-0062, ADR-0071, ADR-0079, and ADR-0080 | OD-006 tactical aggregates, OD-012 principal/provider topology, OD-019 public identity representation, and OD-032 generic last-mile safety |
| Agent Runtime | ADR-0001 through ADR-0005 | Exact Published Language identities, services, messages, fields, retention windows, implementation, and production qualification |

The matrices cite these accepted sources at the narrowest applicable semantic
boundary. A source accepted in another repository confirms only the stated
ownership or behavior. It never confirms a Platform aggregate, a cross-system
wire schema, an implementation, or production qualification by implication.

## Decision closure order (2026-11-30)

Reconciled against accepted decisions on 2026-12-26. The
[owner-selected strategic boundary](../platform-orchestrator-boundary.md#owner-selected-strategic-boundary-2026-11-30)
remains independent products, narrow contracts and a replaceable Authority
Provider. The following questions remain open at their existing semantic owners.
Return to each row before its dependent slice, not as a gate on unrelated work.
An accepted owner decision and its conformance evidence close a question; this
index does not select schemas, provider SPI, TTLs or implementations.

1. **Identity and authority - before protected cross-product reads or writes.**
   Platform Identity and Access and Authority, the Management boundary review,
   and Orchestrator [OD-012](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-012-identity-authorization-tenant-isolation.md)
   and [OD-019](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-019-public-resource-identity-and-scope.md)
   own principal mapping, authority binding and the provider contract. Shared
   Identity authenticates; it does not supply product grants. Use the existing
   [binding matrix](02-resource-identity-binding-matrix.md),
   [delegation model](03-principal-delegation-model.md) and
   [authorization ports](04-capability-authorization-port-catalog.md).
   Resolve current membership, scope, disclosure and proof lifetime, including
   a result changed after authorization and equal revisions after independent
   restore. Compare managed and standalone direct reads; reject wrong scope,
   ended membership, stale proof and fallback to another authority.
2. **Managed Project lifecycle - before the first real managed scope adapter.**
   Project Management owns the Platform gate under ADR-0004/0008; Orchestrator
   owns one composite capability with internal create, bind and admit. The
   [state machine](06-project-provisioning-binding-state-machine.md) and
   [contract matrix](08-contract-conformance-ownership.md) retain request,
   outcome query/replay, terminal readiness, cancellation and negative-receipt
   decisions. Resolve narrowly authorized preparation without a circular wait
   on ordinary admission. Prove lost response after commit, conflicting intent,
   retirement and late receipt; READY never implies technical permission.
3. **Revocation before external action - before an effect-capable adapter.**
   Platform Access and Authority and Orchestrator
   [OD-032](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-032-last-mile-side-effect-safety.md)
   own their separate grant, scope/Run gate and dispatch decisions. Use the
   [freshness matrix](05-decision-freshness-failure-matrix.md) and
   [failure traces](concurrency-failure-traces.md) to choose observation-to-use
   bounds, receiver checks and unknown-outcome recovery. Test revocation after
   the last check but before send. Grant revocation is not proof of containment;
   no zero-window claim or blind retry after unknown external acceptance.
4. **Restore, transfer and retention - before durable managed or offline writes.**
   The receipt owners in the [failure traces](concurrency-failure-traces.md#remaining-open-decisions),
   Orchestrator [OD-009](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-009-event-journal-retention-and-replay.md)
   and [OD-029](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-029-data-retention-and-erasure-policy.md)
   must choose continuity proof, recovery authority and receipt/reuse-guard/
   tombstone horizons across combined queue, retry, offline and restore paths.
   Missing rolled-back records do not prove no effect. Preserve original command
   identity across renewed credentials and contract versions, while authorizing
   current outcome disclosure. Test delayed original intent after compaction,
   deleted data, old grants and an independently authorized fresh intent.
   Archive, import, synchronization and execution continuation remain distinct.
5. **Commerce and deployment - before paid capability or managed rollout.**
   [ADR-0011](../../decisions/0011-gettok-commerce-commercial-authority.md)
   settles GetTok Commerce's commercial-record ownership and Platform's product
   decisions/restrictions; Orchestrator retains operational usage and budgets.
   Exact evidence freshness, restriction mapping, reservations and in-flight
   behavior remain with Commercial Access and Orchestrator
   [OD-037](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-037-commercial-capability-entitlements.md).
   ADR-0005 and the [administration matrix](07-deployment-administration-capability-matrix.md)
   retain installation intent, customer acceptance and writer authority.
   Qualify outage/expiry, standalone independence and authorized cancellation,
   cleanup, recovery and export despite commercial expiry. No billing
   implementation or deployment qualification is admitted by this review.
6. **Versioned producer contracts - before either dependent adapter release.**
   Each producer in the [contract matrix](08-contract-conformance-ownership.md)
   owns its semantics, versions and independent fixtures; consumers own narrow
   ports and translation. Select supported pairs and recovery horizons. Test
   old/new pairs, unsupported required safety capabilities, malformed receipts
   and lost acknowledgements. Reject an operation before mutation when an old
   receiver cannot enforce a required field. Shared domains, foreign database
   writes, duplicate ACLs and synchronized releases are not implied.

The [critical boundary study](https://github.com/agent-teams-ai/engineering-research/blob/b75daa4b91f0561536eb49c536389285e2a2e244/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md),
[restore-continuity model](https://github.com/agent-teams-ai/engineering-research/blob/a88423f9b5a4d0e7d4d6869e4ffecd6b122cb921/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md#restore-continuity-equal-revisions-are-not-equal-histories),
[composed-delay/restore cases](https://github.com/agent-teams-ai/engineering-research/blob/6f7669f070011e4751550b343471fb11e99ab31d/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md#compaction-across-delayed-delivery-and-restored-queues)
and [cross-version replay cases](https://github.com/agent-teams-ai/engineering-research/blob/6f7669f070011e4751550b343471fb11e99ab31d/docs/studies/decade-scale-architecture-follow-through-2026-11-28.md#replay-compatibility-across-contract-versions)
retain the original advisory evidence. They demonstrate abstract counterexamples,
not product defects, accepted field names or production qualification. Keep exact
choices open until their owners accept them; update the affected matrix/trace
when meaning changes instead of creating a parallel backlog or new gate.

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
