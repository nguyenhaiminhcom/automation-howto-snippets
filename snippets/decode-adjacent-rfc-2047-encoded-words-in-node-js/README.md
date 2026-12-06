# How to decode adjacent RFC 2047 encoded words in Node.js

Drop whitespace between adjacent RFC 2047 encoded words and join same-charset bytes before decoding, so email subjects are not split mid-word.

Full explanation: [https://nguyenhaiminh.com/en/howto/decode-adjacent-rfc-2047-encoded-words-in-node-js](https://nguyenhaiminh.com/en/howto/decode-adjacent-rfc-2047-encoded-words-in-node-js)

## Files

- `decode-header.js`: the code from the post, unchanged. Node module, no dependencies.
- `decode-header.test.mjs`: tests.

## Use

```
const { decodeHeader } = require("./decode-header.js");
```

## Test

From the repository root:

```
node --test "snippets/decode-adjacent-rfc-2047-encoded-words-in-node-js/*.test.*"
```
