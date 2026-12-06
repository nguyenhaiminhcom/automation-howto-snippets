# How to send the SNI server name for IMAP over TLS in Node.js

Pass servername to tls.connect so Node.js sends SNI and the IMAP server returns the certificate for your host, not a placeholder one.

Full explanation: [https://nguyenhaiminh.com/en/howto/send-the-sni-server-name-for-imap-over-tls-in-node-js](https://nguyenhaiminh.com/en/howto/send-the-sni-server-name-for-imap-over-tls-in-node-js)

## Files

- `imap-tls.js`: the code from the post, unchanged. Node module. The test uses a fake TLS layer; no network.
- `imap-tls.test.mjs`: tests.

## Use

```
const { connectImapTls } = require("./imap-tls.js");
```

## Test

From the repository root:

```
node --test "snippets/send-the-sni-server-name-for-imap-over-tls-in-node-js/*.test.*"
```
