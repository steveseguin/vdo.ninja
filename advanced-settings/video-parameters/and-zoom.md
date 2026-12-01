---
description: Set the optical/driver-based zoom on your camera to some preset on start
---

# \&zoom

Sender-Side Option! ([`&push`](../../source-settings/push.md))

## Options

Example: `&zoom=200` on a camera that supports that value.

| Value | Result |
| --- | --- |
| Camera-supported number | Request that zoom setting and PTZ permission |
| Empty | Leave the zoom setting alone. Use `&ptz` to request permission without setting a zoom level. |

## Details

A Logitech Brio has a range of 100 to 500 for its digital zoom, with steps of 1.\
\
It's not possible as a result to get perfectly smooth zooming this way, as its a digital zoom in the Logitech Brio that will step up the zoom immediately, so you may find using \&digitalzoom instead more useful. To increase the quality, use \&digitalzoom in conjunction with \&quality=4k, but the digital zoom offered by VDO.Ninja is smoothed out.\
\
That said, if your device does have an optical zoom, using \&zoom instead makes sense, and may actually provide smooth zooming giving the analog nature of optical zoom.\
\
Just like with using \&ptz, using \&zoom may ask you on joining if you wish to give VDO.Ninja permissions to control your pan, tilt, and zoom. For a Logitech Brio, this permission is needed, but it's not needed for all devices; some smartphones fro example.\
\
Regardless, \&zoom=200 for example can be use to pre-set the zoom to 2X, however the number representing how to much zoom in depends on your browser, device, and camera.\
\
You can visit [https://vdo.ninja/supports](https://vdo.ninja/supports) to see if your camera supports \&zoom, and if so, what range it offers.

<figure><img src="../../.gitbook/assets/image (1) (1) (1).png" alt=""><figcaption><p>Example URL &#x26;zoom=400 resulting in 4x zoom with a Brio 4K camera</p></figcaption></figure>

<figure><img src="../../.gitbook/assets/image (1) (1).png" alt=""><figcaption><p>As per seen in <a href="https://vdo.ninja/supports">https://vdo.ninja/supports</a></p></figcaption></figure>
