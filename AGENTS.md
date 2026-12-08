# Agent Navigation

**Live-update-first:** before applicable module design, implementation or review, read the [organization rule and maintained executable examples](https://github.com/agent-teams-ai/.github/blob/main/docs/engineering-quality-standard.md#live-update-first-start-here). Check the current example sources and qualification status before copying them; use LMU only for qualified target profiles and keep any temporary fallback explicit in the owning plan/ADR.

This file is a navigation layer, not a second architecture source of truth.

<!-- agent-teams-docs:route/v1 begin -->
Use [.agents/skills/docs-authoring/SKILL.md](.agents/skills/docs-authoring/SKILL.md) for documentation.
<!-- agent-teams-docs:route/v1 end -->

Start here:

- [Organization Foundation-first vision](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/ecosystem-vision.md) — global ecosystem, intended library consumers and implementation sequencing.

- [Proposed shared research integration](docs/architecture/shared-research-integration-plan.md)

- [Documentation index](docs/README.md)
- [Shared backend reference and Platform applicability](docs/decisions/0009-shared-backend-reference-and-public-api-hosting.md)
- [Fully Local V1 and shared backend profiles](docs/decisions/0010-fully-local-v1-and-shared-backend-profiles.md)
- [Deployment profile architecture](docs/architecture/deployment-profiles.md)
- [Managed installation control](docs/architecture/managed-installation-control.md)
- [Accepted decisions](docs/decisions/README.md)
- [Machine-readable deployment profile manifest](architecture/deployment-profiles/deployment-profiles.yaml)
- [Machine-readable managed installation policy](architecture/managed-installation/managed-installation-policy.yaml)

## Hard rules

When comparing architecture or technology options, include confidence,
complexity, and expected reliability scores out of 10, plus a scoped estimate
of manually written production TypeScript lines. State assumptions and
exclusions; scores and line ranges are engineering judgments, not measurements.

- **Mandatory Management reuse boundary (owner direction, 2026-12-02):** Before
  designing, implementing or reviewing any new or changed capability, read the
  [Management and shared administration direction](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/ecosystem-vision.md#management-and-shared-administration).
  Identify its owner and inspect the common open modules, contracts, SDKs and UI
  before writing Platform code. Do not duplicate common SaaS/self-hosted
  administration, membership, access logic, frontend, modules or client logic
  inside Platform, even as a temporary implementation. Compose the qualified
  shared implementation and keep commercial behavior and presentation here.
  Resolve unresolved overlapping ownership and contracts through their owning
  successor decisions before implementing that slice. Preserve accepted
  boundaries, current admitted slices and independent delivery; this rule does
  not itself move ownership, authorize a migration or select a frontend stack.
- Keep Platform, Orchestrator, and Agent Runtime identities and domain models
  separate. Cross-system references are opaque and mapped by ACLs.
- Do not create empty bounded-context, feature, adapter, or application packages.
  Materialize a package with its first accepted vertical slice.
- For that first package slice, use the Foundation scaffolding Plan/Apply
  protocol only after the accepted owner document defines its target ID, role,
  package path, and package name. Commit the target catalog, reviewed Plan, and
  resulting package together; never invent placeholder targets.
- Domain and application code must not branch on deployment profile, cloud,
  provider, desktop, Dedicated, BYOC, or Hybrid mode unless profile vocabulary
  is part of an explicitly registered owning Platform context. Even that owner
  cannot select adapters or import provider infrastructure.
- Deployment profiles select composition roots, adapters, and operational
  policies. Core use cases receive narrow typed capabilities.
- Never describe a profile as supported from roadmap intent. Use only the
  evidence-backed `DESIGNED`, `IMPLEMENTED`, and `QUALIFIED` vocabulary.
- Do not silently fall back to a weaker adapter or deployment profile.
- Keep installation reconciliation, scope admission, Run admission, runtime
  allocation, and execution dispatch as distinct lifecycles. New design must not
  use bare `provisioning` to hide which lifecycle owns a transition.
- Managed BYOC uses a signed Platform plan plus customer-side acceptance and a
  short-lived fenced writer lease. KMS custody is not writer fencing.
- Platform must not receive standing customer-cloud administration, raw provider
  credentials, or workspace contents.
- User-owned workspace source is unlink-only. Git mutation and managed-worktree
  removal require explicit owning operations and cannot be preflight repair.
- Keep accepted ADR history immutable. Supersede a decision with a new ADR.
- Keep unresolved cross-system design in proposed documents until the required
  matrices, state machines, and failure traces have been reviewed.

## Foundation source policy

Foundation `architecture.source-dependencies` is schema v3: `rootPackage: true`
and `packageRoots` for every workspace package. Required CI runs
`agent-teams-foundation check` on the installed registry package. When that
gate reports a boundary violation, fix the source rather than shrinking scope
or adding a baseline:

- forbidden domain/tooling dependency -> introduce a consumer-owned port and
  adapter; do not import filesystem, environment, network SDK, or a concrete
  adapter into Project Management domain/application;
- deep import -> use the public entrypoint listed for that boundary;
- cross-package relative import -> package export or a dynamic repo-root load
  of compiled dist from a development boundary;
- new root or package -> owner, `packageRoots`/`rootPackage`, and a
  non-overlapping boundary, never an exclusion;
- `includeRootPackage` in YAML is invalid; public v3 uses `rootPackage: true`;
- CI greening by dropping a governed root, pending a root silently, or adding
  an unbounded suppression is forbidden.

## Verification

Run `pnpm check:changed` during implementation, then `pnpm check:fast` before
handoff. Run the authoritative `pnpm check` before opening or merging a pull
request. A passing changed-file or fast check never replaces the complete gate.
Repository tooling uses the Node patch in `.node-version`; mandatory Node test
execution uses the owner-authorized Node 26.11.1 default or the explicit
Node 24 compatibility lane at 24.21.0 or later in that family. Keep
`architecture:test:required` and its exact selected file binding in fast and full
gates. Typed production checks reject unadmitted assertion chains through unknown.
The deployment profile validator is blocking and scans future `domain/` and
`application/` source for forbidden profile coupling.

Ordinary Docs CI uses the qualified `docs-protocol-authoring.yml` source through
`.github/workflows/docs-protocol.yml`; local Platform semantic checks remain
mandatory. The stable31 records in `scripts/docs/fixtures/managed-stable31/`
are historical fixtures, not current installation or recovery authority.
See [ordinary documentation checks](docs/architecture/engineering-foundation-adoption.md#ordinary-documentation-checks)
for the current route and retained managed boundary.

<!-- agent-teams:quality-standard:start -->
Before planning, implementing, or reviewing changes, read and follow the
[organization Engineering Quality Standard](https://github.com/agent-teams-ai/.github/blob/main/docs/engineering-quality-standard.md).
Apply it with this repository's instructions, accepted decisions and local
adoption profiles. This reference does not change pinned architecture contracts
or certify existing code as conformant.
<!-- agent-teams:quality-standard:end -->

## Required persistence stack

Follow the organization [MikroORM-first rule](https://github.com/agent-teams-ai/.github/blob/main/docs/backend-stack.md#orm-first-persistence-and-direct-driver-exceptions)
and its [stable family and qualification evidence](https://github.com/agent-teams-ai/.github/blob/main/docs/backend-stack-versions.md#mikroorm--selected-stable-orm).
**All new TypeScript/PostgreSQL application persistence uses MikroORM**, not
Drizzle, Prisma, TypeORM, a standalone query builder or direct pg CRUD.
Qualify and pin the newest compatible stable package family. Keep ORM types
and explicit metadata inside the owning persistence adapter, with an
operation-scoped EntityManager and Host-owned connections. Existing legacy
adapters remain for essential maintenance only until their qualified
replacement; do not expand them or broaden source-policy permissions for new
features. Direct driver operations require a narrow owner-approved exception
with evidence and an exit condition. Follow [adoption issue #79](https://github.com/agent-teams-ai/agent-teams-platform/issues/79).
Preserve migrations, ports, behavior and required tests. No unrelated implementation
or toolchain upgrades are authorized by this instruction.
