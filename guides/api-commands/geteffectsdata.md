---
description: Receive tracking data from a running video effect.
---

# getEffectsData

Use `true` to request effect data or `false` to stop receiving updates. Select and start the desired effect separately.

```javascript
iframe.contentWindow.postMessage({ getEffectsData: true }, new URL(iframe.src).origin);
```
