---
description: Read the current state of streams in the embedded VDO.Ninja page.
---

# getDetailedState

The reply contains a `detailedState` object keyed by stream ID. On the director page it includes each guest's scene selections. Include `cib` to match the reply to your request.

```javascript
iframe.contentWindow.postMessage({ getDetailedState: true, cib: "room-state" }, new URL(iframe.src).origin);
```
