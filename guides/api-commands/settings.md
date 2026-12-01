---
description: Set properties on incoming video elements in the embedded page.
---

# settings

Specify a stream ID in `target`, or use `"*"` for all inbound feeds. Pass the video element properties in a `settings` object.

```javascript
iframe.contentWindow.postMessage({ target: "GuestCamera", settings: { controls: true } }, new URL(iframe.src).origin);
```
