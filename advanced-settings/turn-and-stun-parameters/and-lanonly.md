---
description: Reference for the &lanonly URL parameter in VDO.Ninja including behavior examples and related options.
---

# &lanonly

Add `&lanonly` to use private network addresses for WebRTC media. Use it on both ends when testing a local camera feed.

```text
https://vdo.ninja/?push=CAMERA&lanonly
https://vdo.ninja/?view=CAMERA&lanonly
```

The ICE filter accepts host candidates with a private IPv4 address (10.x, 172.16 through 172.31, or 192.168.x) or a browser-generated `.local` name. A routed private network or VPN can also make those addresses reachable. Use network access controls when connections must stay within a particular LAN.

The hosted app and its signaling service still need Internet access. For fully offline use, host both the app and signaling locally. If a connection needs a TURN relay, remove `&lanonly` to allow it.

#### **Related Parameters**

* [`&relay`](../../general-settings/and-relay.md) - Forces TURN relay (opposite behavior)
* [`&privacy`](../turn-and-stun-parameters/README.md) - Enhanced privacy mode
* [`&icefilter`](../../general-settings/and-icefilter.md) - Custom ICE candidate filtering
* [`&tcp`](../../general-settings/and-tcp.md) - Forces TCP connections