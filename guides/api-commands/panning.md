---
description: API command reference for panning in VDO.Ninja including purpose syntax and usage examples.
---

# panning



| Value   | Description                |
| ------- | -------------------------- |
| (0-180) | set stereo panning (0-180) |

### CODE EXAMPLE

```
iframe.contentWindow.postMessage({ "panning": 100 }, new URL(iframe.src).origin);
```
