---
description: Subscribe to connection statistics from publishers.
---

# requestStatsContinuous

Send `true` to request updates and `false` to stop them. The iframe posts publisher responses to the parent as `remoteStats`.

```javascript
iframe.contentWindow.postMessage({ requestStatsContinuous: true }, new URL(iframe.src).origin);
```
