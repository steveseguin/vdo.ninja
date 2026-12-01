---
description: Maximum duration of audio per packet
---

# \&maxptime

Viewer-Side Option! ([`&view`](view.md), [`&scene`](scene.md), [`&room`](../../general-settings/room.md))

## Options

Example: `&maxptime=60`

| Value           | Description           |
| --------------- | --------------------- |
| (integer value) | maximum duration per audio packet in ms |

## Details

{% hint style="danger" %}
If you do not know what this is, you definitely don't want to touch it.
{% endhint %}

60-ms is common. 30-ms is reasonable.

Optimized already, but it's available for experimentation and fun if desired.

## Related

{% content-ref url="and-ptime.md" %}
[and-ptime.md](and-ptime.md)
{% endcontent-ref %}

{% content-ref url="minptime.md" %}
[minptime.md](minptime.md)
{% endcontent-ref %}

