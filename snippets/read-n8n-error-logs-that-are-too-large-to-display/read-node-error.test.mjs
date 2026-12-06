// Mock n8n public API on localhost and run the script against it.
import http from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
const run = promisify(execFile);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "read-node-error.mjs");
const big = "x".repeat(5_000_000); // stands in for the large payload
const full = { id: "42", dataTooLargeToDisplay: false, data: { resultData: { runData: {
  "Get rows": [{ startTime: 1764835200000, executionTime: 900, executionStatus: "success", data: { main: [[{ json: { blob: big } }]] } }],
  "Upload file": [
    { startTime: 1764835201000, executionTime: 5400, executionStatus: "success", data: { main: [[], [{ json: { error: { message: "Forbidden - perhaps check your credentials?", httpCode: "403" } } }]] } },
    { startTime: 1764835210000, executionTime: 700, executionStatus: "success", data: { main: [[{ json: { id: "file-2" } }], []] } },
  ],
  "Notify": [{ startTime: 1764835211000, executionTime: 80, executionStatus: "error", error: { message: "Bad request", description: "channel_not_found" } }],
} } } };
let mode = "ok", seen = [];
const server = http.createServer((req, res) => {
  seen.push(req.url);
  if (req.headers["x-n8n-api-key"] !== "test-key") { res.writeHead(401).end(); return; }
  if (mode === "502") { res.writeHead(502).end("Bad gateway"); return; }
  const u = new URL(req.url, "http://x");
  const ignore = u.searchParams.get("ignoreDataSizeLimit") === "true" && mode !== "old";
  const body = ignore ? full : { id: "42", dataTooLargeToDisplay: true, data: {} };
  res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body));
});
test("reads runs and errors of one node from a mock n8n API", async () => {
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const cwd = await mkdtemp(path.join(tmpdir(), "n8nlog-"));
const env = { ...process.env, N8N_URL: `http://127.0.0.1:${server.address().port}/`, N8N_API_KEY: "test-key" };
const go = (...args) => run(process.execPath, [script, ...args], { cwd, env }).catch((e) => e);
try {
  let r = await go("42", "Upload file");
  assert.match(seen[0], /^\/api\/v1\/executions\/42\?includeData=true&ignoreDataSizeLimit=true$/);
  assert.match(r.stdout, /Run 1: 2025-12-04T08:00:01.000Z, 5400 ms/);
  assert.match(r.stdout, /error: Forbidden - perhaps check your credentials\?.*HTTP 403/);
  assert.match(r.stdout, /Run 2: .* 700 ms/);
  assert.equal((r.stdout.match(/error:/g) || []).length, 1);
  r = await go("42");
  assert.match(r.stdout, /Nodes with errors: Upload file, Notify/);
  r = await go("42", "Notify");
  assert.match(r.stdout, /error: Bad request \| channel_not_found/);
  r = await go("42", "Missing");
  assert.equal(r.code, 1); assert.match(r.stdout, /No node named "Missing"/);
  mode = "old"; r = await go("42", "Upload file");
  assert.equal(r.code, 1); assert.match(r.stderr, /Still too large/);
  mode = "502"; r = await go("42", "Upload file");
  assert.equal(r.code, 1); assert.match(r.stderr, /HTTP 502\. The proxy gave up/);
  r = await run(process.execPath, [script], { cwd, env: { ...env, N8N_API_KEY: "" } }).catch((e) => e);
  assert.equal(r.code, 1); assert.match(r.stderr, /Set N8N_URL, N8N_API_KEY/);
} finally { server.close(); }
});
