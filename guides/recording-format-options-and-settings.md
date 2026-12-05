---
description: >-
  A detailed guide to VDO.Ninja's recording URL parameters, codec choices,
  container formats, browser compatibility, and tips for getting the best
  results across desktop and mobile.
---

# Recording Format Options and Settings

Use this page to choose a recording method, then look up format settings if you need them.

## Make your first recording

1. Open the VDO.Ninja viewer link in a desktop browser and confirm picture and sound.
2. Right-click the video and choose **Record to disk**.
3. Make a short recording, stop it, and play the saved file. Check sound, motion, and whether your editor can open it before recording a full session.

For a finished OBS scene with overlays, use OBS's **Start Recording** instead. For a copy saved on the phone, use [native app recording](#native-iosandroid-app-recording).

The sections below are a reference for changing recording quality, formats, and automation. Leave them at their defaults for your first try.

***

## How Recording Works in VDO.Ninja

There are several ways to start a recording:

* **Right-click any video** and choose "Record to disk"
* **Use the Director control room** buttons (Record Local, Record Remote, Google Drive)
* **Add `&record` to a guest URL** to give them a dedicated record button
* **Use `&autorecord`** variants to start recording automatically on page load

When you start a recording (via right-click or director UI), a dialog appears with these options:

* **Use PCM audio format** — checkbox to record uncompressed audio
* **Audio-only recording** — checkbox to skip video
* **Bitrate slider** — adjustable from 50 to 10,000 kbps

Set the video codec in the URL before joining. Use `&recordcodec=mp4` to request MP4 where supported; there is no codec or container selector in the recording dialog.

***

## URL Parameter Reference

| Parameter | Purpose | Default |
| --- | --- | --- |
| [`&record`](../advanced-settings/recording-parameters/and-record.md) | Enable recording / set bitrate | 6000 kbps |
| [`&autorecord`](../advanced-settings/recording-parameters/and-autorecord.md) | Auto-record local + remote on load | — |
| [`&autorecordlocal`](../advanced-settings/recording-parameters/and-autorecordlocal.md) | Auto-record local video only | — |
| [`&autorecordremote`](../advanced-settings/recording-parameters/and-autorecordremote.md) | Auto-record remote video(s) only | — |
| [`&recordcodec`](../advanced-settings/recording-parameters/and-recordcodec.md) (`&rc`) | Choose video codec or MP4 container | VP8 when supported; otherwise browser fallback |
| [`&pcm`](../advanced-settings/recording-parameters/and-pcm.md) | Record uncompressed PCM audio | off (uses Opus) |
| `&splitrecording` | Split recording into segments | 5 min |
| [`&recordmotion`](../advanced-settings/recording-parameters/and-recordmotion.md) | Snapshot on motion detection | sensitivity 15 |
| `&recordwindow` (`&rw`) | Record entire browser tab/scene | 6000 kbps |
| [`&chunked`](../newly-added-parameters/and-chunked.md) | Chunked/WebCodecs publishing and direct-to-disk recording path | 2500 kbps |
| `&recordfolder` | Google Drive folder name for uploads | — |
| `&studioiso` | Enable/disable podcast studio isolated recording | on |
| `&framegrab` | Frame capture source URL | — |

***

## `&record` — The Core Parameter

Add `&record` to a guest/sender link to give them a record button, or use it with a value to set the recording bitrate.

| Value | Behaviour |
| --- | --- |
| _(no value)_ | Video + audio at 6000 kbps |
| Positive integer (e.g. `6000`) | Video + audio at that kbps |
| `0` | Audio-only, 32-bit PCM lossless |
| Negative integer (e.g. `-120`) | Audio-only, Opus at that kbps |
| `false` or `off` | Disable recording entirely (hides buttons, blocks remote triggering) |

When recording is started from the right-click menu or from the director panel without `&record` in the URL, the default bitrate is **6000 kbps**.

The Director can also start and stop recordings remotely for all guests via the director control room, using the "Record Local", "Record Remote", and batch "start all / stop all" buttons.

***

## Auto-Record Variants

These work exactly like `&record` but start recording automatically when the page loads — no user interaction required.

* **`&autorecord`** — records both local and all remote streams
* **`&autorecordlocal`** — records only your own local stream
* **`&autorecordremote`** — records only incoming remote streams

All accept the same bitrate values as `&record`.

***

## Choosing the Video Codec (`&recordcodec`)

Use `&recordcodec` (alias `&rc`) **in the URL** to choose which video codec the recording uses. This is the only way to select the codec — it cannot be changed from the recording dialog mid-session.

**Example:** `https://vdo.ninja/?push=abc123&record=6000&recordcodec=h264`

| Codec | Notes |
| --- | --- |
| `vp8` | Most compatible. Default fallback on Chromium browsers. Recommended for Android devices. |
| `vp9` | Better compression than VP8. Good for high-resolution recordings. |
| `h264` | Hardware-friendly. Used by the MP4 fallback on older Safari. May not work well when recording remote iOS streams on Chromium. |
| `av1` | Best compression. Limited browser and hardware support — requires AV1 hardware encoder on most devices. |
| `mp4` | Requests MP4 with browser-selected codecs. Does not override PCM or audio-only recording. |

### Checking codec support and choosing wisely

A useful workflow is to use [https://vdo.ninja/codecs](https://vdo.ninja/codecs) to check which recording codecs and formats your browser supports, then set `&recordcodec` accordingly. For H.265/HEVC specifically, you can check support at [https://vdo.ninja/h265](https://vdo.ninja/h265).

Unsupported choices fall back to a browser-supported format. Check the saved file to see which format was used.

If a requested codec is unavailable, VDO.Ninja falls back to a supported format. Check the saved file rather than assuming its format from the URL.

***

## Container Formats and Browser Differences

VDO.Ninja normally requests WebM, with MP4 fallback on older Safari. Use `&recordcodec=mp4` to request MP4 where supported.

### Chromium Browsers (Chrome, Edge, Brave — Desktop and Android)

* **Container:** WebM (`.webm`) by default, or MP4 (`.mp4`) when requested and supported
* **Default video codec:** VP8
* **Default audio codec:** Opus
* **Also supports:** VP9, H.264, AV1 (hardware dependent)

### Firefox (Desktop and Android)

* **Container:** WebM (`.webm`)
* **Default video codec:** VP8
* **Default audio codec:** Opus
* **Also supports:** VP9

### Safari — Desktop macOS

**Safari before 18.4 (before 2025):**

* **Container:** MP4 (`.mp4`) — no WebM support at all
* **Video codec:** H.264 only
* **Audio codec:** AAC only
* Known bug: older Safari could report the mimeType as `video/webm` but actually output MP4/H.264 data

**Safari 18.4+ (2025 onwards):**

Safari added [WebM recording support in 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/), so VDO.Ninja can now use its usual VP8/Opus WebM default on Safari too.

* **Container:** MP4 or WebM
* **Video codecs:** H.264, HEVC, VP8, VP9, AV1 (hardware dependent)
* **Audio codecs:** AAC, Opus, ALAC (lossless), PCM (lossless)

### iOS Safari (iPhone / iPad)

**iOS before 18.4:**

* **Container:** MP4 (`.mp4`) only
* **Video codec:** H.264 only
* **Audio codec:** AAC only
* WebM recording was completely unavailable

**iOS 18.4+:**

* Same expanded support as desktop Safari 18.4+ (WebM, VP8/VP9, Opus now available)

### Android Chrome

* Same as desktop Chrome — WebM container, VP8 default
* Hardware encoding availability varies by device chipset
* VP8 is recommended (`&recordcodec=vp8`) for older or lower-end Android devices

### Summary Table

| Platform / Browser | Container | Default Video | Default Audio |
| --- | --- | --- | --- |
| Chrome / Edge / Brave (desktop) | WebM | VP8 | Opus |
| Chrome (Android) | WebM | VP8 | Opus |
| Firefox (desktop / Android) | WebM | VP8 | Opus |
| Safari < 18.4 (macOS) | **MP4** | **H.264** | **AAC** |
| Safari 18.4+ (macOS) | WebM by default; MP4 opt-in | VP8 (WebM) | Opus (WebM) |
| iOS Safari < 18.4 | **MP4** | **H.264** | **AAC** |
| iOS Safari 18.4+ | WebM by default; MP4 opt-in | VP8 (WebM) | Opus (WebM) |

> You can check which codecs your specific browser supports at [https://vdo.ninja/codecs](https://vdo.ninja/codecs)

### What this means in practice

Guests on different browsers may produce different file formats. If your player or editor needs MP4, request it with `&recordcodec=mp4` or convert the saved file afterward.

***

## Audio Options

### Default Audio Bitrate Scaling

VDO.Ninja automatically adjusts audio bitrate based on video bitrate:

| Recording Bitrate | Audio Bitrate |
| --- | --- |
| Below 1000 kbps | 100 kbps |
| 1000–5999 kbps | 130 kbps |
| 6000–19999 kbps | 256 kbps |
| 20000+ kbps | Included in total bitrate |

### `&pcm` — Lossless Audio Recording

Adding `&pcm` to the URL records audio as uncompressed PCM instead of Opus. This is ideal for podcasting or music production where audio quality is critical.

You can also check the "Use PCM audio format" checkbox in the recording dialog when it appears.

* Works with any video codec (e.g. `video/webm;codecs=vp8,pcm`)
* Audio-only PCM is also supported (`audio/webm;codecs=pcm`)
* Convert PCM WebM files to standard WAV using the [vdo.ninja/convert](https://vdo.ninja/convert) tool

***

## Splitting Recordings (`&splitrecording`)

Automatically splits recordings into time-based segments to protect against data loss if the browser crashes.

| Value | Behaviour |
| --- | --- |
| _(no value)_ | 5-minute segments |
| Integer (e.g. `10`) | Segments of that many minutes (minimum 1) |

Disk-only recordings save standalone files such as `recording.webm` and `recording_1.webm`. Open them individually or join them in a video editor.

Recordings also uploaded to Google Drive or Dropbox keep continuation parts such as `recording.webm_1`. Keep every part and reassemble them in order. See the [split recording guide](../advanced-settings/recording-parameters/and-splitrecording.md) for instructions.

On mobile or laptop, VDO.Ninja will also auto-save the current segment at 2% battery.

> **Note:** If `&splitrecording` is used without a value, the split interval is 5 minutes. If `&splitrecording` is not used, Safari recording flows may still auto-enable split recording to reduce memory issues: 5-minute segments on iOS/iPad and 10-minute segments on desktop Safari.

***

## Scene/Window Recording (`&recordwindow`)

`&recordwindow` (alias `&rw`) captures the entire browser tab as a screen share and records it as a mixed output. Default bitrate is 6000 kbps. Useful for recording a composed scene with multiple guests.

***

## Chunked Mode (`&chunked`)

An alternative publishing and recording approach that can write encoded video directly without re-encoding during recording. This can reduce extra recording CPU compared with recording a second encoded copy, but chunked publishing itself is still experimental and should be tested first.

| Sub-parameter | Purpose |
| --- | --- |
| `&chunkprofile` | Device preset: `mobile`, `balanced`, `desktop` |
| `&chunkbuffer` | Playout buffer in ms |
| `&chunkadapt` | Adaptation strategy: `bitrate`, `framerate`, `hybrid` |
| `&chunkfec` | Forward error correction parity rate |

**Limitations:** primarily Chromium browsers, explicit buffering/delay, and no Meshcast-style server redistribution for the chunked path.

See the full [`&chunked` documentation](../newly-added-parameters/and-chunked.md) for details.

***

## Motion-Triggered Recording (`&recordmotion`)

Saves a PNG snapshot to disk whenever motion is detected in a video. Useful as a basic security camera.

* Value sets sensitivity threshold (default 15)
* Maximum 1 snapshot per second
* Best in Chrome/Chromium — not recommended inside OBS

***

## Podcast Studio Multitrack Recording

The VDO.Ninja Podcast Studio (`/podcast/`) has its own advanced recording system separate from the standard `&record` approach:

* **Multitrack recording** — records each participant as a separate audio track (48 kHz)
* **WAV export** — converts each recorded audio track to WAV for editing
* **Audio recovery** — saves a copy of each audio track in your browser while recording, so you can download it after reopening the studio.
* **Cloud upload** — guest backups go to Google Drive during recording; host recordings upload to Dropbox after Stop
* **`&studioiso`** — controls whether isolated disk recording is enabled (on by default)

To show guests a presentation in [Podcast Studio](https://vdo.ninja/podcast/), click **Share screen** and choose the tab, window, or screen in the browser picker. Click **Stop sharing** to end the presentation. Use the host microphone selector for your voice.

After reopening, look under **Timeline & Outputs** for **Saved audio**. Expand the saved take and choose **Prepare download** for each track, then download the WAV or original audio. Copies stay until you choose **Clear saved audio** or clear your browser data. Use the same browser and device; interrupted takes may be incomplete.

This is a distinct recording pipeline from the standard `&record` system — it is designed specifically for podcast workflows where you need separate, high-quality audio tracks per guest.

***

## Screen Recorder App

VDO.Ninja includes a dedicated screen recorder at `/screenrecorder/` with its own recording options:

* **Capture modes:** Screen, window, or browser tab capture
* **Webcam overlay** with customizable position and size
* **Audio sources:** Microphone, system audio, or both
* **Audio processing:** Voice isolation, auto gain, noise suppression, echo cancellation, bass boost
* **Output resolution:** 720p, 1080p, 1440p, 4K
* **Aspect ratios:** 16:9, 9:16, 1:1
* **Quality presets:**
  * Smaller File (0.78x bitrate)
  * Balanced (1x)
  * High Detail (1.45x)
  * Archive/Master (2x)
* **Codec selection:** VP8, VP9, H.264, with WebM or MP4 container
* **Auto-silence skip** — automatically skips silent sections
* **Live transcription** — with downloadable `.txt` transcript
* **IndexedDB crash recovery**

The screen recorder has its own codec selector UI, unlike the main VDO.Ninja recording which requires URL parameters.

***

## Native iOS/Android App Recording <a href="#native-iosandroid-app-recording" id="native-iosandroid-app-recording"></a>

In the [VDO.Ninja Android or iOS app](../steves-helper-apps/native-mobile-app.md#recording), enable **Local Recording** to save video to the device while publishing, or use the live recording controls. Microphone-only mode does not offer this video recorder. Play back a saved sample before relying on it for an event.

Browser recording parameters such as `&recordcodec` do not configure the native recorder. Likewise, **Additional outputs > Output quality** configures RTMP/SRT output, not the local recording format.

***

## Frame/Snapshot Capture

VDO.Ninja can save individual video frames as images:

* **Right-click menu** — save a single frame from any video
* **`&framegrab`** — set a source URL for frame capture mode
* **`&framegrabaudio`** — include audio with frame grab
* **`&recordmotion`** — automatic PNG snapshots on motion detection (see above)

These are not full recordings, but can be useful for thumbnails, security snapshots, or quick captures.

***

## Google Drive / Cloud Recording

The Director control room has a dedicated "Google Drive" button per guest that lets directors have remote guests upload their recordings to Google Drive automatically. This records a local copy to disk while simultaneously streaming it to the cloud.

* **`&recordfolder=NAME`** — customize the Google Drive folder name for uploads
* Uploads use resumable chunked transfer (4 MB chunks)
* Batch recording supported — the director can start Google Drive recording for all guests at once

### Dropbox Integration

In Podcast Studio, connect Dropbox under **Recording settings** to upload the host's finished recordings after Stop. Wait for the uploads to finish before closing the studio.

***

## Converting Recordings

Recordings saved as WebM may need conversion for use in some video editors (e.g. Premiere Pro, DaVinci Resolve).

### WebM to MP4 — often no video transcoding needed

When the recording uses H.264 video (`&recordcodec=h264`), converting between WebM and MP4 containers can be done **without transcoding the video** — it is just a container remux, which is nearly instant. For broad player and editor compatibility, convert Opus audio to AAC.

If the recording uses VP8 or VP9 video, the video itself will need to be transcoded to H.264 for MP4 compatibility.

### Conversion tools

* **[vdo.ninja/convert](https://vdo.ninja/convert)** — browser-based FFmpeg tool for small files (up to ~2 GB). Supports WebM to MP4 and WebM-PCM to WAV.
* **Desktop FFmpeg** — for larger files:

```bash
# H.264 WebM to MP4 — remux video, transcode Opus audio to AAC
ffmpeg -i recording.webm -c:v copy -c:a aac output.mp4

# VP8/VP9 WebM to MP4 — full transcode needed
ffmpeg -i recording.webm -c:v libx264 -c:a aac output.mp4

# PCM WebM to WAV — no transcoding
ffmpeg -i recording.webm -c:a copy output.wav
```

***

## Tips and Recommendations

* **To change the recording codec**, add `&recordcodec=vp8` (or `h264`, `vp9`, `av1`) to the URL before joining. There is no way to change it from the recording dialog.
* **For podcasts/interviews**, use `&pcm` for lossless audio and a high video bitrate (e.g. `&record=6000`).
* **For safety**, add `&splitrecording` to protect against browser crashes.
* **For direct-to-disk recording without another video encode**, consider `&chunked` mode (Chromium-focused, experimental).
* **Mixed browser rooms** can produce different formats. Check each saved file before editing.
* **Safari < 18.4** only supports MP4/H.264/AAC. If your guests are on older Safari or iOS, the recording format cannot be changed.
* **Check your codecs** at [https://vdo.ninja/codecs](https://vdo.ninja/codecs) to see what your browser supports.

***

## Related Documentation

* [Save a room transcript](../source-settings/transcribe.md) alongside your audio or video recording.
* [Recording Parameters Reference](../advanced-settings/recording-parameters/README.md)
* [Options to Record Streams](options-to-record-streams.md) — overview of all recording methods (OBS, headless, Raspberry.Ninja, etc.)
* [`&chunked` mode](../newly-added-parameters/and-chunked.md)
