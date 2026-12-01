---
description: Tells the connected peers if they are live or not via a tally light change.
---

# sceneState

## Type

boolean

### Example

```
iframe.contentWindow.postMessage({ "sceneState": true }, new URL(iframe.src).origin);
```
