---
description: Send MIDI message bytes to connected peers with MIDI enabled.
---

# sendRawMIDI

Supply a `data` array containing MIDI bytes. The example sends a Note Off on channel 1 to one stream. Omit `streamID` to send to all MIDI-enabled peers.

```javascript
iframe.contentWindow.postMessage({ sendRawMIDI: { data: [128, 60, 0] }, streamID: "GuestCamera" }, new URL(iframe.src).origin);
```
