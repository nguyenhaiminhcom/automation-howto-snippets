# How to stop n8n Calendar errors passing as empty results

Set On Error to Continue, keep Always Output Data on, and let one Code node flag items that carry an error field before the booking path runs.

Full explanation: [https://nguyenhaiminh.com/en/howto/stop-n8n-google-calendar-errors-passing-as-empty-results](https://nguyenhaiminh.com/en/howto/stop-n8n-google-calendar-errors-passing-as-empty-results)

## Files

- `code-node.js`: the code from the post, unchanged. n8n Code node.
- `code-node.test.mjs`: tests.

## Use

```
Paste into an n8n Code node after Google Calendar (Get Many), with Always Output Data on and On Error set to continue. Uncomment the last line.
```

## Test

From the repository root:

```
node --test "snippets/stop-n8n-google-calendar-errors-passing-as-empty-results/*.test.*"
```
