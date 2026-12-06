import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { decodeHeader } = require("./decode-header.js");

test("adjacent words of one charset join, including a split multibyte character", () => {
  assert.equal(decodeHeader("=?UTF-8?Q?Developme?= =?UTF-8?Q?nt?="), "Development");
  // "é" is 0xC3 0xA9, split across two encoded words
  assert.equal(decodeHeader("=?UTF-8?Q?caf=C3?= =?UTF-8?Q?=A9?="), "café");
  assert.equal(decodeHeader("=?utf-8?B?SGVsbG8g?=\r\n =?utf-8?B?V29ybGQ=?="), "Hello World");
});

test("text between words is kept, underscores become spaces", () => {
  assert.equal(decodeHeader("Re: =?UTF-8?Q?Hello_there?= and =?UTF-8?Q?bye?="), "Re: Hello there and bye");
  assert.equal(decodeHeader("plain subject"), "plain subject");
});

test("different charsets are not mixed, language tag ignored", () => {
  assert.equal(decodeHeader("=?ISO-8859-1?Q?caf=E9?= =?UTF-8?Q?_ok?="), "café ok");
  assert.equal(decodeHeader("=?UTF-8*en?Q?hi?="), "hi");
});

test("unknown charset falls back to latin1", () => {
  assert.equal(decodeHeader("=?x-unknown?Q?abc?="), "abc");
});
