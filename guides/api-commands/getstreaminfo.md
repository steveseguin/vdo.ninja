---
description: Read information about inbound peer connections.
---

# getStreamInfo

The reply contains `streamInfo` keyed by peer UUID, with the stream ID, label, tally and available connection information.

```javascript
iframe.contentWindow.postMessage({ getStreamInfo: true }, new URL(iframe.src).origin);
```
