import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet, items } from "../_lib/load.mjs";

const { classifyCalendarLookup } = loadSnippet(here(import.meta.url, "code-node.js"), ["classifyCalendarLookup"]);

test("real events are passed on", () => {
  const [out] = classifyCalendarLookup(items({ id: "e1" }, { id: "e2" }));
  assert.deepEqual(out.json, { lookupFailed: false, errorMessage: "", eventCount: 2, calendarEvents: [{ id: "e1" }, { id: "e2" }] });
});

test("the empty placeholder item means a real empty day", () => {
  assert.deepEqual(classifyCalendarLookup(items({}))[0].json, { lookupFailed: false, errorMessage: "", eventCount: 0, calendarEvents: [] });
});

test("an error item is a failure, not an empty calendar", () => {
  assert.equal(classifyCalendarLookup(items({ error: "Forbidden" }))[0].json.errorMessage, "Forbidden");
  const [out] = classifyCalendarLookup(items({ id: "e1" }, { error: { message: "Token expired" } }));
  assert.deepEqual(out.json, { lookupFailed: true, errorMessage: "Token expired", eventCount: 0, calendarEvents: [] });
  assert.equal(classifyCalendarLookup(items({ error: {} }))[0].json.errorMessage, "Calendar lookup failed");
});
