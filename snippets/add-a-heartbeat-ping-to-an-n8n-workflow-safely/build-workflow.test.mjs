import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { here, loadSnippet, silentConsole } from "../_lib/load.mjs";

const file = here(import.meta.url, "build-workflow.js");

test("prints a workflow whose ping nodes are safe dead ends", () => {
  const wf = JSON.parse(execFileSync(process.execPath, [file], { encoding: "utf8" }));
  const pings = wf.nodes.filter((n) => n.name.startsWith("Ping"));
  assert.equal(pings.length, 2);
  for (const p of pings) {
    assert.equal(p.executeOnce, true);
    assert.equal(p.onError, "continueRegularOutput");
    assert.equal(wf.connections[p.name], undefined);
  }
  assert.deepEqual(wf.connections.Work.main[0].map((l) => l.node), ["Use data", "Ping finish"]);
});

test("checkWorkflow reports each broken rule", () => {
  const proc = { exitCode: 0 };
  const { checkWorkflow, workflow } = loadSnippet(file, ["checkWorkflow", "workflow"], { console: silentConsole, process: proc });
  assert.deepEqual(checkWorkflow(workflow), []);
  const bad = structuredClone(workflow);
  const ping = bad.nodes.find((n) => n.name === "Ping start");
  ping.executeOnce = false;
  ping.onError = "stopWorkflow";
  delete bad.nodes.find((n) => n.name === "Work").typeVersion;
  bad.connections["Ping start"] = { main: [[{ node: "Nowhere", type: "main", index: 0 }]] };
  const problems = checkWorkflow(bad);
  assert.ok(problems.includes("Work: missing typeVersion"));
  assert.ok(problems.includes("Ping start: ping must be a dead end"));
  assert.ok(problems.includes("Ping start: executeOnce must be true"));
  assert.ok(problems.includes("Ping start: onError must continue"));
  assert.ok(problems.includes("Ping start: unknown target Nowhere"));
});
