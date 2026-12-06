# How to generate a unique Order ID in n8n for Google Sheets

Create the Order ID in an n8n Code node, append it as a new Google Sheets row, update by matching that ID, and pass it to a sub-workflow.

Full explanation: [https://nguyenhaiminh.com/en/howto/generate-a-unique-order-id-in-n8n-for-google-sheets](https://nguyenhaiminh.com/en/howto/generate-a-unique-order-id-in-n8n-for-google-sheets)

## Files

- `code-node.js`: the code from the post, unchanged. n8n Code node.
- `code-node.test.mjs`: tests.

## Use

```
Paste into an n8n Code node (Run Once for All Items) named "Generate Order ID", before the Google Sheets node. Set TIME_ZONE.
```

## Test

From the repository root:

```
node --test "snippets/generate-a-unique-order-id-in-n8n-for-google-sheets/*.test.*"
```
