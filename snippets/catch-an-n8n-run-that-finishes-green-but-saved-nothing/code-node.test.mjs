import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet } from "../_lib/load.mjs";

const { verifyRun } = loadSnippet(here(import.meta.url, "code-node.js"), ["verifyRun"]);

test("all planned rows saved once: ok", () => {
  assert.deepEqual(verifyRun([{ id: 1 }, { id: 2 }], [{ id: "2" }, { id: 1 }]), [
    { json: { ok: true, planned: 2, missing: 0, duplicated: 0 } },
  ]);
});

test("nothing planned is a failure, not a green run", () => {
  assert.throws(() => verifyRun([{ id: "" }, {}, null], []), /0 real records planned, expected at least 1/);
});

test("missing and duplicated ids are both reported", () => {
  assert.throws(
    () => verifyRun([{ id: 1 }, { id: 2 }, { id: 3 }], [{ id: 1 }, { id: 1 }, { id: 2 }]),
    /1 missing: 3; 1 duplicated: 1/,
  );
});

test("custom id field", () => {
  assert.equal(verifyRun([{ sku: "A" }], [{ sku: "A" }], "sku")[0].json.ok, true);
});
