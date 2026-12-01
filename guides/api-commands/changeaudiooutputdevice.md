---
description: Select the audio output device for the embedded page.
---

# changeAudioOutputDevice

Pass the `deviceId` of an audio output returned by [getDeviceList](getdevicelist.md). The example assumes `output` is the chosen device. Browser support for output selection is required.

```javascript
iframe.contentWindow.postMessage({ changeAudioOutputDevice: output.deviceId }, new URL(iframe.src).origin);
```
