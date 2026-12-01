---
description: Solo Talk doesn’t engage or behave as expected
---

# Solo Talk not working

Solo Talk is a director control that opens a private audio path to a guest.

If Solo Talk works but private speech reaches OBS or Meshcast, check the capture and monitoring routes in [Room audio, OBS, Meshcast, and private talk](../guides/room-audio-obs-meshcast-and-private-talk.md#7-keep-private-conversations-off-air). Capturing the director's listening output or a separate host microphone can bypass the intended isolation.

- Open the guest's main camera card in the director room. Directors and co-directors use their own microphone for Solo Talk. The separate screen-share tile does not carry the guest's microphone.
- Toggle vs 2‑way: Click Solo Talk for one‑way; hold Ctrl/Cmd for two‑way (Private 2‑Way).
- Mic source: Ensure the director’s mic is enabled in VDO.Ninja. If your mic only exists in OBS, guests won’t hear Solo Talk.
- Mixer app: Some director controls are not available in the Mixer UI.
- Firefox: Solo Talk support is experimental in Firefox.
- Not fully compatible with Meshcast or with embedded IFRAME sources

Related

- [`&director`](../viewers-settings/director.md)
- [`&codirector`](../director-settings/codirector.md)
