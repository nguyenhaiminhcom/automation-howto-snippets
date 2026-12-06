import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet } from "../_lib/load.mjs";

// The published file reads `require.main === module`; give it a module that is not main.
const { diff, verifyAtDestination } = loadSnippet(here(import.meta.url, "verify-destination.js"), ["diff", "verifyAtDestination"], {
  require: { main: null },
  module: {},
});

test("diff lists missing and different fields, compares as strings", () => {
  assert.deepEqual(diff({ total: 10, status: "paid", note: "x" }, { total: "10", status: "open" }), [
    { field: "status", expected: "paid", actual: "open" },
    { field: "note", expected: "x", actual: null },
  ]);
});

test("record found and matching: ok after one read", async () => {
  const r = await verifyAtDestination({ id: "A1", expected: { total: 5 }, read: async () => ({ total: 5 }) });
  assert.equal(r.ok, true);
  assert.equal(r.attempts, 1);
  assert.ok(r.checkedAt);
});

test("record appears late: retries until it matches", async () => {
  const answers = [null, { total: 4 }, { total: 5 }];
  const r = await verifyAtDestination({ id: "A1", expected: { total: 5 }, read: async () => answers.shift(), delayMs: 1 });
  assert.equal(r.ok, true);
  assert.equal(r.attempts, 3);
});

test("record never appears: not ok, evidence kept", async () => {
  const r = await verifyAtDestination({ id: "A1", expected: { total: 5 }, read: async () => null, attempts: 2, delayMs: 1 });
  assert.equal(r.ok, false);
  assert.deepEqual(r.mismatches, [{ field: "*", expected: "record exists", actual: null }]);
});
