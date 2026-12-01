---
description: Show or hide advanced controls in the embedded page.
---

# advancedMode

Use `true` to show advanced controls or `false` to hide them.

```javascript
iframe.contentWindow.postMessage({ advancedMode: true }, new URL(iframe.src).origin);
```
