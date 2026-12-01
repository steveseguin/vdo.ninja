---
description: Request additional encryption on encoded audio and video frames.
---

# \&e2ee

General Option! ([`&push`](../../source-settings/push.md), [`&room`](../../general-settings/room.md), [`&view`](../view-parameters/view.md), [`&director`](../../viewers-settings/director.md))

## Details

Add `&e2ee` to both the publisher and the viewer to request an additional layer of encryption on encoded audio and video frames. Set the same private [`&password`](and-password.md) on both links. The built-in default key is public.

Ordinary peer-to-peer WebRTC already encrypts transport between the connected browsers. The additional transform requires browser support at both ends. If the transform fails, VDO.Ninja can continue passing frames with only the usual transport encryption. Use a solution that enforces encryption if your application must stop on that failure.

Meshcast does not support this transform. A WHIP/WHEP workflow requires compatible endpoints.

## Related

{% content-ref url="and-password.md" %}
[and-password.md](and-password.md)
{% endcontent-ref %}
