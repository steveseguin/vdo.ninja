---
description: Quality setting for the &webp option
---

# \&webpquality

Publisher option. Add it to the link sending the [WebP image stream](webp.md).

## Aliases

* `&webpq`
* `&wq`

## Options

Example: `&webpquality=1`

| Value | Maximum resolution | Target frame rate |
| --- | --- | --- |
| Omitted | 480 x 270 | Up to 24 fps |
| `1` | 1280 x 720 | Up to 30 fps |
| `2` | 960 x 540 | Up to 30 fps |
| `3` | 853 x 480 | Up to 30 fps |
| `4`, `0`, or empty | 640 x 360 | Up to 30 fps |
| `5` | 480 x 270 | Up to 30 fps |
| `6` | 480 x 270 | 15 fps |
| `7` | 480 x 270 | 5 fps |
| `8` | 480 x 270 | 3 fps |
| `9` | 640 x 360 | 1 fps |

The image size is limited by the source resolution. Compression quality stays at 66% for these presets.

## Related

{% content-ref url="webp.md" %}
[webp.md](webp.md)
{% endcontent-ref %}
