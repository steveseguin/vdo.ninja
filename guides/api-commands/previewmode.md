---
description: Switch the director between the grid preview and control room.
---

# previewMode

Use `true` for grid preview or `false` for director controls.

```javascript
iframe.contentWindow.postMessage({ previewMode: true }, new URL(iframe.src).origin);
```
