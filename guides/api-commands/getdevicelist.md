---
description: List local media devices available to the embedded page.
---

# getDeviceList

The reply contains `deviceList`. Browser permissions determine which devices and labels are available.

```javascript
iframe.contentWindow.postMessage({ getDeviceList: true }, new URL(iframe.src).origin);
```
