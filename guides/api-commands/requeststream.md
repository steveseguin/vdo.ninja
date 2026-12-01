---
description: Request a stream by its stream ID.
---

# requestStream

Use the stream ID as the value. For example, an embedded room page can request a separate roomless stream.

```javascript
iframe.contentWindow.postMessage({ requestStream: "GuestCamera" }, new URL(iframe.src).origin);
```
