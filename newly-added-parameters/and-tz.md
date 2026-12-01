---
description: Sets the timezone offset used to rank regional servers
---

# \&tz

General Option! ([`&push`](../source-settings/push.md), [`&room`](../general-settings/room.md), [`&view`](../advanced-settings/view-parameters/view.md), [`&scene`](../advanced-settings/view-parameters/scene.md))

## Options

Example: `&tz=-480`

<table><thead><tr><th width="283">Value</th><th>Description</th></tr></thead><tbody><tr><td>(value in minutes)</td><td>UTC minus local time, in minutes</td></tr></tbody></table>

## Details

VDO.Ninja uses this offset when it ranks a TURN server list locally or chooses a region for the original Meshcast service (`&meshcast1`). Meshcast 2.0 uses the browser's timezone for automatic routing. For example, `&tz=-480` represents UTC+8 and `&tz=480` represents UTC-8. To choose a specific TURN server, use [`&turn`](../general-settings/turn.md).

## Related

{% content-ref url="../general-settings/turn.md" %}
[turn.md](../general-settings/turn.md)
{% endcontent-ref %}

{% content-ref url="../common-errors-and-known-issues/works-on-wifi-but-not-on-4g.md" %}
[works-on-wifi-but-not-on-4g.md](../common-errors-and-known-issues/works-on-wifi-but-not-on-4g.md)
{% endcontent-ref %}

{% content-ref url="../general-settings/and-tcp.md" %}
[and-tcp.md](../general-settings/and-tcp.md)
{% endcontent-ref %}

{% content-ref url="../general-settings/and-relay.md" %}
[and-relay.md](../general-settings/and-relay.md)
{% endcontent-ref %}
