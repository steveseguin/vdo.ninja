---
description: Troubleshooting guide for Can't turn off echo-cancellation on macOS in VDO.Ninja and OBS with likely causes and practical fixes.
---

# Can't turn off echo-cancellation on macOS

Add `&aec=0` to the **publishing** link, then reconnect and select the intended audio input. This asks the browser to disable echo cancellation for microphone capture. [Echo cancellation settings](../source-settings/aec.md).

If music or background sounds still disappear, check automatic gain, noise suppression, and any processing on the interface. Compare a local recording made with the same input. A reported problem with the Scarlett Solo 3rd Gen may depend on the interface, browser, and macOS version. [Troubleshooting suppressed music](music-sounds-suppressed-or-ducked.md).
