import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, lstat, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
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

test("ordinary Docs caller retains the inputless required gate and retires active managed paths", async () => {
  const caller = await readFile(join(repositoryRoot, ".github/workflows/docs-protocol.yml"), "utf8");
  const revision = caller.match(/docs-protocol-authoring\.yml@([a-f0-9]{40})\n$/u)?.[1];
  assert.ok(
    revision && revision !== "0".repeat(40),
    "The caller must pin an immutable ordinary source.",
  );
  assert.equal(
    caller,
    `name: Documentation Protocol\n\non:\n  pull_request:\n  merge_group:\n  push:\n\npermissions:\n  contents: read\n  id-token: write\n\njobs:\n  docs-protocol:\n    uses: agent-teams-ai/.github/.github/workflows/docs-protocol-authoring.yml@${revision}\n`,
  );
  for (const path of ["docs-consumer-integration.json", "docs-protocol-managed-state.json"]) {
    await assert.rejects(lstat(join(repositoryRoot, "architecture/foundation", path)), {
      code: "ENOENT",
    });
  }
});

test("historical stable31 integration retains its qualification contract and profile", async () => {
  const [qualification, integration, managedState, protocol, authoring] = await Promise.all([
    readFile(
      join(repositoryRoot, "architecture/foundation/docs-protocol-qualification.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(
      join(repositoryRoot, "scripts/docs/fixtures/managed-stable31/docs-consumer-integration.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(
      join(repositoryRoot, "scripts/docs/fixtures/managed-stable31/docs-protocol-managed-state.json"),
      "utf8",
    ).then(JSON.parse),
    readFile(join(repositoryRoot, "architecture/foundation/docs-protocol.yaml"), "utf8").then(
      parseYaml,
    ),
    readFile(join(repositoryRoot, "architecture/foundation/document-authoring.yaml"), "utf8").then(
      parseYaml,
    ),
  ]);
  assert.equal(integration.schemaVersion, 3);
  assert.equal(managedState.schemaVersion, 2);
  assert.equal(managedState.cohortId, integration.cohort.cohortId);
  assert.deepEqual(managedState.repository, integration.repository);
  assert.match(integration.cohort.cohortId, /^docs-\d{4}-\d{2}-\d{2}-stable\d+$/u);
  assert.equal(integration.cohort.packages.docsProtocol.version, "0.6.2");
  assert.equal(
    integration.cohort.packages.engineeringFoundation.version,
    "1.7.2",
  );
  assert.equal(
    integration.cohort.packages.docsProtocolAgentTeams.version,
    "0.3.2",
  );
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
  assert.equal(manifest.devDependencies["@agent-teams/engineering-foundation"], "1.7.2");
  assert.equal(manifest.devDependencies["@agent-teams/docs-protocol-agent-teams"], "0.3.2");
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

test("catalogs superseded ADRs and resolves historical references", async () => {
  await disposableRepository(async (root) => {
    const result = docs(root, "check");
    const historicalDiagnostics = result.envelope.diagnostics.filter(
      (diagnostic) =>
        ["document.catalog.metadata-invalid", "docs.metadata.common-semantics"].includes(
          diagnostic.ruleId,
        ) && JSON.stringify(diagnostic).includes("ADR-0007"),
    );
    assert.deepEqual(
      historicalDiagnostics,
      [],
      "A superseded ADR remains a valid, reachable historical decision.",
    );
  });
});
