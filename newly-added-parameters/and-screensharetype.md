---
description: Choose how a guest shares a screen alongside or in place of their camera
---

# \&screensharetype

Sender-Side Option! ([`&push`](../source-settings/push.md))

## Aliases

* `&sstype`

## Options

For example, add `&screensharetype=1` to the guest's link to replace their camera when sharing.

| Value | What viewers receive |
| --- | --- |
| `1` | The screen replaces the camera on the same feed. This is the default when sharing from a standalone camera link. |
| `2` | The screen uses a separate publishing connection with its own stream ID. |
| `3` | The screen is a second feed on the existing connection. This is the default when a camera guest shares a screen in a room. The guest's own screen preview is hidden. |

## Details

When a screen replaces the camera, stopping the share returns to the camera. If you chose a different camera or **Disable Video** in Settings, that choice stays in effect. If you started with only a screen, stopping leaves video off. To end shared tab audio, stop the share. A separate microphone keeps its mute setting.

When a room guest shares a second feed (`3`), they can change or disable their camera while the screen stays live. Stop the screen using the active screen-share button.

To bring only that second feed into OBS, copy the screen's solo link from the director's room. In a custom viewer link, use `&view=STREAMID:s` for the screen alone or `&view=STREAMID,STREAMID:s` for both feeds. Replace `STREAMID` with the guest's stream ID. On a room link, add `&solo` to go straight to the feed. See the [view-only screen-sharing guide](../guides/view-only-screen-sharing.md).

{% hint style="info" %}
If using `&screensharetype=3` the parameter [`&screenshareid`](../source-settings/screenshareid.md) doesn't do anything.
{% endhint %}

{% hint style="warning" %}
The type-3 screen share is still not fully cooked for use in scenes, etc, and it won't yet \
work with [`&meshcast`](and-meshcast.md), [`&novideo`](../advanced-settings/video-parameters/and-novideo.md) or [`&noaudio`](../advanced-settings/view-parameters/noaudio.md).
{% endhint %}

## Related

{% content-ref url="../source-settings/screenshareid.md" %}
[screenshareid.md](../source-settings/screenshareid.md)
{% endcontent-ref %}

{% content-ref url="../advanced-settings/screen-share-parameters/and-smallshare.md" %}
[and-smallshare.md](../advanced-settings/screen-share-parameters/and-smallshare.md)
{% endcontent-ref %}

{% content-ref url="../source-settings/screenshare.md" %}
[screenshare.md](../source-settings/screenshare.md)
{% endcontent-ref %}
