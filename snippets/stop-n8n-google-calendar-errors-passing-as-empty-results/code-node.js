// n8n Code node, mode: Run Once for All Items.
// Place it right after Google Calendar (Get Many) with
// Always Output Data: ON and On Error: Continue (regular output).
function classifyCalendarLookup(items) {
  const calendarEvents = [];
  let errorMessage = '';

  for (const item of items) {
    const json = (item && item.json) || {};
    const failure = json.error;

    if (failure) {
      // Error item produced by "Continue (regular output)".
      errorMessage = typeof failure === 'string'
        ? failure
        : String(failure.message || 'Calendar lookup failed');
      continue;
    }

    // Placeholder item produced by Always Output Data: no keys at all.
    if (Object.keys(json).length === 0) continue;

    calendarEvents.push(json);
  }

  const lookupFailed = errorMessage !== '';

  return [{
    json: {
      lookupFailed,
      errorMessage,
      eventCount: lookupFailed ? 0 : calendarEvents.length,
      calendarEvents: lookupFailed ? [] : calendarEvents,
    },
  }];
}

// Last line inside the n8n Code node (remove the two slashes):
// return classifyCalendarLookup($input.all());
