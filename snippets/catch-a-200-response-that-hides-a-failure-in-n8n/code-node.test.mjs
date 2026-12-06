import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet, runCodeNode, items } from "../_lib/load.mjs";

const file = here(import.meta.url, "code-node.js");
const { findProblem, checkItems } = loadSnippet(file, ["findProblem", "checkItems"]);

test("good items pass through unchanged inside n8n", () => {
  const input = items({ id: 7, name: "a" }, { id: "x", errors: [] });
  assert.equal(runCodeNode(file, { $input: { all: () => input } }), input);
});

test("each kind of hidden failure is named", () => {
  assert.equal(findProblem(null), "response body is not a JSON object");
  assert.match(findProblem({ id: 1, error: "quota" }), /contains "error": "quota"/);
  assert.match(findProblem({ id: 1, errors: [{ m: "x" }] }), /contains "errors"/);
  assert.equal(findProblem({ id: 1, success: false }), "body reports success/ok = false");
  assert.equal(findProblem({ id: 1, ok: false }), "body reports success/ok = false");
  assert.equal(findProblem({ id: "" }), 'missing required field "id"');
  assert.equal(findProblem({ id: 0 }), null);
});

test("checkItems throws with the step name and item index", () => {
  assert.throws(() => checkItems([]), /\[Save lead to CRM\] silent failure: step returned 0 items/);
  assert.throws(() => checkItems(items({ id: 1 }, { name: "no id" })), /on item 1: missing required field "id"/);
});
