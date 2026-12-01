---
description: Mutes/unmutes camera
---

# camera

Sender Option! ([`&push`](../../source-settings/push.md))

| Value    | Description    |
| -------- | -------------- |
| true     | Turns the camera on   |
| false    | Turns the camera off  |
| "toggle" | Toggles on/off |

### CODE EXAMPLE

```
iframe.contentWindow.postMessage({ "camera": true }, new URL(iframe.src).origin);
```
