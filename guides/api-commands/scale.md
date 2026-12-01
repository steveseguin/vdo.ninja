---
description: Set the requested video scale for inbound feeds.
---

# scale

Send a percentage and an optional target stream ID. Use `scale: false` to return to dynamic scaling.

```javascript
iframe.contentWindow.postMessage({ scale: 50, target: "GuestCamera" }, new URL(iframe.src).origin);
```
