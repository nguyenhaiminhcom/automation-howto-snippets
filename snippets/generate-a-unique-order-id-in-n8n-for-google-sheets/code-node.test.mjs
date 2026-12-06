import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet, runCodeNode, items } from "../_lib/load.mjs";

const file = here(import.meta.url, "code-node.js");
const { buildOrders } = loadSnippet(file, ["buildOrders"]);

test("ids use the local day in the configured time zone", () => {
  // 2026-01-01 20:00 UTC is already 2 January in Ho Chi Minh City (UTC+7)
  const [row] = buildOrders(items({ phone: " 0901 ", details: "pho" }), new Date("2026-01-01T20:00:00Z"), () => 0);
  assert.deepEqual(row.json, {
    "Order ID": "ORD-20260102-222222",
    "Customer Phone": "0901",
    "Order Details": "pho",
    Status: "New",
    Date: "2026-01-02",
  });
  assert.deepEqual(row.pairedItem, { item: 0 });
});

test("no duplicate ids inside one run, even if the random source repeats", () => {
  const seq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.99, 0, 0, 0, 0, 0];
  const rows = buildOrders(items({}, {}), new Date("2026-01-01T00:00:00Z"), () => seq.shift() ?? 0.5);
  assert.notEqual(rows[0].json["Order ID"], rows[1].json["Order ID"]);
});

test("ids only use the readable alphabet", () => {
  const rows = buildOrders(items(...Array.from({ length: 200 }, () => ({}))));
  for (const r of rows) assert.match(r.json["Order ID"], /^ORD-\d{8}-[2-9A-HJ-NP-Z]{6}$/);
  assert.equal(new Set(rows.map((r) => r.json["Order ID"])).size, 200);
});

test("inside n8n the node returns the rows", () => {
  const out = runCodeNode(file, { $input: { all: () => items({ phone: "1" }) } });
  assert.equal(out.length, 1);
  assert.equal(out[0].json["Customer Phone"], "1");
});
