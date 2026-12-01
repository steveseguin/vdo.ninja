---
description: Remove an incoming video element from the embedded page.
---

# remove

Use a stream ID as `target`, or `"*"` for all inbound feeds. To remove a guest from a room scene, use the director command `setScene` with the scene number in `value` and `value2: false`.

```javascript
iframe.contentWindow.postMessage({ target: "GuestCamera", remove: true }, new URL(iframe.src).origin);
```
