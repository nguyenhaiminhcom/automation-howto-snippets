// n8n Code node, mode "Run Once for All Items".
// Place it right after the node that fetches the rows.
const HISTORY_SIZE = 7; // healthy runs kept for the baseline
const MIN_HISTORY = 3; // runs needed before the median is trusted
const DROP_RATIO = 0.5; // alert below half of the median

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function checkRowCount(count, history) {
  const baseline = history.length >= MIN_HISTORY ? median(history) : null;
  if (count === 0) {
    return { alert: true, reason: 'zero rows', baseline };
  }
  if (baseline === null) {
    return { alert: false, reason: 'not enough history', baseline };
  }
  if (count < baseline * DROP_RATIO) {
    return { alert: true, reason: 'below half of median', baseline };
  }
  return { alert: false, reason: 'ok', baseline };
}

function guard(items, staticData) {
  // An empty fetch can arrive as zero items or as one empty item.
  const rows = items.filter(
    (item) => item && item.json && Object.keys(item.json).length > 0
  );
  const count = rows.length;
  const history = staticData.rowCounts || [];
  const result = checkRowCount(count, history);
  // Only healthy runs feed the baseline, so an outage never becomes "normal".
  if (!result.alert) {
    staticData.rowCounts = [...history, count].slice(-HISTORY_SIZE);
  }
  return [{ json: { count, ...result } }];
}

// In n8n, uncomment the next line. It is the only n8n-specific line.
// return guard($input.all(), $getWorkflowStaticData('global'));
