---
description: >-
  When a relay candidate is selected, the connection is being forwarded
  (securely) via a hosted TURN relay server, rather than directly via peer to
  peer. This can add latency and limit the video quality
---

# Relay candidate being selected

There's many reasons why one client might not be able to make a direct connection with another client, resulting in their connections being relayed thru a TURN server, or perhaps failing entirely. Being in relay mode can sometimes hurt quality, add latency, and use up limited Internet bandwidth.

<figure><img src="../.gitbook/assets/docs-infographics/direct-vs-relay-paths.png" alt="Diagram comparing direct peer-to-peer media with a TURN relay fallback path that forwards media through a relay server"><figcaption><p>Direct peer-to-peer is the preferred path. TURN relay is a fallback when NAT, firewall, privacy, or network rules block the direct route.</p></figcaption></figure>

Some common reasons, with some solutions, are listed below.

### Cellular connections

If on cellular, some cellular providers will configure the system to not support peer to peer networking or UDP-traffic. Some others will also throttle UDP-traffic, which is what VDO.Ninja uses, and they may stop the UDP-traffic entirely after a few seconds or moments.

* Use a VPN service, such as Speedify, and consider enabling TCP encapsulation mode if UDP throttling is an issue. If you host a VPN service yourself, perhaps near your studio host computer, you can minimize performance and latency concerns
* Change networks

### Browser issues, settings, or extension

A common cause is a browser setting or extension that is causing the issue.

* Try a different browser, such as Firefox, Chrome, or Edge
* Update your browser
* Try incognito mode
* Test a clean browser profile to see whether an extension or WebRTC policy affects the connection
* Ensure WebRTC is not disabled in your browser
* De-Googled browsers or highly secured/privacy focused browsers can cause issues
* You are using Safari and rejected microphone permissions

### Other common causes with potential solution

These issues can be hard to judge, especially if they are issues on the remote guest's side

* Corporate firewalls blocking WebRTC or UDP traffic
  * Ask your IT department for a solution, perhaps be given an isolated network space.
  * Use a VPN, preferably something hosted close by to reduce performance issues
  * Host your own TURN / STUN server, close to or within the corporate network, and specify it to be used within VDO.Ninja.
* A firewall policy may restrict outgoing UDP. Ask the network administrator which TURN transports are available.
* Symmetrical firewalls, such as with some fiber internet services, may cause issues.
  * Contact your ISP if this is the case.
* You are using Safari and you have rejected the microphone permissions
  * Safari, such as on iPhone, will require microphone permissions to allow private IP address sharing. If local candidates are unavailable, ICE may select a relay.
  * To avoid this, provide VDO.Ninja permissions to the microphone always, via the Safari settings.
* Strict security software installed
  * Try from a different computer on the same network to see if its a local software issue
* If using WHIP / WHEP, some third party applications may not support NAT traversal, lacking STUN server support, as it can be a lot of adding coding work. In these cases, VDO.Ninja might use a TURN server to assist things along, but it's far from ideal.
  * Host your own TURN server locally, and specify it in VDO.Ninja.
  * Reach out to the developers / support staff and ask for help
* STUN servers are being block. The STUN servers are hosted by Google, so if they are blocked, TURN might be the fallback.&#x20;
  * You can specify your own STUN servers if needed via URL parameters
* Endless other reasons...

### Doubled up NAT firewalls

In the following example diagram. we see a Main Router, a travel router, smartphone, production laptop, and a gaming desktop.&#x20;

<figure><img src="../.gitbook/assets/image (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1) (1).png" alt="" width="333"><figcaption><p>An example diagram, for reference</p></figcaption></figure>

The smartphone and the production laptop will be able to make a direct peer to peer connection, obtaining HOST candidates, since they are connected to the same router.

The gaming desktop however will struggle to make a peer to peer connection with the laptop on the other router, since they are on different networks. As a result, the connection might end up going thru the relay server, on the Internet, which is a disappointing result given the opportunity for a much better connection.

To fix such a scenario, some options:

* **RECOMMENDED SOLUTION:** Connect all devices to the main router instead.
  * Or alternatively, remove the main router, and connect all devices to the travel router instead, if feasible.
* **RECOMMENDED SOLUTION:** Replace the travel router with an ethernet switch, and if needed, add a wireless access point for the smartphone to connect to.
Putting the studio devices on the same LAN makes a local direct connection possible. Wi-Fi client isolation, a guest network, or remote participants' network policies can still require a relay.

### Ports used by VDO.Ninja

The web page and secure WebSocket signaling usually use outbound TCP 443. STUN and TURN use the ports configured by their operator. Direct media uses ports negotiated between the peers. For managed networks, see the [enterprise firewall checklist](enterprise-firewall-checklist.md).

### Final comments and advice

Identifying which client is the problem can go a long way to troubleshooting.

Don't be afraid to try from different networks, computers, browsers, or other remote clients.

Advanced users can always just deploy their own TURN server locally or nearby, and specify it via VDO.Ninja. Hosting it yourself can reduce latency, improve performance, and give you control over the relay. To keep your public IP hidden from the other peers, enable [relay-only privacy mode](../advanced-settings/turn-and-stun-parameters/and-privacy.md) on your own link. Using relay mode doesn't need to be a bad thing!

Join the Discord if still stuck and need help: [https://discord.vdo.ninja ](https://discord.vdo.ninja)

### Visualizing connection types

Directors can use the Mesh Network Debug tool to see which guests are using TURN relay connections and identify problematic P2P links.

{% content-ref url="../guides/mesh-network-debug.md" %}
[mesh-network-debug.md](../guides/mesh-network-debug.md)
{% endcontent-ref %}
