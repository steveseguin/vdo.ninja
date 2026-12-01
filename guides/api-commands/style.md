---
description: Apply a CSS stylesheet inside the embedded page.
---

# style

Pass valid CSS, including the selector and declaration block.

```javascript
iframe.contentWindow.postMessage({ style: "video { border: 4px dashed tomato; }" }, new URL(iframe.src).origin);
```
