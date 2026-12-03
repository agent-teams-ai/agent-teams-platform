import assert from "node:assert/strict";

type Mapping = Record<string, unknown>;
function mapping(value: unknown): Mapping {
  assert.ok(value !== null && typeof value === "object" && !Array.isArray(value));
  return value as Mapping;
}
const digest = /^sha256:(?!0{64}$)[a-f0-9]{64}$/u;
const repository = {
  provider: "github",
  id: "1319378484",
  nameWithOwner: "agent-teams-ai/agent-teams-platform",
};

/** Local consistency only. Central authenticates the selected cohort and its publication. */
export function assertManagedCohort(
  integrationInput: unknown,
  stateInput: unknown,
  manifestInput: unknown,
): void {
  const integration = mapping(integrationInput);
  const state = mapping(stateInput);
  const manifest = mapping(manifestInput);
  const cohort = mapping(integration["cohort"]);
  assert.deepEqual(integration["repository"], repository);
  assert.deepEqual(state["repository"], repository);
  assert.equal(cohort["channel"], "stable");
  assert.equal(typeof cohort["cohortId"], "string");
  assert.ok(String(cohort["cohortId"]).length > 0);
  assert.equal(state["cohortId"], cohort["cohortId"]);
  // Closed generations: retained gen2 and the published gen3 contract, without a future tuple.
  const generation = integration["schemaVersion"];
  assert.ok(generation === 3 || generation === 4, "Unsupported integration generation");
  assert.match(
    String(cohort["cohortId"]),
    generation === 3
      ? /^docs-\d{4}-\d{2}-\d{2}-stable\d+$/u
      : /^docs-\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/u,
  );
  assert.equal(cohort["schemaVersion"], generation - 1);
  assert.equal(state["schemaVersion"], generation - 1);
  const schemas = mapping(cohort["schemas"]);
  assert.equal(schemas["consumerIntegration"], generation);
  assert.equal(schemas["managedState"], state["schemaVersion"]);
  assert.equal(schemas["docsProtocol"], 1);
  for (const field of ["schemas", "packages", "runtime"]) {
    assert.deepEqual(state[field], cohort[field], `Managed ${field} differs from the cohort`);
  }
  const authority: Mapping = {};
  for (const field of [
    "channel",
    "recordDigest",
    "qualificationEventDigest",
    "eligibleAfter",
    "upgradeFrom",
    "rollbackTo",
  ]) {
    authority[field] = cohort[field];
  }
  for (const field of ["recordDigest", "qualificationEventDigest"]) {
    assert.match(String(cohort[field]), digest);
  }
  if (generation === 4) {
    assert.match(String(cohort["candidateDigest"]), digest);
    authority["candidateDigest"] = cohort["candidateDigest"];
    const runtime = mapping(cohort["runtime"]);
    assert.match(String(runtime["node"]), /^\d+\.\d+\.\d+$/u);
    assert.match(String(runtime["pnpm"]), /^\d+\.\d+\.\d+$/u);
    assert.equal(manifest["packageManager"], `pnpm@${String(runtime["pnpm"])}`);
  }
  assert.deepEqual(state["cohortAuthority"], authority);
  const packages = mapping(cohort["packages"]);
  const development = mapping(manifest["devDependencies"]);
  for (const [name, key] of [
    ["@agent-teams/docs-protocol", "docsProtocol"],
    ["@agent-teams/docs-protocol-agent-teams", "docsProtocolAgentTeams"],
    ["@agent-teams/engineering-foundation", "engineeringFoundation"],
  ] as const) {
    assert.match(String(mapping(packages[key])["version"]), /^\d+\.\d+\.\d+$/u);
    assert.equal(
      development[name],
      mapping(packages[key])["version"],
      `${name} must match the cohort`,
    );
  }
}
