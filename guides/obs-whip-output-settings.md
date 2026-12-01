---
description: Encoder options that can offer smooth playback
---

# Recommended OBS WHIP settings

For H.264 with the OBS x264 software encoder, these settings are a starting point:

* Rate Control: CRF
* CRF: 23
* Keyframe Interval: 1s
* Preset: Veryfast
* Profile: High
* Tune: Fastdecode (optional)
* x264 Options: `bframes=0` to disable B-frames for browser playback

If video arrives unevenly, try [`&buffer=2500`](../advanced-settings/view-parameters/buffer.md) on the viewer link. It adds playback delay. If OBS cannot connect at all, see [WHIP connection troubleshooting](from-obs-to-vdo.ninja-using-whip.md#whip-connection-troubleshooting).

## How to view WHIP streams using VDO.Ninja

There's a guide here for those looking to go live from OBS to VDO.Ninja via WHIP

{% embed url="https://docs.vdo.ninja/guides/from-obs-to-vdo.ninja-using-whip" %}

If looking for alternatives to publishing into VDO.Ninja, consider checking out [Raspberry.Ninja](../updates/updates-raspberry.ninja.md) also, which supports a broad range of encoders, including AV1-AOM, Intel QuickSync, Raspberry Pis, Nvidia Jetson, and many other hardware and software options. Playback is smooth, with support for multiple viewers. Runs on most systems, including Linux and _Windows Subsystem for Linux_ (WSL).
