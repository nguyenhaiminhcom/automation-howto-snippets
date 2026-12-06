# How to catch a 200 response that hides a failure in n8n

Add a Code node after the HTTP Request node that throws when a 200 response carries an error body or misses required fields, so n8n alerts you.

Full explanation: [https://nguyenhaiminh.com/en/howto/catch-a-200-response-that-hides-a-failure-in-n8n](https://nguyenhaiminh.com/en/howto/catch-a-200-response-that-hides-a-failure-in-n8n)

## Files

- `code-node.js`: the code from the post, unchanged. n8n Code node.
- `code-node.test.mjs`: tests.

## Use

```
Paste into an n8n Code node (Run Once for All Items) right after the HTTP Request node. Edit REQUIRED_FIELDS and STEP_NAME.
```

## Test

From the repository root:

```
node --test "snippets/catch-a-200-response-that-hides-a-failure-in-n8n/*.test.*"
```
