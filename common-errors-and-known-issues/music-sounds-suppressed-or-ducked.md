---
description: Music or jingles sound thin, ducked, or distorted
---

# Music sounds suppressed or ducked

For a clean music feed, disable voice processing on the publishing device. Add `&aec=0&agc=0&denoise=0` to its link, or use the [pro audio preset](../advanced-settings/audio-parameters/and-proaudio.md). Use headphones if a live microphone shares the room with speakers.

For stereo capture and playback, use `&stereo=1` on both the publishing and viewing links. Check that the input device supplies two channels. For a screen share, see [screen-share stereo](../newly-added-parameters/and-screensharestereo.md).

If the sound distorts under load, check the OS and audio interface for additional processing. The separate [`&noaudioprocessing` option](../general-settings/noaudioprocessing.md) bypasses VDO.Ninja's Web Audio processing, including gain and level meters. The browser's echo cancellation, automatic gain, and noise suppression use the capture settings above.
