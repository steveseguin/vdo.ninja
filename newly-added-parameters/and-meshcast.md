---
description: >-
  Triggers the service, causing the outbound audio/video stream to be
  transferred to a hosted server
---

# \&meshcast

Sender-Side Option! ([`&push`](../source-settings/push.md))

## Options

For phone, account, and OBS setup steps, see [Set up Meshcast for a phone camera](../guides/meshcast-setup.md).

Example: `&meshcast=video`

<table><thead><tr><th width="200">Value</th><th>Description</th></tr></thead><tbody><tr><td><code>audio</code></td><td>Only audio via Meshcast</td></tr><tr><td><code>video</code></td><td>Only video via Meshcast</td></tr><tr><td>(no value given)</td><td>Audio and video via Meshcast</td></tr></tbody></table>

## Details

[Meshcast ](https://meshcast.io/)is a free-to-use server-based service for broadcasting low-latency video streams. It can be used with VDO.Ninja in a couple different ways, either as an iFrame or as a peer-2-peer replacement for guest and director streams. It can be used to help lower system requirements of VDO.Ninja for some users or use cases.

### Meshcast 2.0

On [VDO.Ninja alpha](https://vdo.ninja/alpha/), `&meshcast` selects Meshcast 2.0 unless you give it a custom server address. In v30.2, `&meshcast` selects the original service instead. On builds that support `&meshcast1`, use it to select the original service explicitly. Meshcast 2.0 uses WHIP/WHEP to publish and play streams.

For anonymous publishing, use `&meshcast2` without a value. For account publishing on alpha, use `&meshcast2=pk_...` with your private Publish Key.

Keep the Publish Key on the sender’s link; viewers use their normal room or viewing link. If you also send a separate screen-share feed through Meshcast, give it its own Publish Key with `&meshcast2screen=pk_...`, subject to your plan’s stream limits.

On alpha, if your Publish Key is rejected or your account has no available stream slots, VDO.Ninja does not automatically switch to anonymous Meshcast. The v30.2 release could try anonymous mode after certain legacy-token errors. To try anonymous publishing instead, remove the key and use `&meshcast2` without a value.

Adding `&meshcast` to a guest or director link will trigger the service, causing the outbound audio/video stream to be transferred to a hosted server, which then distributes the stream to all the viewers. This adds a bit of latency to the stream and reduces the theoretical privacy, but it implies the guest/director does not need to encode and upload multiple videos, lowering CPU load and bandwidth usage.

Viewers will automatically attempt to use the server-based feed over the peer-to-peer feed. Peer to peer is still used to send data though, and it can be optionally be used for sending audio p2p (lower latency).

Meshcast lowers the sender's upload, not the viewer's download. In a room, each viewer still downloads every video it shows, at up to the Meshcast bitrate. To limit that, add [`&novideo`](../advanced-settings/video-parameters/and-novideo.md), [`&showonly=streamID1,streamID2`](../advanced-settings/video-parameters/novideo.md) or [`&broadcast`](../advanced-settings/view-parameters/broadcast.md) to the viewer's link; video that isn't allowed is never requested from the server. To give a whole room one combined picture, see [Let guests see your finished OBS scene](../guides/let-guests-see-your-obs-scene.md).

Unlike the [`&broadcast`](../advanced-settings/view-parameters/broadcast.md) flag, which uses IFrames, this new server-side mode does not; it's more deeply integrated. Echo cancellation should work as a result.

If publishing using `&meshcast`, I don't bother to show the viewer count, as it won't be accurate currently anyways; instead I just say you're broadcasting. I'll try to improve this in the future.

![](<../.gitbook/assets/image (93) (1) (1) (1).png>)

There is a toggle in the director's room which adds `&meshcast` to the guest's invite link.\
![](<../.gitbook/assets/image (105) (1).png>)

Steve made a YouTube video explaining all the Meshcast stuff:

{% embed url="https://youtu.be/YxduINMXw1M" %}
Understanding Meshcast as a tool for VDO.Ninja
{% endembed %}

As a director you can also select the Meshcast server on the bottom left of the director's control center. This method will show you the current load on a server, so you can avoid servers that are over-capacity.\
\
![](<../.gitbook/assets/image (2) (3) (1) (1).png>)\


You can also specify the Meshcast server based on geographic timezone values using the [`&tz=300`](and-tz.md) parameter, where the value passed is the UTC timezone value in negative minutes. Eastern Europe I suppose would be a negative value, while North America would be a positive value. The [`&tz`](and-tz.md) will also use the closest TURN server to that timezone, if needed; just keep in mind that timezones are east/west accurate; not north/south accurate.

Normally during peak-hours, around 7pm, the Internet in general can get slow, and Meshcast servers can occasionally become slow also as a result. Using a Meshcast server that's located in a different timezone, even if on the other side of the world, can sometimes avoid the bottlenecks in your local region, offering better results.

Lastly, if a Meshcast server fails to respond, please contact steve@seguin.email or Steve on discord ([discord.vdo.ninja](https://discord.com/invite/cKkj5nN8pH)) so it can be fixed.

{% embed url="https://youtu.be/-7QsLChfdsE" %}
Meshcast /w VDO.Ninja to host even Larger Rooms
{% endembed %}

### Server Codes

You can select the Meshcast server (region) via URL Parameter, if you want low-level control there:

{% content-ref url="../advanced-settings/meshcast-parameters/and-meshcastcode.md" %}
[and-meshcastcode.md](../advanced-settings/meshcast-parameters/and-meshcastcode.md)
{% endcontent-ref %}

## Switch a connected guest from the director's room (alpha)

In [VDO.Ninja alpha](https://vdo.ninja/alpha/), the director can turn Meshcast on or off for a guest who is already in the room. Use current alpha pages for the director, the guest, and any viewers you want to switch.

1. Open **Additional Controls** on the guest's control panel.
2. Select **Use Meshcast**, the last button after **Rotate Video**. The button becomes highlighted when the guest is publishing via Meshcast.
3. Select **Use Meshcast** again to return to direct peer-to-peer connections.

The guest does not need to leave the room or change their invite link to switch. This controls their primary camera and microphone feed; separate screen-share connections are not switched. There may be a brief interruption as viewers change over.

<figure><img src="../.gitbook/assets/director-use-meshcast.png" alt="Example director guest panel with Additional Controls expanded and Use Meshcast highlighted below Rotate Video; a small broadcast icon appears near the top of the preview" width="300"><figcaption><p>Use Meshcast is the last button in this group. The small broadcast icon near the top of the preview provides status details on hover.</p></figcaption></figure>

### Read the broadcast icon

Hover over the small broadcast icon beside the guest's signal and battery indicators to read its tooltip:

* **Guest is publishing via Meshcast.** The guest's Meshcast publisher is connected. This also applies to guests who joined with `&meshcast` already enabled.
* **Receiving this guest's stream via a server (WHEP).** The director is receiving a server feed, which may be MediaMTX or another WHEP service. The icon does not always mean Meshcast.

While a switch is in progress, or if it fails, the tooltip shows the current status or error instead.

### Viewers and compatibility

Viewers using [`&nomeshcast`](../advanced-settings/meshcast-parameters/and-nomeshcast.md) or `&nowhep` keep their direct feed. This means the director can see the publishing icon while still receiving the guest directly. Viewer settings such as `&novideo` and `&noaudio` continue to apply.

Older viewer pages are not moved to Meshcast by the button. If a guest joined with `&meshcast` already enabled and an older viewer is using that server feed, the tooltip may ask for that viewer to reload before Meshcast can be switched off.

If **Use Meshcast** is missing, see [the missing-button checks](../common-errors-and-known-issues/meshcast-connection-issues.md#use-meshcast-button-is-missing).

## Related

{% content-ref url="../advanced-settings/meshcast-parameters/" %}
[meshcast-parameters](../advanced-settings/meshcast-parameters/)
{% endcontent-ref %}

{% embed url="https://meshcast.io/" %}
https://meshcast.io/
{% endembed %}
