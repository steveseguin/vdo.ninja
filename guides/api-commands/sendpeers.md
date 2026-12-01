---
description: Send a VDO.Ninja protocol message to connected peers.
---

# sendPeers

For custom application data, use [sendData](senddata.md). The equivalent low-level message wraps the application data in `pipe`.

```javascript
iframe.contentWindow.postMessage({ sendPeers: { pipe: { status: "ready" } } }, new URL(iframe.src).origin);
```
