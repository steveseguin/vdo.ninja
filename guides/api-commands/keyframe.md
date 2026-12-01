---
description: API command reference for keyframe in VDO.Ninja including purpose syntax and usage examples.
---

# keyframe



| Value | Description   |
| ----- | ------------- |
| true  | Send keyframe |

### CODE EXAMPLE

```
iframe.contentWindow.postMessage({ "keyframe": true }, new URL(iframe.src).origin);
```
