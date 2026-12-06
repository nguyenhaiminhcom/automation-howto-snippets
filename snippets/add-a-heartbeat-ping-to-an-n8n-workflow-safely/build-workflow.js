// Build an n8n workflow with heartbeat pings on side branches.
const PING_URL = "https://example.com/ping"; // replace with your monitor URL

const link = (node) => ({ node, type: "main", index: 0 });

function ping(name, position, event, countExpr) {
  return {
    name, position,
    type: "n8n-nodes-base.httpRequest",
    typeVersion: 4.2,                 // always explicit
    executeOnce: true,                // one ping per run, not one per item
    onError: "continueRegularOutput", // a monitor outage cannot fail the run
    parameters: {
      method: "POST",
      url: PING_URL,
      sendBody: true,
      bodyParameters: { parameters: [
        { name: "event", value: event },
        { name: "count", value: countExpr },
      ] },
      options: { timeout: 5000 },
    },
  };
}

function code(name, position, jsCode) {
  return { name, position, type: "n8n-nodes-base.code", typeVersion: 2, parameters: { jsCode } };
}

const workflow = {
  name: "Heartbeat example",
  nodes: [
    { name: "Start", position: [0, 0], type: "n8n-nodes-base.manualTrigger", typeVersion: 1, parameters: {} },
    code("Work", [220, 0], "return [{ json: { n: 1 } }, { json: { n: 2 } }];"),
    code("Use data", [440, 0], "return $input.all();"),
    ping("Ping start", [220, 200], "start", "0"),
    ping("Ping finish", [440, 200], "finish", "={{ $input.all().length }}"),
  ],
  // Each ping is a second target of the same output, with nothing after it.
  connections: {
    Start: { main: [[link("Work"), link("Ping start")]] },
    Work: { main: [[link("Use data"), link("Ping finish")]] },
  },
  settings: {},
};

function checkWorkflow(wf) {
  const problems = [];
  const names = new Set();
  for (const { name } of wf.nodes) names.add(name);
  for (const { name, typeVersion, executeOnce, onError, parameters } of wf.nodes) {
    if (typeof typeVersion !== "number") problems.push(`${name}: missing typeVersion`);
    if (parameters.url !== PING_URL) continue; // rules below are for ping nodes only
    if (wf.connections[name]) problems.push(`${name}: ping must be a dead end`);
    if (executeOnce !== true) problems.push(`${name}: executeOnce must be true`);
    if (onError !== "continueRegularOutput") problems.push(`${name}: onError must continue`);
  }
  for (const [from, { main }] of Object.entries(wf.connections))
    for (const outputs of main)
      for (const { node } of outputs)
        if (!names.has(node)) problems.push(`${from}: unknown target ${node}`);
  return problems;
}

const problems = checkWorkflow(workflow);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify(workflow, null, 2));
}
