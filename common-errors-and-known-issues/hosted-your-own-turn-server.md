---
description: Troubleshooting guide for Hosted your own TURN server? in VDO.Ninja and OBS with likely causes and practical fixes.
---

# Hosted your own TURN server?

A TURN server forwards encrypted WebRTC traffic when participants cannot connect directly. To operate your own relay, follow the [VDO.Ninja TURN server installation guide](https://github.com/steveseguin/vdo.ninja/blob/master/turnserver.md), then configure your clients with the relay URL and credentials. [Custom TURN settings](../general-settings/turn.md).

Adding a TURN server leaves direct connections available. To keep a participant's public IP address hidden from the other peers, use [`&privacy`](../advanced-settings/turn-and-stun-parameters/and-privacy.md) on that participant's link. The relay still sees their IP address.

Size the relay for the media traffic it will carry and check your host's outbound bandwidth charges. Use the [enterprise firewall checklist](enterprise-firewall-checklist.md) to test the relay from the networks your guests use.
