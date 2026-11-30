import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { parse as parseYaml } from "yaml";

const repositoryRoot = fileURLToPath(new URL("../..", import.meta.url));
const protocolPackage = fileURLToPath(
  import.meta.resolve("@agent-teams/docs-protocol/package.json"),
);
const protocolCli = join(dirname(protocolPackage), "dist/cli.js");
const protocolProfile = "architecture/foundation/docs-protocol.yaml";

// Local consistency only: the trusted Central gate owns cohort selection and admission.
function assertManagedCohort(integration, managed, manifest) {
  const { cohort } = integration;
  assert.deepEqual(integration.repository, {
    provider: "github",
    id: "1319378484",
    nameWithOwner: "agent-teams-ai/agent-teams-platform",
  });
  assert.deepEqual(managed.repository, integration.repository);
  assert.equal(managed.cohortId, cohort.cohortId);
  assert.equal(cohort.channel, "stable");
  if (integration.schemaVersion === 3) {
    assert.equal(cohort.schemaVersion, 2);
    assert.equal(managed.schemaVersion, 2);
    assert.match(cohort.cohortId, /^docs-\d{4}-\d{2}-\d{2}-stable\d+$/u);
    assert.equal(cohort.packages.docsProtocol.version, "0.6.2");
  } else if (integration.schemaVersion === 4) {
    assert.equal(cohort.schemaVersion, 3);
    assert.equal(managed.schemaVersion, 3);
    assert.equal(cohort.cohortId, "docs-2026-11-30-platform-v1");
    assert.equal(cohort.packages.docsProtocol.version, "0.7.0");
    assert.equal(cohort.packages.docsProtocolAgentTeams.version, "0.9.0");
    assert.equal(cohort.packages.engineeringFoundation.version, "4.2.1");
    assert.equal(cohort.packages.documentAuthoring.version, "0.3.9");
    assert.equal(cohort.packages.repositoryMutation.version, "0.5.2");
    assert.equal(cohort.schemas.qualificationReceipt, 1);
    assert.equal(cohort.runtime.selectedLane, "node-26-managed-qualified");
    assert.equal(cohort.runtime.node, ">=26.12.1 <27");
    assert.equal(cohort.runtime.pnpm, ">=11.17.0 <12");
    assert.deepEqual(cohort.runtime.qualificationRuntime, {
      nodeVersion: "26.12.1", pnpmVersion: "11.20.0", platform: "linux", architecture: "x64",
    });
    assert.equal(manifest.packageManager, "pnpm@11.20.0");
    assert.equal(manifest.engines.pnpm, "11.20.0");
    assert.match(cohort.candidateDigest, /^sha256:(?!0{64}$)[0-9a-f]{64}$/u);
    assert.equal(managed.cohortAuthority.candidateDigest, cohort.candidateDigest);
    assert.deepEqual(managed.workflow, cohort.workflow);
  } else {
    assert.fail("Unknown managed integration generation.");
  }
  assert.equal(cohort.schemas.consumerIntegration, integration.schemaVersion);
  assert.equal(cohort.schemas.managedState, managed.schemaVersion);
  assert.equal(cohort.schemas.docsProtocol, 1);
  assert.deepEqual(managed.schemas, cohort.schemas);
  assert.deepEqual(managed.packages, cohort.packages);
  assert.deepEqual(managed.runtime, cohort.runtime);
  for (const key of ["recordDigest", "qualificationEventDigest"]) {
    assert.match(cohort[key], /^sha256:(?!0{64}$)[0-9a-f]{64}$/u);
  }
  const { channel, recordDigest, qualificationEventDigest, eligibleAfter, upgradeFrom, rollbackTo } =
    cohort;
  assert.deepEqual(managed.cohortAuthority, {
    channel,
    recordDigest,
    qualificationEventDigest,
    eligibleAfter,
    upgradeFrom,
    rollbackTo,
    ...(integration.schemaVersion === 4 ? { candidateDigest: cohort.candidateDigest } : {}),
  });
  for (const [name, coordinate] of [
    ["@agent-teams/docs-protocol", "docsProtocol"],
    ["@agent-teams/engineering-foundation", "engineeringFoundation"],
    ["@agent-teams/docs-protocol-agent-teams", "docsProtocolAgentTeams"],
  ]) {
    assert.equal(manifest.devDependencies[name], cohort.packages[coordinate].version);
  }
}

test("qualification authority is active in the selected managed integration", async () => {
  const [qualification, integration, managed, protocol, authoring, manifest] = await Promise.all([
    readFile(
      join(repositoryRoot, "architecture/foundation/docs-protocol-qualification.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(
      join(repositoryRoot, "architecture/foundation/docs-consumer-integration.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(
      join(repositoryRoot, "architecture/foundation/docs-protocol-managed-state.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(join(repositoryRoot, "architecture/foundation/docs-protocol.yaml"), "utf8").then(
      parseYaml,
    ),
    readFile(join(repositoryRoot, "architecture/foundation/document-authoring.yaml"), "utf8").then(
      parseYaml,
    ),
    readFile(join(repositoryRoot, "package.json"), "utf8").then(JSON.parse),
  ]);
  assertManagedCohort(integration, managed, manifest);
  assert.deepEqual(integration.qualification, {
    contractPath: "architecture/foundation/docs-protocol-qualification.json",
    gateCommand: "pnpm docs:protocol:check",
  });
  assert.equal(protocol.schemaVersion, 3);
  assert.equal(protocol.agentWorkflow.adoption, "portable-v1");
  assert.equal(protocol.foundationProfile.schemaVersion, 3);
  assert.equal(protocol.foundationProfile.path, "architecture/foundation/document-authoring.yaml");
  assert.equal(authoring.schemaVersion, 3);
  assert.equal(qualification.schemaVersion, 2);
  assert.deepEqual(Object.keys(qualification).toSorted(), ["scenarios", "schemaVersion"]);
});

// This fixture exercises local assertions only. It is not a managed selection,
// a generated state receipt, a controller run, or a qualified consumer.
function prospectiveManagedCohortFixture() {
  const repository = {
    provider: "github",
    id: "1319378484",
    nameWithOwner: "agent-teams-ai/agent-teams-platform",
  };
  const authority = {
    channel: "stable",
    recordDigest: "sha256:" + "1".repeat(64),
    qualificationEventDigest: "sha256:" + "2".repeat(64),
    candidateDigest: "sha256:" + "3".repeat(64),
    eligibleAfter: "2026-11-29T21:06:14Z",
    upgradeFrom: ["docs-2026-10-03-stable31"],
    rollbackTo: ["docs-2026-10-03-stable31"],
  };
  const packages = {
    docsProtocol: { version: "0.7.0" },
    docsProtocolAgentTeams: { version: "0.9.0" },
    engineeringFoundation: { version: "4.2.1" },
    documentAuthoring: { version: "0.3.9" },
    repositoryMutation: { version: "0.5.2" },
  };
  const schemas = {
    consumerIntegration: 4, managedState: 3, docsProtocol: 1, qualificationReceipt: 1,
  };
  const runtime = {
    selectedLane: "node-26-managed-qualified",
    node: ">=26.12.1 <27",
    pnpm: ">=11.17.0 <12",
    qualificationRuntime: {
      nodeVersion: "26.12.1", pnpmVersion: "11.20.0", platform: "linux", architecture: "x64",
    },
  };
  const workflow = { revision: "a".repeat(40) };
  const cohortId = "docs-2026-11-30-platform-v1";
  return {
    integration: {
      schemaVersion: 4,
      repository,
      cohort: { schemaVersion: 3, cohortId, ...authority, packages, schemas, runtime, workflow },
    },
    managed: structuredClone({
      schemaVersion: 3,
      repository,
      cohortId,
      cohortAuthority: authority,
      packages,
      schemas,
      runtime,
      workflow,
    }),
    manifest: {
      packageManager: "pnpm@11.20.0",
      engines: { pnpm: "11.20.0" },
      devDependencies: {
        "@agent-teams/docs-protocol": "0.7.0",
        "@agent-teams/docs-protocol-agent-teams": "0.9.0",
        "@agent-teams/engineering-foundation": "4.2.1",
      },
    },
  };
}

test("local adoption assertions accept coherent prospective generation-3 images", () => {
  const { integration, managed, manifest } = prospectiveManagedCohortFixture();
  assertManagedCohort(integration, managed, manifest);
});

test("local adoption assertions reject inconsistent prospective images", async (t) => {
  for (const [name, mutate] of [
    ["unknown integration", (x) => { x.integration.schemaVersion = 9; }],
    ["mixed cohort generation", (x) => { x.integration.cohort.schemaVersion = 2; }],
    ["wrong managed generation", (x) => { x.managed.schemaVersion = 2; }],
    ["foreign repository", (x) => { x.managed.repository.id = "1"; }],
    ["foreign cohort", (x) => { x.integration.cohort.cohortId = "foreign"; }],
    ["changed direct package", (x) => { x.integration.cohort.packages.docsProtocol.version = "0.6.2"; }],
    ["manifest mismatch", (x) => { x.manifest.devDependencies["@agent-teams/docs-protocol"] = "0.6.2"; }],
    ["record mismatch", (x) => { x.managed.cohortAuthority.recordDigest = "sha256:" + "4".repeat(64); }],
    ["qualification mismatch", (x) => { x.managed.cohortAuthority.qualificationEventDigest = "sha256:" + "4".repeat(64); }],
    ["candidate mismatch", (x) => { x.managed.cohortAuthority.candidateDigest = "sha256:" + "4".repeat(64); }],
    ["runtime mismatch", (x) => { x.managed.runtime.selectedLane = "node-24-production-default"; }],
    ["workflow mismatch", (x) => { x.managed.workflow.revision = "b".repeat(40); }],
    ["schema mismatch", (x) => { x.managed.schemas.qualificationReceipt = 2; }],
    ["rollback mismatch", (x) => { x.managed.cohortAuthority.rollbackTo = ["foreign"]; }],
    ["matching stale authoring", (x) => { x.integration.cohort.packages.documentAuthoring.version = x.managed.packages.documentAuthoring.version = "0.3.2"; }],
    ["matching stale mutation", (x) => { x.integration.cohort.packages.repositoryMutation.version = x.managed.packages.repositoryMutation.version = "0.2.2"; }],
    ["matching stale Node range", (x) => { x.integration.cohort.runtime.node = x.managed.runtime.node = ">=26.11.1 <27"; }],
    ["matching stale runtime", (x) => { x.integration.cohort.runtime.qualificationRuntime.nodeVersion = x.managed.runtime.qualificationRuntime.nodeVersion = "26.11.1"; }],
    ["stale package manager", (x) => { x.manifest.packageManager = "pnpm@11.18.0"; }],
    ["stale pnpm engine", (x) => { x.manifest.engines.pnpm = ">=11.18.0 <12"; }],
  ]) {
    await t.test(name, () => {
      const fixture = prospectiveManagedCohortFixture();
      mutate(fixture);
      assert.throws(() => assertManagedCohort(fixture.integration, fixture.managed, fixture.manifest), {
        name: "AssertionError",
      });
    });
  }
});

async function disposableRepository(run) {
  const root = await mkdtemp(join(tmpdir(), "atd-p-"));
  try {
    await cp(join(repositoryRoot, "docs"), join(root, "docs"), { recursive: true });
    await cp(join(repositoryRoot, "architecture"), join(root, "architecture"), { recursive: true });
    await mkdir(join(root, ".agents", "skills", "docs-authoring"), { recursive: true });
    await cp(
      join(repositoryRoot, ".agents", "skills", "docs-authoring", "SKILL.md"),
      join(root, ".agents", "skills", "docs-authoring", "SKILL.md"),
    );
    await cp(join(repositoryRoot, "AGENTS.md"), join(root, "AGENTS.md"));
    await cp(join(repositoryRoot, "package.json"), join(root, "package.json"));
    await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

function docs(root, command, ...args) {
  const result = spawnSync(
    process.execPath,
    [protocolCli, command, "--consumer", root, "--profile", protocolProfile, "--json", ...args],
    { encoding: "utf8" },
  );
  let envelope;
  try {
    envelope = JSON.parse(result.stdout);
  } catch {
    assert.fail(`Docs Protocol did not return JSON. stderr: ${result.stderr}`);
  }
  return { envelope, status: result.status, stderr: result.stderr };
}

test("keeps protocol and Platform semantics in every repository gate", async () => {
  const [manifest, protocol] = await Promise.all([
    readFile(join(repositoryRoot, "package.json"), "utf8").then(JSON.parse),
    readFile(join(repositoryRoot, protocolProfile), "utf8").then(parseYaml),
  ]);
  assert.equal(
    manifest.scripts["docs:protocol:check"],
    "pnpm docs:check && pnpm docs:semantic && pnpm docs:validators && pnpm docs:qualification",
  );
  assert.equal(
    manifest.scripts["docs:semantic"],
    "markdownlint-cli2 README.md AGENTS.md 'docs/**/*.md'",
  );
  assert.equal(
    manifest.scripts["docs:validators"],
    "pnpm docs:validate:platform-architecture && pnpm docs:validate:domain-materialization",
  );
  assert.equal(
    manifest.scripts["docs:qualification"],
    "node --test scripts/docs/docs-protocol-adoption.test.mjs",
  );
  assert.match(
    manifest.scripts["docs:validate:platform-architecture"],
    /validate-platform-orchestrator-review\.mjs/u,
  );
  assert.match(
    manifest.scripts["docs:validate:domain-materialization"],
    /validate-platform-domain\.mjs/u,
  );
  assert.deepEqual(protocol.semanticValidatorIds, [
    "platform.architecture",
    "platform.domain-materialization",
  ]);
  for (const gate of ["check", "check:fast"]) {
    assert.match(manifest.scripts[gate], /pnpm docs:protocol:check/u);
  }
  assert.equal(
    manifest.scripts["check:changed"],
    "agent-teams-foundation agent-workflow changed --consumer .",
  );
});

test("qualifies every active Platform authoring type with data-only scenarios", async () => {
  const [qualification, authoringProfile] = await Promise.all([
    readFile(
      join(repositoryRoot, "architecture/foundation/docs-protocol-qualification.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(join(repositoryRoot, "architecture/foundation/document-authoring.yaml"), "utf8").then(
      parseYaml,
    ),
  ]);
  assert.deepEqual(
    qualification.scenarios.map(({ type }) => type).toSorted(),
    authoringProfile.authoring.artifactTypes.map(({ type }) => type).toSorted(),
  );
  assert.equal(authoringProfile.schemaVersion, 3);
});

test("fails closed for an unknown owner", async () => {
  await disposableRepository(async (root) => {
    const target = join(root, "docs", "architecture", "README.md");
    const source = await readFile(target, "utf8");
    await writeFile(target, source.replace("owner: architecture", "owner: architecture/unknown"));

    const result = docs(root, "check");
    assert.notEqual(result.status, 0);
    assert.equal(result.envelope.outcome, "violation");
    assert.ok(
      result.envelope.diagnostics.some(({ ruleId }) => ruleId === "document.catalog.owner-unknown"),
      JSON.stringify(result.envelope.diagnostics),
    );
  });
});

test("fails closed for an unresolved relation", async () => {
  await disposableRepository(async (root) => {
    const target = join(root, "docs", "architecture", "README.md");
    const source = await readFile(target, "utf8");
    await writeFile(
      target,
      source.replace(
        "summary: Navigation for current and proposed Platform architecture.",
        "summary: Navigation for current and proposed Platform architecture.\nrelated:\n  - missing.document",
      ),
    );

    const result = docs(root, "check");
    assert.notEqual(result.status, 0);
    assert.equal(result.envelope.outcome, "violation");
    assert.ok(
      result.envelope.diagnostics.some(({ ruleId }) => ruleId === "docs.metadata.common-semantics"),
      JSON.stringify(result.envelope.diagnostics),
    );
  });
});

test("fails closed for an unresolved blocker reference", async () => {
  await disposableRepository(async (root) => {
    const target = join(root, "docs", "architecture", "README.md");
    const source = await readFile(target, "utf8");
    await writeFile(
      target,
      source.replace(
        "summary: Navigation for current and proposed Platform architecture.",
        "summary: Navigation for current and proposed Platform architecture.\nblocked_by:\n  - missing.blocker",
      ),
    );

    const result = docs(root, "check");
    assert.notEqual(result.status, 0);
    assert.equal(result.envelope.outcome, "violation");
    assert.ok(
      result.envelope.diagnostics.some(({ ruleId }) => ruleId === "docs.metadata.common-semantics"),
      JSON.stringify(result.envelope.diagnostics),
    );
  });
});

test("fails closed for a stale code anchor", async () => {
  await disposableRepository(async (root) => {
    const target = join(root, "docs", "architecture", "README.md");
    const source = await readFile(target, "utf8");
    await writeFile(
      target,
      source.replace(
        "summary: Navigation for current and proposed Platform architecture.",
        "summary: Navigation for current and proposed Platform architecture.\ncode_anchors:\n  - pattern: packages/missing.ts\n    enforcement: required",
      ),
    );

    const result = docs(root, "check");
    assert.notEqual(result.status, 0);
    assert.equal(result.envelope.outcome, "violation");
    assert.ok(result.envelope.diagnostics.some(({ ruleId }) => ruleId.includes("anchor")));
  });
});
