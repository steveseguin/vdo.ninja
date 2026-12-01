---
description: >-
  At a corporate event? Maybe state censorship is blocking access? Here's some
  options if a VPN isn't possible.
---

# Can't connect unless via VPN

Open the same link on the affected network and on a second network, such as a mobile hotspot. If only the first network fails, check where the connection stops.

* **The page loads, but participants never appear.** Check that the network permits HTTPS and secure WebSockets to the deployment's signaling service. As a comparison, have both participants try the [backup deployment](https://backup.vdo.ninja/).
* **Participants appear, but audio or video never starts.** Use the [speed test](https://vdo.ninja/speedtest) and check your connection statistics. The web page and the peer media use different network paths. A reachable TURN relay can carry media when direct UDP connections fail.
* **Only one browser fails.** Try the same link in a clean browser profile. Check site permissions for the camera and microphone if the publishing preview is missing.

On a managed network, give IT the [enterprise firewall checklist](enterprise-firewall-checklist.md). It distinguishes client access from the ports required on a TURN server.
