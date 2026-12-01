---
description: Send a VDO.Ninja protocol message to connected viewers.
---

# sendMessage

Pass an object. Use [sendChat](sendchat.md) to send a readable chat message, or [sendData](senddata.md) for application data.

```javascript
iframe.contentWindow.postMessage({ sendMessage: { pipe: { status: "ready" } } }, new URL(iframe.src).origin);
```
