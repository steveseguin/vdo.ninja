---
description: >-
  For those on macOS, if the camera works in Safari, but not Chrome, try the
  following options
---

# Camera works in Safari but fails in Chrome

### Check if its VDO.Ninja specific or browser-wide

Often the camera will not just fail to load in VDO.Ninja, but fail to load with any web app in Chrome or browser.

You can confirm its not VDO.Ninja specific by going to the following page and seeing if the camera works with this simple camera app: [https://webrtc.github.io/samples/src/content/devices/input-output/](https://webrtc.github.io/samples/src/content/devices/input-output/)

If it fails only within VDO.Ninja, make sure you've enabled the Camera and Microphone permissions for VDO.Ninja.

<figure><img src="../.gitbook/assets/image (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1).png" alt=""><figcaption><p>Make sure VDO.Ninja has access to the camera and microphone</p></figcaption></figure>

### Check macOS permissions for Chrome

Open **System Settings > Privacy & Security > Camera** and enable Google Chrome. If the microphone also fails, check **Microphone**. Quit and reopen Chrome after changing access. [Apple camera permission settings](https://support.apple.com/guide/mac-help/control-access-to-your-camera-mchlf6d108da/mac).

### Check whether another app has the camera

Quit apps using the camera, reopen Chrome, and select the camera again. If closing those apps does not release the camera, restart the Mac. If you need the same camera in both OBS and VDO.Ninja, see [using a camera in both apps](cant-load-camera-both-in-obs-and-vdon.md).
