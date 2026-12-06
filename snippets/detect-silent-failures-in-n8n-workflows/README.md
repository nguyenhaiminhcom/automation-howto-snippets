# How to detect silent failures in n8n workflows

A green execution log only proves the workflow ran. Read the record back from the destination after each run and fail the run if it is missing.

Full explanation: [https://nguyenhaiminh.com/en/howto/detect-silent-failures-in-n8n-workflows](https://nguyenhaiminh.com/en/howto/detect-silent-failures-in-n8n-workflows)

## Files

- `verify-destination.js`: the code from the post, unchanged. Node script. Set DEST_URL to the read endpoint of your destination.
- `verify-destination.test.mjs`: tests.

## Use

```
DEST_API_KEY=YOUR_API_KEY node verify-destination.js <id> '{"status":"paid"}'
```

## Test

From the repository root:

```
node --test "snippets/detect-silent-failures-in-n8n-workflows/*.test.*"
```
