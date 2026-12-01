---
description: Remote MIDI control
---

# \&midiremote

General Option! ([`&push`](../source-settings/push.md), [`&room`](../general-settings/room.md), [`&view`](../advanced-settings/view-parameters/view.md), [`&scene`](../advanced-settings/view-parameters/scene.md))

## Aliases

* `&remotemidi`

## Options

Example: `&midiremote=4`

<table><thead><tr><th width="275">Value</th><th>Description</th></tr></thead><tbody><tr><td>(<code>1</code> to <code>4</code>)</td><td>reference <a href="../midi-settings/midi.md"><code>&#x26;midi</code></a>'s values</td></tr></tbody></table>

## Details

Add `&midiremote` to the link whose controls you want to operate and `&midiout` to the controller link. Enabling `&midiremote` on a director page allows MIDI from connected publishers to operate director controls. Use it in a room with trusted publishers.

```
https://vdo.ninja/?midiremote=4&director=ROOMNAMEHERE
https://vdo.ninja/?room=ROOMNAMEHERE&midiout=1&vd=0&ad=0&push&autostart&label=MIDI_CONTROLLER
```

For note modes 1 through 3, send Note On messages on MIDI channel 13 and add the matching `&midi` mode on the receiving link, such as `&midiremote=3&midi=3`. Mode 4 accepts control change messages on MIDI channel 1.

See [`&midi`](../midi-settings/midi.md) for a link to the page with more information on available hotkeys.

{% embed url="https://www.youtube.com/watch?v=rnZ8HM9FL4I" %}
How to remote control with MIDI
{% endembed %}

## Related

{% content-ref url="../midi-settings/midi.md" %}
[midi.md](../midi-settings/midi.md)
{% endcontent-ref %}
