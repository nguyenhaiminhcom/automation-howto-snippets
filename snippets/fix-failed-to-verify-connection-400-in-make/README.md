# How to fix 'Failed to verify connection [400]' in Make

A [400] when Make verifies a WhatsApp Coexistence connection means Meta rejected the check. Query the WABA yourself to see the real reason.

Full explanation: [https://nguyenhaiminh.com/en/howto/fix-failed-to-verify-connection-400-in-make](https://nguyenhaiminh.com/en/howto/fix-failed-to-verify-connection-400-in-make)

## Files

- `check-coexistence.js`: the code from the post, unchanged. Node script, read-only calls to the Meta Graph API.
- `check-coexistence.test.mjs`: tests.

## Use

```
GRAPH_BASE_URL=... WABA_ID=... WHATSAPP_TOKEN=... node check-coexistence.js
```

## Test

From the repository root:

```
node --test "snippets/fix-failed-to-verify-connection-400-in-make/*.test.*"
```
