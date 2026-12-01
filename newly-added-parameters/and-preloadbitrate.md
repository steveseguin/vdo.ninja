---
description: Set the initial video bitrate for a publishing guest when a connection starts hidden.
---

# \&preloadbitrate

Sender-side option. Add it to the [publishing guest's link](../source-settings/push.md).

## Options

Example: `&preloadbitrate=500`

| Value           | Description                                    |
| --------------- | ---------------------------------------------- |
| (integer value) | specified video bitrate in kbps                |
| `0`             | disables the initial video preload             |
| `-1`            | allows for unlocked bitrates during preloading |

## Details

When a new connection initially requests zero video bitrate, the publisher uses this rate during the [ramp-up period](and-rampuptime.md). The default is 1500 kbps for the first six seconds. For example, `&preloadbitrate=500` on the guest link lowers that initial target to 500 kbps.

To set the ongoing video bitrate for hidden guests in one manual scene, use [`&hiddenscenebitrate`](and-hiddenscenebitrate.md) on the scene link.

## Related

{% content-ref url="../advanced-settings/view-parameters/scene.md" %}
[scene.md](../advanced-settings/view-parameters/scene.md)
{% endcontent-ref %}

{% content-ref url="and-hiddenscenebitrate.md" %}
[and-hiddenscenebitrate.md](and-hiddenscenebitrate.md)
{% endcontent-ref %}
