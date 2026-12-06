// Test helper: run a snippet file the way n8n runs a Code node (a function body),
// with chosen globals injected, and return the named functions it defines.
// The snippet files stay exactly as published; nothing is rewritten.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const here = (metaUrl, ...parts) => path.join(path.dirname(fileURLToPath(metaUrl)), ...parts);

export function loadSnippet(file, names, globals = {}) {
  const source = readFileSync(file, "utf8");
  const keys = Object.keys(globals);
  const body = `${source}\n;return { ${names.join(", ")} };`;
  return new Function(...keys, body)(...keys.map((k) => globals[k]));
}

// Same, but returns what the snippet itself returns (the n8n Code node output).
export function runCodeNode(file, globals) {
  const source = readFileSync(file, "utf8");
  const keys = Object.keys(globals);
  return new Function(...keys, source)(...keys.map((k) => globals[k]));
}

export const items = (...rows) => rows.map((json) => ({ json }));
export const silentConsole = { log() {}, error() {}, warn() {} };
