---
description: Option to change codec of the &meshcast parameter while screen-sharing
---

# \&mcscreensharecodec

Meshcast Option / Sender-Side Option! ([`&meshcast`](../newly-added-parameters/and-meshcast.md), [`&push`](../source-settings/push.md))

## Aliases

* `&mcsscodec`

## Options

Example: `&mcscreensharecodec=h264`

| Value | Requested codec |
| --- | --- |
| `h264` | H.264 |
| `vp8` | VP8 |
| `vp9` | VP9 |

## Details

Adding `&mcscreensharecodec` to the publisher's side together with [`&meshcast`](../newly-added-parameters/and-meshcast.md) gives the option to change the publishing codec while screen-sharing via meshcast.

Example usage: `https://vdo.ninja/?meshcast&mcscreensharecodec=vp8`

Choose a codec the sender can encode and the viewers can decode. If a viewer cannot play the chosen codec, try VP8 or H.264.

## Related

{% content-ref url="../newly-added-parameters/and-meshcast.md" %}
[and-meshcast.md](../newly-added-parameters/and-meshcast.md)
{% endcontent-ref %}

{% content-ref url="and-mcscreensharebitrate.md" %}
[and-mcscreensharebitrate.md](and-mcscreensharebitrate.md)
{% endcontent-ref %}

{% content-ref url="and-meshcastcodec.md" %}
[and-meshcastcodec.md](and-meshcastcodec.md)
{% endcontent-ref %}

{% content-ref url="../advanced-settings/view-parameters/codec.md" %}
[codec.md](../advanced-settings/view-parameters/codec.md)
{% endcontent-ref %}

{% content-ref url="../newly-added-parameters/and-h264profile.md" %}
[and-h264profile.md](../newly-added-parameters/and-h264profile.md)
{% endcontent-ref %}
