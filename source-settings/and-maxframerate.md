---
description: Sets an upper limit on the camera capture frame rate
---

# \&maxframerate

Sender-Side Option! ([`&push`](push.md))

## Aliases

* `&mfr`
* `&mfps`

## Options

Example: `&maxframerate=60`

| Value                    | Description                    |
| ------------------------ | ------------------------------ |
| (positive integer value) | Frame rate (frames per second) |

## Details

Use `&maxframerate=60` to request up to 60 frames per second. The browser can choose a lower frame rate supported by the camera.

## Related

{% content-ref url="../advanced-settings/video-parameters/and-fps.md" %}
[and-fps.md](../advanced-settings/video-parameters/and-fps.md)
{% endcontent-ref %}
