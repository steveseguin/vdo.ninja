---
description: Allow only STUN (no TURN/relay) ICE candidates
---

# \&stunonly

General Option! ([`&push`](../../source-settings/push.md), [`&room`](../../general-settings/room.md), [`&view`](../view-parameters/view.md), [`&scene`](../view-parameters/scene.md))

## Options

Example: `&stunonly`

| Value        | Description                       |
| ------------ | --------------------------------- |
| (no value)   | Enable STUN-only (disable TURN)   |

## Details

- Keeps public server-reflexive ICE candidates discovered through STUN. Local host and TURN relay candidates are filtered out.
- Useful for testing direct P2P connectivity; can reduce latency when direct paths work.
- Risk: connections behind strict NAT/firewalls may fail without TURN fallback.
- Use [`&lanonly`](and-lanonly.md) on its own for local-only tests. Combining the two options filters out both kinds of candidates.

## Related

{% content-ref url="../../general-settings/and-relay.md" %}
[and-relay.md](../../general-settings/and-relay.md)
{% endcontent-ref %}

{% content-ref url="../../general-settings/and-icefilter.md" %}
[and-icefilter.md](../../general-settings/and-icefilter.md)
{% endcontent-ref %}

