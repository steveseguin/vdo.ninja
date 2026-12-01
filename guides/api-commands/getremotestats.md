---
description: Request connection statistics from publishers.
---

# getRemoteStats

The embedded viewer requests stats from its connected publishers. When a publisher responds, the iframe posts `remoteStats`, `streamID` and `UUID` to the parent page.

```javascript
iframe.contentWindow.postMessage({ getRemoteStats: true }, new URL(iframe.src).origin);
```
