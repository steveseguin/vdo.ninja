---
description: Minimum duration of audio per packet
---

# \&minptime

Viewer-Side Option! ([`&view`](view.md), [`&scene`](scene.md), [`&room`](../../general-settings/room.md))

## Options

Example: `&minptime=20`

| Value           | Description               |
| --------------- | ------------------------- |
| (integer value) | minimum duration per audio packet in ms |

## Details

{% hint style="danger" %}
If you do not know what this is, you definitely don't want to touch it.
{% endhint %}

Minimum duration of audio per packet in ms. 10-ms is lowest that you can set in Chromium I think.

Optimized already, but it's available for experimentation and fun if desired.

## Related

{% content-ref url="and-ptime.md" %}
[and-ptime.md](and-ptime.md)
{% endcontent-ref %}

{% content-ref url="and-maxptime.md" %}
[and-maxptime.md](and-maxptime.md)
{% endcontent-ref %}
