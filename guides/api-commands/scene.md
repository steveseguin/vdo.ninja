---
description: Send a layout from the embedded director page to a scene output.
---

# scene

Send `scene` alongside `layout`. A scene number alone does not change guest membership. To address one connected output, include its peer `UUID`. With only the scene number, other connected outputs that accept layouts can also receive the layout.

```javascript
iframe.contentWindow.postMessage({ layout: [{ x: 0, y: 0, w: 100, h: 100, slot: 1 }], scene: "1", UUID: scenePeerUUID }, new URL(iframe.src).origin);
```
