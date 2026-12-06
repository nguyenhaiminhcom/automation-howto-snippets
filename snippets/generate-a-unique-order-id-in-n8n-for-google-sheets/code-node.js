// n8n Code node, mode "Run Once for All Items". Name the node "Generate Order ID".
// Expects incoming items shaped like { phone: '...', details: '...' }.
const TIME_ZONE = 'Asia/Ho_Chi_Minh'; // your restaurant's time zone
const PREFIX = 'ORD';
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0/O or 1/I, easy to read aloud

function randomSuffix(length, random) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[Math.floor(random() * ALPHABET.length)];
  }
  return out;
}

function localDay(now, timeZone) {
  // The en-CA locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function makeOrderId(now, taken, random) {
  const day = localDay(now, TIME_ZONE).replace(/-/g, '');
  let id;
  do {
    id = `${PREFIX}-${day}-${randomSuffix(6, random)}`;
  } while (taken.has(id)); // no duplicates inside one run
  taken.add(id);
  return id;
}

function buildOrders(items, now = new Date(), random = Math.random) {
  const taken = new Set();
  return items.map((item, index) => ({
    json: {
      // Keys match the sheet headers, so the Google Sheets node can map them automatically.
      'Order ID': makeOrderId(now, taken, random),
      'Customer Phone': String(item.json.phone ?? '').trim(),
      'Order Details': item.json.details ?? '',
      Status: 'New',
      Date: localDay(now, TIME_ZONE),
    },
    pairedItem: { item: index },
  }));
}

// Inside n8n, $input exists and the node returns the new rows.
if (typeof $input !== 'undefined') {
  return buildOrders($input.all());
}
