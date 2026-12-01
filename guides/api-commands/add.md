---
description: Add an incoming video element to the embedded page's grid.
---

# add

Use a stream ID as `target`, or `"*"` for all inbound feeds. This changes the local display. To assign a guest to a room scene, use the director command `setScene` with the scene number in `value` and `value2: true`.

```javascript
iframe.contentWindow.postMessage({ target: "GuestCamera", add: true }, new URL(iframe.src).origin);
```
