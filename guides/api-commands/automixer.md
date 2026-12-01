---
description: Choose automatic or manual mixing.
---

# automixer

When the mixing mode has not yet been set, use `true` to enable automatic mixing or `false` for manual control. An existing manual-mode choice is preserved.

```javascript
iframe.contentWindow.postMessage({ automixer: false }, new URL(iframe.src).origin);
```
