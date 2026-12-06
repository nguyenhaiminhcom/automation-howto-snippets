// Read one node's runs and errors from an n8n execution that is "too large to display".
// Usage: N8N_URL=YOUR_N8N_URL N8N_API_KEY=YOUR_API_KEY node read-node-error.mjs <executionId> ["Node name"]
import { createWriteStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const [id, nodeName] = process.argv.slice(2);
const base = (process.env.N8N_URL || "").replace(/\/+$/, "");
if (!id || !base || !process.env.N8N_API_KEY) throw new Error("Set N8N_URL, N8N_API_KEY and pass an execution id");

const url = `${base}/api/v1/executions/${encodeURIComponent(id)}?includeData=true&ignoreDataSizeLimit=true`;
const res = await fetch(url, { headers: { "X-N8N-API-KEY": process.env.N8N_API_KEY } });
if (!res.ok) {
  const hint = res.status >= 502 ? " The proxy gave up on the full download; ask n8n support for this execution." : "";
  throw new Error(`n8n API returned HTTP ${res.status}.${hint}`);
}
const file = `execution-${id}.json`; // keep a copy so you only download once
await pipeline(Readable.fromWeb(res.body), createWriteStream(file));
const exec = JSON.parse(await readFile(file, "utf8"));
if (exec.dataTooLargeToDisplay) throw new Error("Still too large: this n8n version ignores ignoreDataSizeLimit. Update n8n, or raise EXECUTIONS_DATA_MAX_DISPLAY_SIZE if you self-host.");

const runData = exec.data?.resultData?.runData ?? {};
const errorsOf = (run) => [
  ...(run.error ? [run.error] : []),
  ...(run.data?.main ?? []).flat().filter((item) => item?.json?.error).map((item) => item.json.error),
];
if (exec.data?.resultData?.error) console.log("Execution error:", exec.data.resultData.error.message);

if (!nodeName || !runData[nodeName]) {
  if (nodeName) console.log(`No node named "${nodeName}" in this execution.`);
  const failed = Object.entries(runData).filter(([, runs]) => runs.some((r) => errorsOf(r).length));
  console.log("Nodes with errors:", failed.length ? failed.map(([name]) => name).join(", ") : "none");
  process.exit(nodeName ? 1 : 0);
}
runData[nodeName].forEach((run, i) => {
  const when = new Date(run.startTime).toISOString();
  console.log(`Run ${i + 1}: ${when}, ${run.executionTime} ms, status ${run.executionStatus ?? "unknown"}`);
  for (const err of errorsOf(run)) {
    const msg = typeof err === "string" ? err : err.message;
    console.log("  error:", msg, err.description ? `| ${err.description}` : "", err.httpCode ? `| HTTP ${err.httpCode}` : "");
  }
});
