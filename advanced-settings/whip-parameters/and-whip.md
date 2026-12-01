---
description: Publish directly from OBS (or other) to VDO.Ninja without a virtual camera
---

# \&whipview

Viewer-Side Option! ([`&scene`](../view-parameters/scene.md), [`&room`](../../general-settings/room.md), [`&director`](../../viewers-settings/director.md))

## Aliases

* `&whip`

## Options

Example: `&whipview=bearertoken`

| Value          | Description           |
| -------------- | --------------------- |
| (string value) | bearer token from OBS |

## Details

Open `https://vdo.ninja/?whipview=YOUR_TOKEN` in the receiving browser. In OBS Studio 30 or later, select **Settings > Stream > Service > WHIP**, enter `https://whip.vdo.ninja` as the server, and enter the matching bearer token. Start streaming with the receiver open.

The [WHIP setup page](https://vdo.ninja/whip) can generate the receiver link. See the [OBS WHIP guide](../../guides/from-obs-to-vdo.ninja-using-whip.md) for encoder settings.

{% embed url="https://youtu.be/ynSOE2d4Z9Y" %}
Publishing from OBS directly to VDO.Ninja
{% endembed %}

## Related

{% content-ref url="../../guides/from-obs-to-vdo.ninja-using-whip.md" %}
[Publish from OBS using WHIP](../../guides/from-obs-to-vdo.ninja-using-whip.md)
{% endcontent-ref %}
