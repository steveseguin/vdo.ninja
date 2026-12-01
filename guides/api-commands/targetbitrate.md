---
description: this sets the fundamental bitrate target, but does not necessarily "lock"
---

# targetBitrate



| Value type         | Description              |
| ------------------ | ------------------------ |
| (positive integer) | Set target bitrate in kbps |

### CODE EXAMPLE

```
iframe.contentWindow.postMessage({ "targetBitrate": 1000 }, new URL(iframe.src).origin);
```
