---
description: Platform specific VDO.Ninja notes for Firefox including compatibility limits and recommended fixes.
---

# Firefox

Firefox is not fully supported, although we try to maintain basic support for remote guest usage. It is recommend that you use:

* Chrome on PC
* Chrome on Android (maybe Opera if issues arise with Chrome)
* Chrome on macOS
* Safari on iOS

Firefox can sometimes work when Chrome does not. With some video camera devices, Chrome may fail to load a camera device, while Firefox will work.

OBS Browser Source uses an embedded Chromium browser. The Chromium 75 buffer limitation applies to older Windows builds of OBS, not current releases. See the [`&buffer` compatibility notes](../advanced-settings/view-parameters/buffer.md) for the supported versions and playback caveats.

Firefox does not support desktop audio sharing when using screensharing. Chrome does support desktop and tab audio sharing.

Firefox may lack support for some features like remote zoom and detailed debug stats.

Firefox supports up to around 2.5-mbps for 720p video and up to around 6-mbps for 1080p. It offers little control over video bitrates.

Firefox does not treat Stereo audio in the same way that Chrome does. Results using [`&stereo`](../general-settings/stereo.md) and Firefox may vary.
