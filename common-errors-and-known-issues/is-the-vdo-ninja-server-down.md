---
description: Troubleshooting guide for Is the VDO.Ninja server down? in VDO.Ninja and OBS with likely causes and practical fixes.
---

# Is the VDO.Ninja server down?

If the page loads and guests cannot join, the signaling connection may be unavailable. Keep an active call open. An established peer-to-peer stream can continue while signaling is down, and the browser normally retries the signaling connection automatically.

If the connection does not recover, try the same link on a second network. For an alternate session, open the [backup deployment](https://backup.vdo.ninja/) and have the other participants use that deployment too. If guests appear in the room but media never starts, check the [media and relay connection](relay-candidate-being-selected.md).
