---
description: Publish from VDO.Ninja to a WHIP server
---

# \&whipout

Sender-Side Option! ([`&push`](../../source-settings/push.md), [`&room`](../../general-settings/room.md))

## Aliases

* `&whippush`
* `&pushwhip`

## Options

Example: `https://vdo.ninja/?push=CAMERA&whipout=https%3A%2F%2Fmedia.example.org%2Fwhip`

| Value          | Description           |
| -------------- | --------------------- |
| WHIP endpoint URL | Server that receives the VDO.Ninja output |
| Empty | Enter the endpoint in the publishing form |

### Optional tuning

| Parameter | Description |
| --- | --- |
| `&whipoutkeyframe=<ms>` | Request a keyframe at this interval in milliseconds (for example, `3000` for three seconds). |
| `&whipoutcodec` / `&wovc` | Set the video codec (e.g., `h264`, `vp9`, `av1`). |
| `&whipoutaudiocodec` / `&woac` | Set the audio codec. |

## Details

Enter the WHIP endpoint supplied by the receiving service. If it requires a bearer token, enter it in the publishing form or supply `&whipouttoken` on the publisher link. Keep publisher links containing tokens private.

If the server returns a WHEP playback URL in its exposed `WHEP` response header, VDO.Ninja can advertise that URL to viewers. For servers with a supported URL pattern, [`&autowhep`](and-autowhep.md) can derive the playback URL.

To send an OBS output into VDO.Ninja, use the [WHIP viewer link](and-whip.md).

## Related

{% content-ref url="../../steves-helper-apps/whip-and-whep-tooling.md" %}
[whip-and-whep-tooling.md](../../steves-helper-apps/whip-and-whep-tooling.md)
{% endcontent-ref %}

{% content-ref url="and-whip.md" %}
[and-whip.md](and-whip.md)
{% endcontent-ref %}

{% content-ref url="and-autowhep.md" %}
[and-autowhep.md](and-autowhep.md)
{% endcontent-ref %}
