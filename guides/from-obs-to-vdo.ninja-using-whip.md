---
description: Publishing from OBS Studio to VDO.Ninja using WHIP
---

# From OBS to VDO.Ninja using WHIP

Use OBS Studio's WHIP output to send its program feed to one VDO.Ninja viewer. Open the viewer before you start streaming from OBS.

Use a current [OBS Studio release](https://obsproject.com/download). WHIP output was introduced in OBS 30. For connection issues between networks, see [WHIP connection troubleshooting](#whip-connection-troubleshooting).

### Steps

1. **Prepare VDO.Ninja**
   * Make up a unique stream token (e.g., `STREAMTOKEN123`)
   * Create your VDO.Ninja link: `https://vdo.ninja/?whip=STREAMTOKEN123`
   * Open this link in a web browser on the receiving end
2. **Configure OBS Studio**
   * Open OBS Studio
   * Go to Settings > Stream
   * Select "WHIP" as the service
   * For the server, enter: `https://whip.vdo.ninja`
   * For the Bearer Token, enter the same token as the viewer (for example, `STREAMTOKEN123`)
3. **Choose Encoding Settings**
   * In OBS, go to Settings > Output
   * Select your preferred encoder:
     * Software (x264) for H.264
     * NVIDIA NVENC for H.264 (if you have an NVIDIA GPU)
     * AMD AMF for H.264 (if you have an AMD GPU)
     * AV1 (if supported by your hardware and OBS version)
   * Set your desired bitrate (e.g., 2500-6000 Kbps for 1080p)
4. **Go Live**
   * In OBS, click "Start Streaming"
   * The stream should appear automatically in the opened VDO.Ninja window

{% hint style="info" %}
The stream token you give to OBS is the stream ID you specified in VDO.Ninja.
{% endhint %}

<figure><img src="../.gitbook/assets/image (250).png" alt=""><figcaption><p>Example setup for OBS to VDO</p></figcaption></figure>

### Encoder options that can offer smooth playback

Start with H.264 and Opus for broad viewer compatibility. For x264 settings and viewer buffering, see [Recommended OBS WHIP settings](obs-whip-output-settings.md).

### WHIP connection troubleshooting

1. Check that the viewer is open and both ends use the same token.
2. If the feed works on a LAN but fails across networks, use a current OBS build. Recent OBS releases can gather ICE candidates using STUN or TURN servers advertised by a WHIP endpoint. Network restrictions and the OBS build can still affect the connection.
3. If direct VDO.Ninja playback still fails across networks, a patched OBS build for VDO.Ninja is also available. [Windows build](https://backup.vdo.ninja/OBS_VDO_Ninja.zip), [macOS build](https://drive.google.com/file/d/1bDln_cOuAb3wA0fzvXwsY8WX1vZKGEIJ/view?usp=sharing), [OBS fork](https://github.com/steveseguin/obs-studio).

### Streaming to more than one viewer

Use [Meshcast](https://meshcast.io) to ingest WHIP once and distribute it to multiple viewers, or use a self-hosted WHIP/WHEP server such as MediaMTX.

### Alternative browser-free option

If looking for alternatives to publishing into VDO.Ninja, consider checking out [Raspberry.Ninja](../updates/updates-raspberry.ninja.md) also, which supports a broad range of encoders, including AV1-AOM, Intel QuickSync, Raspberry Pis, Nvidia Jetson, and many other hardware and software options. Playback is smooth, with support for multiple viewers. Runs on most systems, including Linux and _Windows Subsystem for Linux_ (WSL).

{% embed url="https://www.youtube.com/watch?v=ynSOE2d4Z9Y" %}
Demoing OBS to VDO.Ninja via WHIP
{% endembed %}

Related WHIP videos:

{% embed url="https://www.youtube.com/watch?v=_RHBsAJmfGs" %}



