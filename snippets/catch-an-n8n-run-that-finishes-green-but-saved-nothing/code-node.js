// n8n Code node, mode "Run Once for All Items".
// Place it after a node that reads back the rows you just saved.
const ID_FIELD = 'id'; // field every real record must have
const MIN_PLANNED = 1; // fewer planned records than this is a failure

function realIds(rows, idField) {
  return rows
    .map((row) => (row ? row[idField] : undefined))
    .filter((id) => id !== undefined && id !== null && id !== '')
    .map(String);
}

function verifyRun(plannedRows, savedRows, idField = ID_FIELD, minPlanned = MIN_PLANNED) {
  const planned = new Set(realIds(plannedRows, idField));
  const savedCounts = new Map();
  for (const id of realIds(savedRows, idField)) {
    savedCounts.set(id, (savedCounts.get(id) || 0) + 1);
  }

  const missing = [...planned].filter((id) => !savedCounts.has(id));
  const duplicated = [...savedCounts]
    .filter(([, count]) => count > 1)
    .map(([id]) => id);

  const problems = [];
  if (planned.size < minPlanned) {
    problems.push(`${planned.size} real records planned, expected at least ${minPlanned}`);
  }
  if (missing.length > 0) {
    problems.push(`${missing.length} missing: ${missing.slice(0, 20).join(', ')}`);
  }
  if (duplicated.length > 0) {
    problems.push(`${duplicated.length} duplicated: ${duplicated.slice(0, 20).join(', ')}`);
  }
  if (problems.length > 0) {
    throw new Error(`Run verification failed: ${problems.join('; ')}`);
  }

  return [{ json: { ok: true, planned: planned.size, missing: 0, duplicated: 0 } }];
}

// Inside the n8n Code node, uncomment the next lines as the last lines.
// 'Planned rows' is the name of the node that holds the rows you meant to write.
// return verifyRun(
//   $('Planned rows').all().map((item) => item.json),
//   $input.all().map((item) => item.json),
// );
