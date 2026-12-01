---
description: Reload the embedded VDO.Ninja page.
---

# reload

Send this command to the iframe you want to reload.

```javascript
iframe.contentWindow.postMessage({ reload: true }, new URL(iframe.src).origin);
```
