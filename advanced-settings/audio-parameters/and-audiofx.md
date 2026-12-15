---
description: Enable the optional FX rack for a director, guest or standalone publisher.
---

# \&audiofx

Add `&audiofx` to enable microphone effects, live meters and WebCLAP plugin controls. The rack is **off by default**. Without this option, the browser skips downloading the rack and its plugin tools.

## Which links need it?

For remote control, **both the director and guest** need `&audiofx`. The director's **Invite a guest** link includes it automatically. Keep viewer and OBS scene links unchanged.

* **Director**\
  `?director=YOURROOM&audiofx`\
  Open **Audio settings > FX rack** on the guest's card.
* **Guest**\
  `?room=YOURROOM&audiofx`\
  Open **Settings > FX rack**.
* **Standalone publisher**\
  `?push=YOURID&audiofx`\
  Open **Settings > Audio > FX rack**.

Directors can also use **Settings > Audio > FX rack** for their own microphone.

The rack runs on the device sending the microphone audio. It requires Web Audio, so leave [`&noaudioprocessing`](../../general-settings/noaudioprocessing.md) off that link. To disable the rack, remove `&audiofx` or use `&audiofx=off` and reload.

See [Microphone effects and WebCLAP plugins](../../guides/microphone-effects.md) for a sound check and plugin setup.
