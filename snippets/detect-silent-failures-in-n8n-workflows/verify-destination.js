// verify-destination.js - Node 22, no dependencies
// Usage: node verify-destination.js <id> '<expected JSON>'
const DEST_URL = "https://example.com/api/orders"; // read endpoint of the destination
const API_KEY = process.env.DEST_API_KEY || "YOUR_API_KEY";

// Read the record from the destination. Returns null when it does not exist.
async function readBack(id) {
  const res = await fetch(`${DEST_URL}/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Read-back failed: HTTP ${res.status}`);
  return res.json();
}

// List every expected field that is missing or different at the destination.
function diff(expected, actual) {
  const mismatches = [];
  for (const [field, want] of Object.entries(expected)) {
    const got = actual[field];
    if (got === undefined || String(got) !== String(want)) {
      mismatches.push({ field, expected: want, actual: got ?? null });
    }
  }
  return mismatches;
}

// Check the destination, retry a few times, never modify anything.
async function verifyAtDestination({ id, expected, read = readBack, attempts = 3, delayMs = 2000 }) {
  const record = { id, expected, actual: null, mismatches: [], attempts: 0, ok: false, checkedAt: null };
  for (let i = 1; i <= attempts; i++) {
    record.attempts = i;
    record.actual = await read(id);
    record.mismatches = record.actual
      ? diff(expected, record.actual)
      : [{ field: "*", expected: "record exists", actual: null }];
    if (record.mismatches.length === 0) break;
    if (i < attempts) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  record.ok = record.mismatches.length === 0;
  record.checkedAt = new Date().toISOString();
  return record;
}

async function main() {
  const record = await verifyAtDestination({
    id: process.argv[2],
    expected: JSON.parse(process.argv[3] || "{}"),
  });
  console.log(JSON.stringify(record)); // one evidence line per run: store it
  if (!record.ok) process.exitCode = 1; // non-zero exit fails the calling step
}

if (require.main === module && process.argv[2]) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
