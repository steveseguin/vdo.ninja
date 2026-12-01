---
description: List inbound stream IDs and labels.
---

# getStreamIDs

The reply contains a `streamIDs` object keyed by stream ID. An unlabeled stream can have a false label.

```javascript
iframe.contentWindow.postMessage({ getStreamIDs: true }, new URL(iframe.src).origin);
```
