import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { assertManagedCohort } from "./managed-cohort-contract.ts";

interface IntegrationFixture {
  schemaVersion: number;
  repository: { id: string };
  cohort: {
    schemaVersion: number;
    cohortId: string;
    candidateDigest?: string;
    schemas: { consumerIntegration: number; managedState: number };
    runtime: { node: string; pnpm: string };
  };
}
interface StateFixture {
  schemaVersion: number;
  cohortId: string;
  schemas: IntegrationFixture["cohort"]["schemas"];
  runtime: IntegrationFixture["cohort"]["runtime"];
  cohortAuthority: { candidateDigest?: string };
}
interface ManifestFixture {
  packageManager: string;
  devDependencies: Record<string, string>;
}
async function inputs() {
  const root = new URL("../../", import.meta.url);
  const read = async (path: string): Promise<unknown> =>
    JSON.parse(await readFile(new URL(path, root), "utf8"));
  return {
    integration: (await read(
      "architecture/foundation/docs-consumer-integration.json",
    )) as IntegrationFixture,
    state: (await read("architecture/foundation/docs-protocol-managed-state.json")) as StateFixture,
    manifest: (await read("package.json")) as ManifestFixture,
  };
}

test("managed contract accepts the actually declared generation and exact direct roots", async () => {
  const { integration, state, manifest } = await inputs();
  assertManagedCohort(integration, state, manifest);
});

// Inert local consistency fixture; these bytes are never a qualified cohort or publication.
async function generationThree() {
  const { integration, state, manifest } = await inputs();
  integration.schemaVersion = 4;
  integration.cohort.schemaVersion = 3;
  integration.cohort.cohortId = "docs-2000-01-01-test-only-generation-three";
  integration.cohort.candidateDigest = `sha256:${"a".repeat(64)}`;
  integration.cohort.schemas.consumerIntegration = 4;
  integration.cohort.schemas.managedState = 3;
  integration.cohort.runtime.node = "99.0.0";
  integration.cohort.runtime.pnpm = "99.0.0";
  state.schemaVersion = 3;
  state.cohortId = integration.cohort.cohortId;
  state.schemas = structuredClone(integration.cohort.schemas);
  state.runtime = structuredClone(integration.cohort.runtime);
  state.cohortAuthority.candidateDigest = integration.cohort.candidateDigest;
  manifest.packageManager = "pnpm@99.0.0";
  return { integration, state, manifest };
}

test("managed contract admits declared gen3 and rejects partial generation or candidate drift", async () => {
  const { integration, state, manifest } = await generationThree();
  assertManagedCohort(integration, state, manifest);
  const wrongState = structuredClone(state);
  wrongState.schemaVersion = 2;
  assert.throws(() => assertManagedCohort(integration, wrongState, manifest));
  wrongState.schemaVersion = 3;
  wrongState.cohortAuthority.candidateDigest = `sha256:${"b".repeat(64)}`;
  assert.throws(() => assertManagedCohort(integration, wrongState, manifest));
  const future = structuredClone(integration);
  future.schemaVersion = 5;
  assert.throws(() => assertManagedCohort(future, state, manifest));
});

test("managed contract rejects reader pins, runtime switches and repository substitution", async () => {
  const { integration, state, manifest } = await generationThree();
  const wrongPin = structuredClone(manifest);
  wrongPin.devDependencies["@agent-teams/docs-protocol-agent-teams"] = "test-only-mismatch";
  assert.throws(() => assertManagedCohort(integration, state, wrongPin));
  const wrongRuntime = structuredClone(manifest);
  wrongRuntime.packageManager = "pnpm@98.0.0";
  assert.throws(() => assertManagedCohort(integration, state, wrongRuntime));
  const wrongState = structuredClone(state);
  wrongState.runtime.pnpm = "98.0.0";
  assert.throws(() => assertManagedCohort(integration, wrongState, manifest));
  const wrongRepository = structuredClone(integration);
  wrongRepository.repository.id = "test-only-wrong-repository";
  assert.throws(() => assertManagedCohort(wrongRepository, state, manifest));
});
