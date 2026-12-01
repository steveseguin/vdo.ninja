---
description: Guests are sometimes able to hear themselves
---

# Echo or feedback issues

Dealing with feedback is challenging, as the reasons are numerous, but not always obvious. Below are some common causes:

* Headphones are too loud. This is especially true if you've disabled echo cancellation or enabled the [`&proaudio`](../advanced-settings/audio-parameters/and-proaudio.md)/[`&stereo`](../general-settings/stereo.md) modes.
* Using Safari as it has poor AEC abilities; use Chrome instead. Safari struggles when a room has bad reverb issues, so changing locations might also help, if forced to use Safari.
* [`&proaudio`](../general-settings/stereo.md) or [`&stereo`](../general-settings/stereo.md) mode is being used. This mode will disable echo-cancellation and so you must use headphones in this mode. As noted above, if using this mode, lower your headphone volume or/and use closed-back headphones.
* Screen-sharing the desktop /w audio capture on, especially in the case of a group room, will create nasty feedback for others. You can add [`&sstype=3`](../newly-added-parameters/and-screensharetype.md) to the guest's invite link to try to prevent this issue, but otherwise you may need to use a virtual audio cable to limit what application's audio gets recorded. Details on that here: [https://docs.vdo.ninja/guides/audio](https://docs.vdo.ninja/guides/audio)
* Incorrect OBS configuration is common, especially if the echo is only heard in the RTMP broadcast or recording, and not by those using VDO.Ninja themselves
* Having two browser tabs open (such as one with the YouTube output playing) will cause echo. Echo cancellation only works within the same tab that the audio is played back and captured, and only if the echo is not prolonged.\
  \
  You can use an experimental Chrome feature to solve this issue though. Go to [chrome://flags/#chrome-wide-echo-cancellation](chrome://flags/#chrome-wide-echo-cancellation) and enable Chrome Wide Echo Cancellation, to see if it helps.
* Having two devices connected to VDO.Ninja near each other, or sometimes even in the same house, can create echo. Phones have very sensitive microphones and can pick up the audio of others who might also be on the group call.
* Enabling certain advanced web-audio effects, such as per-video-specific audio output destinations can break echo cancellation.
* Playing an IFrame within VDO.Ninja (website share) may not have that IFrame's audio cancelled out by the echo-cancellation features.
* If only appearing in the OBS recording or stream, check to make sure you are not capturing the desktop's audio in OBS. This can happen if not using "Control audio via OBS" in the OBS Browser source, capturing a screen-share into OBS, or trying to record the director's room audio with OBS.

#### Control Room plus OBS monitoring

If the director hears doubled audio locally but the stream or recording sounds clean, check whether the Control Room tab and OBS are both monitoring the same VDO.Ninja audio to the same headphones. In that case, the director hears two local copies, while the program output may still contain only one clean copy.

<figure><img src="../.gitbook/assets/docs-infographics/double-audio-monitoring-control-room-obs.png" alt="Diagram showing guest microphones feeding both the VDO.Ninja Control Room tab and an OBS scene browser source, causing the director headphones to hear two local copies while stream viewers hear one clean copy"><figcaption><p>Monitor in one place only, and avoid routing OBS program audio back into the same virtual audio cable used as a microphone input.</p></figcaption></figure>

![](<../.gitbook/assets/image (121) (1) (1) (1) (1).png>)

#### Guests using external speakers without headphones

If guests cannot use headphones and are using external speakers (or a PA/monitor system), add [`&noheadphones`](../source-settings/noheadphones.md) to their guest links. This sets defaults for echo cancellation, noise suppression, and automatic gain. It also requests voice isolation and a noise gate when unset. Check the invite for explicit options such as `&aec=0` that override the defaults.

For more aggressive control, add [`&noisegate=4`](../source-settings/noisegate.md) which ducks non-active speakers' microphones so only one person is really "hot" at a time. This is the most effective software-side fix for cascading echo in speaker-based setups. Tune sensitivity with [`&noisegatesettings`](../advanced-settings/audio-parameters/and-noisegatesettings.md).

If using a director, add [`&mixminus`](../other-parameters.md#enable-director-hosted-mix-minus) to the director URL for N-1 audio routing (each guest hears everyone except themselves).

Physical setup also matters: keep speaker volume low, position mics close to mouths, point speakers away from mics, and prefer directional/dynamic microphones over wide-pickup condensers.

#### Troubleshooting

A good way to troubleshoot is to mute one person at a time in a room, seeing if muting any specific single person solves the issue for everyone else.&#x20;

Normally the person who isn't hearing any echo or feedback is the cause.

If you identify that person, triple check that they are using Chrome and not Safari, make sure they are wearing headphones and that the audio is correctly playing into them, and have them close all other browser tabs and applications.

If the issue is only within OBS, this is likely an issue with OBS and not VDO.Ninja. Try disabling all global audio devices, muting audio devices in OBS one at a time, and double checking the advanced audio mixing settings.
