---
description: Pan incoming audio left or right in local playback
---

# \&panning

Viewer-Side Option! ([`&view`](view.md), [`&scene`](scene.md), [`&room`](../../general-settings/room.md))

## Aliases

* `&pan`

## Options

Example: `&panning=120`

| Value | Local playback |
| --- | --- |
| `0` to `89` | Left, with `0` at the far left |
| `90` | Center |
| `91` to `180` | Right, with `180` at the far right |
| `-1` | Pick a pan position for each incoming audio track |

Add the option to the listener's URL. Use headphones or stereo speakers to hear the effect. Set `&panning=90` explicitly for the center position. The iframe API can change the pan during playback.

## Related

{% content-ref url="../../general-settings/stereo.md" %}
[stereo.md](../../general-settings/stereo.md)
{% endcontent-ref %}
