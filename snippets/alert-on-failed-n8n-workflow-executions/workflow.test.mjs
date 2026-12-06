// Structure check only: n8n itself is not run here.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { here } from "../_lib/load.mjs";

const wf = JSON.parse(readFileSync(here(import.meta.url, "workflow.json"), "utf8"));

test("workflow has the three nodes with explicit versions", () => {
  assert.deepEqual(wf.nodes.map((n) => n.type), [
    "n8n-nodes-base.errorTrigger",
    "n8n-nodes-base.set",
    "n8n-nodes-base.httpRequest",
  ]);
  for (const n of wf.nodes) assert.equal(typeof n.typeVersion, "number", n.name);
  assert.equal(new Set(wf.nodes.map((n) => n.id)).size, wf.nodes.length);
});

test("connections form Error Trigger -> Build Alert -> Send Alert", () => {
  const names = new Set(wf.nodes.map((n) => n.name));
  for (const [from, { main }] of Object.entries(wf.connections)) {
    assert.ok(names.has(from));
    for (const out of main) for (const link of out) assert.ok(names.has(link.node), link.node);
  }
  assert.equal(wf.connections["Error Trigger"].main[0][0].node, "Build Alert");
  assert.equal(wf.connections["Build Alert"].main[0][0].node, "Send Alert");
});

test("alert text names the workflow, node, error and execution link; URL is a placeholder", () => {
  const text = wf.nodes[1].parameters.assignments.assignments[0].value;
  for (const part of ["$json.workflow.name", "$json.execution.lastNodeExecuted", "$json.execution.error.message", "$json.execution.url"])
    assert.ok(text.includes(part), part);
  assert.match(wf.nodes[2].parameters.url, /^https:\/\/example\.com\//);
  assert.equal(wf.active, false);
});
