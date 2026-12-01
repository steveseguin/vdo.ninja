---
description: Read connection statistics from the embedded page.
---

# getStats

The reply contains `stats`. Include a `streamID` to select one inbound stream, or omit it to get the inbound and outbound connection snapshots.

```javascript
iframe.contentWindow.postMessage({ getStats: true }, new URL(iframe.src).origin);
```
