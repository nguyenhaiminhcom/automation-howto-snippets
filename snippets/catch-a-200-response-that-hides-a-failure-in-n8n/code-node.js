// n8n Code node, mode "Run Once for All Items".
// Place it right after the HTTP Request node you want to guard.
const REQUIRED_FIELDS = ['id'];          // fields every good response must contain
const ERROR_KEYS = ['error', 'errors'];  // body keys that mean failure even on HTTP 200
const STEP_NAME = 'Save lead to CRM';    // shown in the alert so you know where to look

function findProblem(json) {
  if (json === null || typeof json !== 'object') {
    return 'response body is not a JSON object';
  }
  for (const key of ERROR_KEYS) {
    const value = json[key];
    const isEmptyList = Array.isArray(value) && value.length === 0;
    if (value && !isEmptyList) {
      return `body contains "${key}": ${JSON.stringify(value).slice(0, 200)}`;
    }
  }
  if (json.success === false || json.ok === false) {
    return 'body reports success/ok = false';
  }
  for (const field of REQUIRED_FIELDS) {
    const value = json[field];
    if (value === undefined || value === null || value === '') {
      return `missing required field "${field}"`;
    }
  }
  return null;
}

function checkItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error(`[${STEP_NAME}] silent failure: step returned 0 items`);
  }
  items.forEach((item, index) => {
    const problem = findProblem(item.json);
    if (problem) {
      throw new Error(`[${STEP_NAME}] silent failure on item ${index}: ${problem}`);
    }
  });
  return items;
}

// Inside n8n, $input exists and the checked items pass through unchanged.
if (typeof $input !== 'undefined') return checkItems($input.all());
