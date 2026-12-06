# How to read n8n error logs that are too large to display

Call the n8n public API with includeData and ignoreDataSizeLimit, save the JSON to a file, and print only the runs and errors of the node that failed.

Full explanation: [https://nguyenhaiminh.com/en/howto/read-n8n-error-logs-that-are-too-large-to-display](https://nguyenhaiminh.com/en/howto/read-n8n-error-logs-that-are-too-large-to-display)

## Files

- `read-node-error.mjs`: the code from the post, unchanged. Node script. The test runs it against a local mock of the n8n public API.
- `read-node-error.test.mjs`: tests.

## Use

```
N8N_URL=YOUR_N8N_URL N8N_API_KEY=YOUR_API_KEY node read-node-error.mjs <executionId> ["Node name"]
```

## Test

From the repository root:

```
node --test "snippets/read-n8n-error-logs-that-are-too-large-to-display/*.test.*"
```
