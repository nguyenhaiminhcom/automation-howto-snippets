// Mock service-worker globals, load sw.js, and check every rule in it.
const assert = require("node:assert/strict");
const ORIGIN = "https://example.com";
const stores = new Map(), listeners = {};
const open = async (name) => {
  if (!stores.has(name)) stores.set(name, new Map());
  const m = stores.get(name);
  return { put: async (req, res) => m.set(req.url, res), add: async (u) => m.set(new URL(u, ORIGIN).href, new Response("offline page")) };
};
global.caches = {
  open,
  keys: async () => [...stores.keys()],
  delete: async (k) => stores.delete(k),
  match: async (req) => { const u = typeof req === "string" ? new URL(req, ORIGIN).href : req.url; for (const m of stores.values()) if (m.has(u)) return m.get(u); },
};
let claimed = false;
global.self = { location: new URL(ORIGIN), clients: { claim: async () => { claimed = true; } }, addEventListener: (t, fn) => { listeners[t] = fn; } };
let next; global.fetch = async () => { if (next instanceof Error) throw next; return next; };
const fake = (status, extra = {}) => ({ status, type: "basic", redirected: false, clone() { return this; }, ...extra, headers: new Headers(extra.headers || {}) });
const { canCache, isAuthPath } = require("./sw.js");
const get = (p, mode = "cors") => ({ url: ORIGIN + p, method: "GET", mode });
const cached = (p) => [...stores.values()].some((m) => m.has(ORIGIN + p));

require("node:test")("service worker rules", async () => {
  // install stores the offline page; activate drops an old cache that held a redirect
  stores.set("app-v1", new Map([[ORIGIN + "/dashboard", fake(302)]]));
  let w; listeners.install({ waitUntil: (p) => (w = p) }); await w;
  listeners.activate({ waitUntil: (p) => (w = p) }); await w;
  assert.deepEqual([...stores.keys()], ["app-v2"]); assert.ok(claimed);
  assert.ok(cached("/offline"));

  const run = async (req) => { let r = null; listeners.fetch({ request: req, respondWith: (p) => (r = p) }); return r && (await r); };
  for (const s of [301, 302, 307]) { next = fake(s); assert.equal((await run(get("/pricing", "navigate"))).status, s); assert.ok(!cached("/pricing"), `status ${s} cached`); }
  next = fake(0, { type: "opaqueredirect" }); await run(get("/pricing", "navigate")); assert.ok(!cached("/pricing"), "opaqueredirect cached");
  next = fake(200, { redirected: true }); await run(get("/members")); assert.ok(!cached("/members"), "followed redirect cached");
  next = fake(200, { headers: { "Cache-Control": "no-store" } }); await run(get("/me")); assert.ok(!cached("/me"), "no-store cached");
  next = fake(200); assert.equal(await run(get("/login?next=/app", "navigate")), null, "auth route handled by worker");
  assert.equal(await run({ url: "https://cdn.example.net/a.js", method: "GET", mode: "cors" }), null);
  assert.equal(await run({ url: ORIGIN + "/api/save", method: "POST", mode: "cors" }), null);
  next = fake(200); await run(get("/_next/static/chunks/main.js")); assert.ok(cached("/_next/static/chunks/main.js"));
  next = fake(200); await run(get("/docs", "navigate")); assert.ok(cached("/docs"));
  next = new TypeError("Failed to fetch");
  assert.equal((await run(get("/docs", "navigate"))).status, 200, "offline uses cached page");
  assert.equal(await (await run(get("/never-seen", "navigate"))).text(), "offline page");
  await assert.rejects(run(get("/never-seen.png")));
  assert.ok(isAuthPath(new URL(ORIGIN + "/api/auth/callback/github")) && !isAuthPath(new URL(ORIGIN + "/loginhelp")));
  assert.equal(canCache({ url: ORIGIN + "/x", method: "GET" }, fake(200)), true);
});
