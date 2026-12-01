---
description: Enable encoded-frame processing in browsers that support WebRTC insertable streams.
---

# &insertablestreams

**Also known as:** `&is`

Add `&insertablestreams` or `&is` to enable encoded-frame processing in a browser that supports it. By itself, this option passes the encoded frames through unchanged.

For VDO.Ninja's extra media encryption, use [`&e2ee`](../setup-parameters/and-e2ee.md) on both the sender and viewer with a shared private password. An arbitrary value such as `&insertablestreams=myprocessor` does not load a custom script.

#### **Related Parameters**

* [`&e2ee`](../setup-parameters/and-e2ee.md) - End-to-end encryption
* [`&password`](../setup-parameters/and-password.md) - Encryption password
* [`&secure`](../../source-settings/secure.md) - Security mode
* [`&privacy`](../turn-and-stun-parameters/and-privacy.md) - Privacy enhancements