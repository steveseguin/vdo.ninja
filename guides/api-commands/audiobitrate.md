---
description: Request an audio bitrate in kbps for incoming streams in a scene or view.
---

# audiobitrate

## Type

number

## Co-actions

| Action | Type    | Required |                                                        |
| ------ | ------- | -------- | ------------------------------------------------------ |
| "lock" | boolean | No       | Locks bitrate (prevents the automixer from overriding) |

### Example

```
iframe.contentWindow.postMessage({ "audiobitrate": 128, "lock": true }, new URL(iframe.src).origin);
```
