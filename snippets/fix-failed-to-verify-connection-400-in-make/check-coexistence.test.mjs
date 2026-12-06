import test from "node:test";
import assert from "node:assert/strict";
import { here, loadSnippet, silentConsole } from "../_lib/load.mjs";

// No token in the injected environment, so the file's own main() only prints a hint.
const { diagnose } = loadSnippet(here(import.meta.url, "check-coexistence.js"), ["diagnose"], {
  process: { env: {}, exitCode: 0 },
  console: silentConsole,
});

const base = "https://graph.example.com/v0";
function fakeFetch(routes, seen = []) {
  return async (url, init) => {
    seen.push({ url, auth: init.headers.Authorization });
    const path = url.slice(base.length + 1).split("?")[0];
    const [status, body] = routes[path];
    return { ok: status < 400, status, json: async () => body };
  };
}

test("a complete Coexistence setup has no findings", async () => {
  const seen = [];
  const fetchImpl = fakeFetch({
    "W1/phone_numbers": [200, { data: [{ id: "P1", status: "CONNECTED", platform_type: "CLOUD_API", is_on_biz_app: true }] }],
    "W1/subscribed_apps": [200, { data: [{ id: "app" }] }],
  }, seen);
  assert.deepEqual(await diagnose({ base, wabaId: "W1", token: "t", fetchImpl }), []);
  assert.equal(seen.length, 2);
  assert.equal(seen[0].auth, "Bearer t");
});

test("each missing step becomes a finding", async () => {
  const fetchImpl = fakeFetch({
    "W1/phone_numbers": [200, { data: [{ id: "P1", status: "PENDING", platform_type: "ON_PREMISE", is_on_biz_app: false }] }],
    "W1/subscribed_apps": [200, { data: [] }],
  });
  const f = await diagnose({ base, wabaId: "W1", token: "t", fetchImpl });
  assert.equal(f.length, 4);
  assert.match(f.join("\n"), /not flagged as a Business App/);
  assert.match(f.join("\n"), /No app is subscribed/);
});

test("Graph errors carry the code and a hint", async () => {
  const fetchImpl = fakeFetch({ "W1/phone_numbers": [401, { error: { code: 190, message: "expired" } }] });
  await assert.rejects(diagnose({ base, wabaId: "W1", token: "t", fetchImpl }), /\[401\] code 190: expired -> Token is expired/);
});
