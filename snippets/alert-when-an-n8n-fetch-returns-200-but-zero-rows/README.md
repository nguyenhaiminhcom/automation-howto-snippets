# How to alert when an n8n fetch returns 200 but zero rows

Add a Code node that compares the row count with the median of the last seven runs and raises an alert when it is zero or below half.

Full explanation: [https://nguyenhaiminh.com/en/howto/alert-when-an-n8n-fetch-returns-200-but-zero-rows](https://nguyenhaiminh.com/en/howto/alert-when-an-n8n-fetch-returns-200-but-zero-rows)

## Files

- `code-node.js`: the code from the post, unchanged. n8n Code node.
- `code-node.test.mjs`: tests.

## Use

```
Paste into an n8n Code node (Run Once for All Items) after the fetch node, then uncomment the last line.
```

## Test

From the repository root:

```
node --test "snippets/alert-when-an-n8n-fetch-returns-200-but-zero-rows/*.test.*"
```
