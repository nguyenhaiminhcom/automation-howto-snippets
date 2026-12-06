# How to stop a Next.js service worker caching auth redirects

Cache only a 200 basic response that was not redirected, skip auth routes in the fetch handler, and rename the cache so the old redirect entries are deleted.

Full explanation: [https://nguyenhaiminh.com/en/howto/stop-a-next-js-service-worker-caching-auth-redirects](https://nguyenhaiminh.com/en/howto/stop-a-next-js-service-worker-caching-auth-redirects)

## Files

- `sw.js`: the code from the post, unchanged. Service worker. The test mocks fetch and Cache Storage.
- `sw.test.cjs`: tests.

## Use

Serve sw.js from public/ and register it from the app. Edit CACHE, OFFLINE_URL and NEVER_CACHE at the top.

## Test

From the repository root:

```
node --test "snippets/stop-a-next-js-service-worker-caching-auth-redirects/*.test.*"
```
