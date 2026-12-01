---
description: Reference for the &outboundsamplerate URL parameter in VDO.Ninja including behavior examples and related options.
---

# &outboundsamplerate

**Also known as:** `&obsr`

Use this option on the publisher to request a sample rate, in hertz, for its outgoing Web Audio processing. A browser that cannot create an audio context at that rate can fall back to its own default.

| Publisher option | Processing sample rate |
| --- | --- |
| `&outboundsamplerate=48000` | Request 48 kHz |
| `&obsr=44100` | Request 44.1 kHz |
| `&outboundsamplerate=0` or an empty value | Use the browser's default rate |

With the parameter omitted, VDO.Ninja requests 48 kHz on desktop Chromium. On Firefox, Safari and mobile it uses the browser's default. This controls local processing. Codec selection and the microphone's capture rate have their own settings.

#### **Related Parameters**

* [`&samplerate`](../view-parameters/and-samplerate.md) - Sets playback sample rate (viewer-side)
* [`&noaudioprocessing`](../../general-settings/noaudioprocessing.md) - Disables audio processing
* [`&audiocodec`](minptime-1.md) - Selects audio codec