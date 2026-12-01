---
description: End the embedded VDO.Ninja session.
---

# close

Send `close: true` to hang up or `close: "reload"` to hang up and reload. The presence of the `close` key triggers the action, including when its value is false. The alias is `hangup`.

```javascript
iframe.contentWindow.postMessage({ close: true }, new URL(iframe.src).origin);
```
