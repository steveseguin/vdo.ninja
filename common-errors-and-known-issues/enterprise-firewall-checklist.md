---
description: What to ask IT for when enterprise firewalls break calls
---

# Enterprise firewall checklist

1. Allow outbound HTTPS and secure WebSocket connections to the web and signaling endpoints for your deployment, normally on TCP 443. If guests cannot even appear in the room, check this path first.
2. If guests appear but media never starts, check WebRTC connectivity. Direct connections negotiate UDP ports with other participants. A firewall rule limited to the signaling host only covers signaling.
3. If policy restricts outbound destinations, provide a reachable TURN relay and permit its configured transports and ports. A TURN server can offer TCP or TLS when UDP is blocked. Its server-side relay port range belongs on the relay host.
4. Test with two devices on the networks the production will use. Open connection statistics to check whether the selected media path is direct or relayed. [Understanding relay connections](relay-candidate-being-selected.md).

For a relay under your control, see the [TURN server setup guide](hosted-your-own-turn-server.md).
