---
description: Tell the browser whether the microphone carries speech or music
---

# \&audiocontenthint

Sender-Side Option! ([`&push`](../../source-settings/push.md))

## Aliases

* `&audiohint`
* `&audiocontenttype`
* `&audiocontent`

## Options

Example: `&audiocontenthint=music`

| Value | Audio content |
| --- | --- |
| `music` or empty | Music |
| `speech` | Spoken voice |

The browser uses this hint when encoding the microphone track. To request an audio bitrate in kbps, use [`&outboundaudiobitrate`](../../source-settings/and-outboundaudiobitrate.md).

## Related

{% content-ref url="../view-parameters/vbr.md" %}
[vbr.md](../view-parameters/vbr.md)
{% endcontent-ref %}

{% content-ref url="../video-parameters/and-contenthint.md" %}
[and-contenthint.md](../video-parameters/and-contenthint.md)
{% endcontent-ref %}
