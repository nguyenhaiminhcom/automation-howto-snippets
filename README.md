# automation-howto-snippets

The code from the How-to posts on [nguyenhaiminh.com](https://nguyenhaiminh.com/en/howto), one folder per post, each with tests.

Each post answers one real problem from n8n, Make, Node.js, Next.js or MQL5 tooling. The post explains why the problem happens; this repository holds the code so you can run it and check it yourself.

## Snippets

| Problem | Code | Post |
| --- | --- | --- |
| [Add a heartbeat ping to an n8n workflow safely](snippets/add-a-heartbeat-ping-to-an-n8n-workflow-safely/) | `build-workflow.js` | [post](https://nguyenhaiminh.com/en/howto/add-a-heartbeat-ping-to-an-n8n-workflow-safely) |
| [Alert on failed n8n workflow executions](snippets/alert-on-failed-n8n-workflow-executions/) | `workflow.json` | [post](https://nguyenhaiminh.com/en/howto/alert-on-failed-n8n-workflow-executions) |
| [Alert when an n8n fetch returns 200 but zero rows](snippets/alert-when-an-n8n-fetch-returns-200-but-zero-rows/) | `code-node.js` | [post](https://nguyenhaiminh.com/en/howto/alert-when-an-n8n-fetch-returns-200-but-zero-rows) |
| [Batch compile MQL5 and read UTF-16 MetaEditor logs](snippets/batch-compile-mql5-files-and-read-metaeditor-utf-16-logs/) | `compile_all.py` | [post](https://nguyenhaiminh.com/en/howto/batch-compile-mql5-files-and-read-metaeditor-utf-16-logs) |
| [Catch a 200 response that hides a failure in n8n](snippets/catch-a-200-response-that-hides-a-failure-in-n8n/) | `code-node.js` | [post](https://nguyenhaiminh.com/en/howto/catch-a-200-response-that-hides-a-failure-in-n8n) |
| [Catch a green n8n run that saved nothing](snippets/catch-an-n8n-run-that-finishes-green-but-saved-nothing/) | `code-node.js` | [post](https://nguyenhaiminh.com/en/howto/catch-an-n8n-run-that-finishes-green-but-saved-nothing) |
| [Decode adjacent RFC 2047 encoded words in Node.js](snippets/decode-adjacent-rfc-2047-encoded-words-in-node-js/) | `decode-header.js` | [post](https://nguyenhaiminh.com/en/howto/decode-adjacent-rfc-2047-encoded-words-in-node-js) |
| [Detect silent failures in n8n workflows](snippets/detect-silent-failures-in-n8n-workflows/) | `verify-destination.js` | [post](https://nguyenhaiminh.com/en/howto/detect-silent-failures-in-n8n-workflows) |
| [Fix 'Failed to verify connection [400]' in Make](snippets/fix-failed-to-verify-connection-400-in-make/) | `check-coexistence.js` | [post](https://nguyenhaiminh.com/en/howto/fix-failed-to-verify-connection-400-in-make) |
| [Generate a unique Order ID in n8n for Google Sheets](snippets/generate-a-unique-order-id-in-n8n-for-google-sheets/) | `code-node.js` | [post](https://nguyenhaiminh.com/en/howto/generate-a-unique-order-id-in-n8n-for-google-sheets) |
| [Read n8n error logs that are too large to display](snippets/read-n8n-error-logs-that-are-too-large-to-display/) | `read-node-error.mjs` | [post](https://nguyenhaiminh.com/en/howto/read-n8n-error-logs-that-are-too-large-to-display) |
| [Send the SNI server name for IMAP over TLS in Node.js](snippets/send-the-sni-server-name-for-imap-over-tls-in-node-js/) | `imap-tls.js` | [post](https://nguyenhaiminh.com/en/howto/send-the-sni-server-name-for-imap-over-tls-in-node-js) |
| [Stop a Next.js service worker caching auth redirects](snippets/stop-a-next-js-service-worker-caching-auth-redirects/) | `sw.js` | [post](https://nguyenhaiminh.com/en/howto/stop-a-next-js-service-worker-caching-auth-redirects) |
| [Stop n8n Calendar errors passing as empty results](snippets/stop-n8n-google-calendar-errors-passing-as-empty-results/) | `code-node.js` | [post](https://nguyenhaiminh.com/en/howto/stop-n8n-google-calendar-errors-passing-as-empty-results) |

## Run the tests

Requirements: Node.js 22 or newer, and Python 3.10 or newer for the MQL5 tool. There are no dependencies to install.

```
npm test          # all tests (Node, then Python)
npm run test:js   # Node tests only
npm run test:py   # Python tests only
```

The tests use mocks and fakes. Nothing calls a real API, n8n instance, mail server or MetaEditor, and no account is needed.

## How the n8n Code node snippets are tested

An n8n Code node runs your code as the body of a function, with `$input` and other helpers provided. The files in this repository are exactly what you paste into the node. The tests load them the same way, through a small helper in [`snippets/_lib/load.mjs`](snippets/_lib/load.mjs) that injects a fake `$input`.

## Keys and settings

Scripts that call an API read their settings from environment variables. See [`.env.example`](.env.example) for the names. Keep real keys in your environment or secret manager, never in the code.

## License

[MIT](LICENSE)
