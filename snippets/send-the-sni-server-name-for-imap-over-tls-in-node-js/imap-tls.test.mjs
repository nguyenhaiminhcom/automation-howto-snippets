import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { EventEmitter } from "node:events";

const require = createRequire(import.meta.url);
const { sniName, buildTlsOptions, connectImapTls } = require("./imap-tls.js");

test("SNI is the DNS name, never an IP address", () => {
  assert.equal(sniName("imap.example.com"), "imap.example.com");
  assert.equal(sniName("192.0.2.10", "imap.example.com"), "imap.example.com");
  assert.throws(() => sniName("192.0.2.10"), /servername/);
  assert.throws(() => sniName("::1"), /servername/);
  assert.throws(() => sniName(""), /servername/);
});

test("direct TLS sets host and port; STARTTLS reuses the socket", () => {
  assert.deepEqual(buildTlsOptions({ host: "imap.example.com" }), { servername: "imap.example.com", host: "imap.example.com", port: 993 });
  const socket = {};
  const opts = buildTlsOptions({ host: "imap.example.com", socket });
  assert.equal(opts.socket, socket);
  assert.equal(opts.host, undefined);
  assert.equal(Object.hasOwn(opts, "rejectUnauthorized"), false); // certificate checks stay on
});

test("connectImapTls resolves on secureConnect and rejects on error", async () => {
  let seen;
  const fakeTls = (fail) => ({
    connect(options, onSecure) {
      seen = options;
      const s = new EventEmitter();
      setImmediate(() => (fail ? s.emit("error", new Error("cert mismatch")) : onSecure()));
      return s;
    },
  });
  await connectImapTls({ host: "imap.example.com" }, fakeTls(false));
  assert.equal(seen.servername, "imap.example.com");
  await assert.rejects(connectImapTls({ host: "imap.example.com" }, fakeTls(true)), /cert mismatch/);
});
