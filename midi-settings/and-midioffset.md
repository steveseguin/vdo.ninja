---
description: >-
  Allows you to set a series of buttons on a MIDI controller to be mute controls
  for those guests
---

# \&midioffset

General Option! ([`&push`](../source-settings/push.md), [`&room`](../general-settings/room.md), [`&view`](../advanced-settings/view-parameters/view.md), [`&scene`](../advanced-settings/view-parameters/scene.md))

## Options

Example: `&midioffset=23`

<table><thead><tr><th width="233">Value</th><th>Description</th></tr></thead><tbody><tr><td>0 to 127</td><td>Control change number for guest 1. The default is 23.</td></tr></tbody></table>

## Details

On the director link, use `&midi=5&midioffset=N` to toggle mute for the first guest with control change N, the second with N+1 and so on, for up to nine guests. For example, `&midioffset=23` assigns controls 23 through 31. Each received control change toggles mute regardless of its value.

For example:\
[`https://vdo.ninja/?director&midi=5&midioffset=23`](https://vdo.ninja/?director\&midi=5\&midioffset=23)

## Related

{% content-ref url="midi.md" %}
[midi.md](midi.md)
{% endcontent-ref %}
