# How to catch a green n8n run that saved nothing

Add a Code node that reads the saved rows back, compares their IDs with the planned ones, and throws when any are missing or duplicated.

Full explanation: [https://nguyenhaiminh.com/en/howto/catch-an-n8n-run-that-finishes-green-but-saved-nothing](https://nguyenhaiminh.com/en/howto/catch-an-n8n-run-that-finishes-green-but-saved-nothing)

## Files

- `code-node.js`: the code from the post, unchanged. n8n Code node.
- `code-node.test.mjs`: tests.

## Use

```
Paste into an n8n Code node after the node that reads back the saved rows, then uncomment the last lines.
```

## Test

From the repository root:

```
node --test "snippets/catch-an-n8n-run-that-finishes-green-but-saved-nothing/*.test.*"
```
