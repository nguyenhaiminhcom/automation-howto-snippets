// Read-only checks for a WhatsApp Business Coexistence number. Node 22+, no packages.
const CONFIG = {
  base: process.env.GRAPH_BASE_URL || "YOUR_GRAPH_API_BASE_URL", // Meta Graph API root incl. version
  wabaId: process.env.WABA_ID || "YOUR_WABA_ID",
  token: process.env.WHATSAPP_TOKEN || "", // keep the token in the environment only
};

const HINTS = {
  190: "Token is expired or invalid. Create a new one.",
  100: "Wrong ID, or the token cannot see this object. Check the WABA ID and asset access.",
  10: "Permission missing. The token needs whatsapp_business_management.",
  200: "Permission missing. The token needs whatsapp_business_management.",
};

async function graphGet(path, { base, token, fetchImpl }) {
  const res = await fetchImpl(`${base}/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const { error = {} } = body;
    const { code = 0, message = "no detail" } = error;
    const hint = HINTS[code] || "Read the message; it usually names the failing field.";
    throw new Error(`[${res.status}] code ${code}: ${message} -> ${hint}`);
  }
  return body;
}

async function diagnose({ base, wabaId, token, fetchImpl = fetch }) {
  const ctx = { base, token, fetchImpl };
  const findings = [];
  const fields = "id,status,platform_type,is_on_biz_app,code_verification_status";
  const { data: list = [] } = await graphGet(`${wabaId}/phone_numbers?fields=${fields}`, ctx);
  if (list.length === 0) {
    findings.push("No phone number on this WABA: onboarding did not finish, or the WABA ID is wrong.");
  }
  for (const { id, status, platform_type, is_on_biz_app } of list) {
    if (is_on_biz_app !== true) findings.push(`${id}: not flagged as a Business App (Coexistence) number.`);
    if (platform_type !== "CLOUD_API") findings.push(`${id}: platform_type is ${platform_type}, expected CLOUD_API.`);
    if (status !== "CONNECTED") findings.push(`${id}: status is ${status}, expected CONNECTED.`);
  }
  const { data: apps = [] } = await graphGet(`${wabaId}/subscribed_apps`, ctx);
  if (apps.length === 0) {
    findings.push("No app is subscribed to this WABA: the partner side of the signup did not complete.");
  }
  return findings;
}

async function main() {
  if (!CONFIG.token) {
    console.log("Set GRAPH_BASE_URL, WABA_ID and WHATSAPP_TOKEN, then run again.");
    return;
  }
  const findings = await diagnose(CONFIG);
  console.log(findings.length ? findings.join("\n") : "Meta side looks complete. Create the connection in Make again.");
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
