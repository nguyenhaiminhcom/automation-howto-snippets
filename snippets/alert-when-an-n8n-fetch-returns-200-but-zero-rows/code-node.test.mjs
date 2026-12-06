import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet, items } from "../_lib/load.mjs";

const { guard, checkRowCount, median } = loadSnippet(here(import.meta.url, "code-node.js"), ["guard", "checkRowCount", "median"]);

test("median of odd and even lists", () => {
  assert.equal(median([5, 1, 3]), 3);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test("zero rows always alerts, even without history", () => {
  const store = {};
  assert.deepEqual(guard([], store)[0].json, { count: 0, alert: true, reason: "zero rows", baseline: null });
  assert.equal(guard(items({}), store)[0].json.reason, "zero rows"); // one empty item counts as zero
  assert.equal(store.rowCounts, undefined); // alerts never feed the baseline
});

test("builds history, then alerts on a drop below half the median", () => {
  const store = {};
  for (const n of [10, 12, 11]) assert.equal(guard(items(...Array.from({ length: n }, (_, i) => ({ i }))), store)[0].json.alert, false);
  assert.deepEqual(store.rowCounts, [10, 12, 11]);
  const low = guard(items({ a: 1 }, { a: 2 }), store)[0].json;
  assert.deepEqual(low, { count: 2, alert: true, reason: "below half of median", baseline: 11 });
  assert.deepEqual(store.rowCounts, [10, 12, 11]);
  assert.equal(checkRowCount(6, [10, 12, 11]).reason, "ok");
});

test("history keeps the last 7 healthy runs", () => {
  const store = { rowCounts: [1, 1, 1, 1, 1, 1, 1] };
  guard(items({ a: 1 }), store);
  assert.equal(store.rowCounts.length, 7);
});
