# How to add a heartbeat ping to an n8n workflow safely

Put the ping HTTP Request node on its own branch with Execute Once and continue-on-error, and set typeVersion on every node in hand-built workflow JSON.

Full explanation: [https://nguyenhaiminh.com/en/howto/add-a-heartbeat-ping-to-an-n8n-workflow-safely](https://nguyenhaiminh.com/en/howto/add-a-heartbeat-ping-to-an-n8n-workflow-safely)

## Files

- `build-workflow.js`: the code from the post, unchanged. Node script. Prints an n8n workflow JSON you can import. Replace PING_URL first.
- `build-workflow.test.mjs`: tests.

## Use

```
node build-workflow.js > heartbeat.json
```

## Test

From the repository root:

```
node --test "snippets/add-a-heartbeat-ping-to-an-n8n-workflow-safely/*.test.*"
```
