---
description: Enable the optional FX rack for a director, guest or standalone publisher.
---

# \&audiofx

Add `&audiofx` to enable the **FX rack** for individual microphones or a guest's microphone mix. Without this option, the browser skips the FX downloads.

[Open Alpha with audio effects](https://vdo.ninja/alpha/?audiofx) and select **Create a Room**. Send the **Invite a guest** link. Once the guest's microphone is active, open **Audio settings > FX rack** on their card.

<figure><img src="../../.gitbook/assets/audiofx/director.png" alt="FX rack directly below Audio settings on the guest's card" width="310"><figcaption></figcaption></figure>

## Which links need it?

For remote control, **both the director and guest** need `&audiofx`. New guest invites include it automatically. Keep viewer and OBS scene links unchanged.

* **Director**\
  `?director=YOURROOM&audiofx`\
  Choose a guest or **My microphone** in the rack.
* **Guest**\
  `?room=YOURROOM&audiofx`\
  Open **Settings > FX rack**.
* **Standalone publisher**\
  `?push=YOURID&audiofx`\
  Open **Settings > Audio > FX rack**.

Directors can also use **Settings > Audio > FX rack** for their own microphone.

<figure><img src="../../.gitbook/assets/audiofx/guest-eq.png" alt="Jamie's microphone mix selected in the director's rack with Equalizer band 2 set to 440 Hz and minus 9 dB" width="580"><figcaption><p>Check the name at the top before adjusting the EQ. Here, only Jamie's microphone mix changes.</p></figcaption></figure>

## Options

| Value | What happens |
| --- | --- |
| `&audiofx` | Enables the rack. Choose which effects to turn on. |
| `&audiofx=off` | Disables the rack. You can also remove the parameter and reload. |

The device sending the microphone audio runs the effects and imports any plugins. It needs Web Audio, so leave [`&noaudioprocessing`](../../general-settings/noaudioprocessing.md) off that link.

See [Microphone effects and WebCLAP plugins](../../guides/microphone-effects.md) to adjust EQ, compression and the noise gate or import a plugin.
