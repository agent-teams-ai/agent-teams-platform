---
id: domain.contexts.deployment-management
type: bounded-context
status: proposed
owner: product/deployment-management
classification: supporting-strategic-enabling
package_target: context.deployment-management
summary: Proposed managed placement, installation intent, and signed deployment-plan boundary.
related:
  - ADR-0007
  - ADR-0001
  - ADR-0005
---

# Deployment Management

## Ubiquitous Language

- `PlatformInstallation`: Platform-owned desired installation identity.
- `DeploymentPlan`: immutable signed desired-state plan.
- `DesiredDeploymentRevision`: monotonic Platform intent revision.
- `DeploymentStamp`: managed placement target, not a Tenant or Project.
- `PlacementPolicy`: product policy selecting an eligible stamp or installation.
- `ReleasePolicy`: artifact/channel constraints for a deployment plan.

## Ownership

Deployment Management owns managed placement intent, PlatformInstallation,
desired revision, placement and release decisions constrained by typed commercial
inputs, and signed DeploymentPlan publication. Commercial Access remains the
owner of commercial entitlements and restrictions. ADR-0005 confirms deployment
intent ownership, and ADR-0007 accepts this strategic context boundary. Neither
decision accepts the complete tactical aggregate model, package, or wire schema.

## System of Record

The Deployment Management store is authoritative for PlatformInstallation
identity, desired revision, selected placement intent, release policy reference,
immutable signed-plan chain, and redacted reconciliation observations. Customer
writer authority, installation operation state, and AR runtime state remain in
their external owners.

## Aggregates

`PlatformInstallation` is the expected Platform Aggregate Root. Immutable plans
form a predecessor-linked publication chain. Exact placement aggregate,
multi-region model, and transaction boundaries remain proposed.

## Invariants

- PlatformInstallation never executes customer-local installation commands.
- DeploymentPlan binds installation, source incarnation, desired revision,
  predecessor digest, artifact/capability constraints, validity, and signature.
- Platform has no standing customer-cloud administrator or secret-decryption
  authority.
- Authority expansion requires Platform intent plus customer acceptance.
- KMS/HSM custody does not replace customer-side writer fencing.
- A process-alive observation never implies installation or runtime readiness.
- Deployment profile status does not branch domain or application behavior.

## Lifecycle

Platform desired intent, customer plan acceptance, local installation operation,
upgrade, rollback, uninstall, Orchestration Scope, and Run execution are separate
lifecycles. Managed BYOC remains `DESIGNED`, not implemented or qualified.

## Commands and Events

Proposed commands are `CreatePlatformInstallation`, `SelectDeploymentPlacement`,
`PublishDeploymentPlan`, `ReduceDeploymentAuthority`, and
`ReconcileInstallationCondition`. Proposed domain events cover installation
identity, desired revision, placement selection, plan publication/supersession,
and authority reduction. Customer plan-acceptance receipts are external
integration evidence, not Platform domain events.

## Features

- select managed placement from typed policy and capabilities;
- create PlatformInstallation desired state;
- publish immutable signed DeploymentPlan successors;
- revoke or reduce Platform deployment authority;
- consume redacted customer-local conditions and reconcile unknown outcomes;
- coordinate release and compatibility policy without executing installation.

## Dependencies

Tenancy supplies isolation/residency policy references. Commercial Access may
restrict eligible deployment tiers. Project Management consumes placement
results for managed scope admission. Customer Installation Control Plane is an
external upstream/downstream system with its own durable authority.

## Integration

The customer control protocol is mutually authenticated and customer-outbound
for steady-state BYOC. It returns typed conditions and opaque receipts. It never
exposes customer writer tokens, raw secrets, or cloud-admin credentials to
Platform. Lost plan-acceptance responses reconcile by plan identity and digest.

## Published Language

The proposed customer-control language contains immutable signed
`DeploymentPlan`, compatibility requirements, validity, predecessor digest, and
redacted typed conditions or opaque receipts. Platform-managed placement facts
use separate internal messages. Exact protocol, signature envelope, and artifact
manifest remain unqualified until their owning contract decision.

## Forbidden Dependencies

- no import of Tenant, ProductProject, OrchestrationProject, Run, runtime scope,
  or customer-control-plane aggregates;
- no cloud-provider SDK in domain or application policy;
- no customer writer token, cloud administrator credential, raw secret, or KMS
  plaintext path in Platform;
- no liveness-to-readiness inference or profile branch in domain/application;
- no direct installation command execution from the Platform aggregate.

## Not Owned

- customer-local InstallationEnrollment, writer lease, operation journal,
  inventory, upgrade, rollback, or uninstall mechanics;
- OrchestrationProject, Runs, scheduling, or RuntimeScopeBinding;
- AR runtime deployment identity, sessions, provider toolchains, credentials,
  effects, or technical authority;
- deployment profile qualification evidence owned by producer pipelines.

## Materialization Gate

ADR-0007 accepts the strategic context boundary but does not authorize this
package. Materialization requires an owning ADR for the first Managed Shared
SaaS placement/installation-intent slice, exact tactical boundaries, and
qualification evidence. Managed Dedicated, BYOC, and Hybrid remain design-only
until their exact compositions and gates exist. No cloud-specific package is
created speculatively.

## Foundation-first placement review, 2026-11-24

The [organization ecosystem vision](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/ecosystem-vision.md) prioritizes global architecture and qualified reusable foundations before main product implementation. The following design packet is proposed; ADR-0005/0007, Platform authority boundaries and the actual materialization gate remain in force.

Evaluate cell-ready placement before committing the tactical identity and storage contracts. Separate logical customer/project identity, desired placement, actual placement, deployment incarnation, authority and route revision. Platform owns managed placement intent and eligibility, not Orchestrator's scope binding or AR execution fencing.

Compare incremental work from the first Managed Shared SaaS placement/installation-intent baseline. These hypotheses retain the same accepted authority and safety rules but promise different topology and failure envelopes. U is provisional confidence in fitness; C is implementation/maintenance complexity, with higher C meaning more burden. Neither score measures availability.

| Alternative | Declared envelope | U /10 | C /10 | Reliability N /10 | P LOC | T LOC | Engineer-days |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| Single initial stamp with cell-ready, location-independent contracts | Bounded initial stamp; seams permit later placement evolution | 9 | 5 | Not estimated | Not estimated | Not estimated | Not estimated |
| Multi-cell placement and transfer infrastructure immediately | Multiple placements, transfer and independent placement isolation | 7 | 9 | Not estimated | Not estimated | Not estimated | Not estimated |
| One permanently global deployment with horizontal replicas | Bounded global placement; no independent-cell isolation claim | 8 | 4 | Not estimated | Not estimated | Not estimated | Not estimated |

N and separate handwritten production/integration LOC (P), tests/fixtures LOC (T), and engineer-days remain unestimated pending owner-seam and failure-case inventories. Sizing confidence is low; this is an incomplete packet, not ready for owner acceptance. Complete it through the [existing first-slice placement decision](#open-decisions). Exclude generated, vendor, documentation and already qualified foundation code; identify new work in each affected owner and account for native, infrastructure and release effort separately. Future time ranges assume one experienced engineer, existing prerequisites and focused review; they are not delivery promises.

Prefer the first hypothesis, subject to review. Before affected code, agree on an authority partition key, routing and transfer protocol, fencing/restore generations, eligibility and residency, large-tenant placement and independent failure/resource bounds. No physical shard ID becomes a business identifier. The old writer and external effects are fenced before activating a successor; uncertain transfer remains unavailable or reconciling. Define per-owner receipts and cross-store restore compatibility. A shared library can implement the mechanism, never the product decision.

Qualification should eventually exercise two placements, stale clients, a concentrated tenant, failed or ambiguous transfer, restore with newer external effects, and isolation of unrelated placements. Automatic rebalancing and multi-region deployment are later separately qualified profiles. Platform, Orchestrator and Runtime must agree on their interfaces before production implementation; none imports another owner's private data model.

## Proposed effective-setting contract

Apply this refinement when the first operator-editable placement or release
setting is exposed through a Deployment Management plan. It does not create a
settings service, materialize this context, or change Orchestrator-owned Work
configuration, Identity policy or AR provider configuration.

For each setting in that slice, define the supported scope and precedence,
effective value or redacted summary, source/provenance revision, and when a
change can take effect. Keep desired, customer-accepted and observed values
distinct under [managed installation control](../../../architecture/managed-installation-control.md).
Show an unavailable or stale observation honestly; a submitted value is not an
applied value. Where explaining precedence would reveal protected policy,
return an authorized explanation rather than raw configuration or secrets.

Separate absent/inherited values, an explicit value equal to the current default,
and an explicit clear/reset operation. Define whether reset adopts a current
default or restores a pinned value, including after an upgrade. A default change
must not silently rewrite an already accepted immutable plan. Name whether a
field affects only a new plan/operation, supports a deliberate live transition,
or requires replacement. A configuration snapshot never extends expired or
revoked authority.

Before apply, bind any preview to the exact source revisions and preconditions
it resolved. If they change, reject or require a newly resolved preview rather
than silently applying different effective behavior. Customer acceptance,
writer fencing and last-mile authority still belong to their existing owners.
For a setting that can sever the operator's access, identify the existing
authorized recovery path and its limits; do not invent standing break-glass
authority.

First rejecting cases for that actual setting:

- A parent policy/default changes between preview and apply: the submitted
  revision is honored where valid, or the stale proposal is rejected explicitly.
- An upgrade changes a default: inherited, explicit-default and explicit-clear
  inputs retain their declared meanings and provenance; reset has the documented
  result.
- The customer has not accepted the desired plan, or observation is unavailable:
  the view never claims that the desired value is active.
- Authority expires or is revoked after preview: applying the setting cannot
  enlarge authority through the earlier snapshot.

[Google SRE Workbook, Configuration Design](https://sre.google/workbook/configuration-design/)
treats configuration as a human interface whose clarity affects reliable
operation. The effective-value and preview requirements above are a local
application of that guidance. They define first-surface acceptance work, not an
implemented setting, executed qualification or a new release gate. Exact fields,
safe detail and reset semantics remain part of the existing first-slice decision.

## Open Decisions

- Managed Shared SaaS stamp/placement lifecycle and authority owner.
- Exact PlatformInstallation aggregate, plan publication transaction, and wire
  contract.
- First vertical slice, persistence and retention model, and package
  materialization decision.
- Cloud-specific external authority anchors and workload identities remain
  implementation qualification choices constrained by ADR-0005.
