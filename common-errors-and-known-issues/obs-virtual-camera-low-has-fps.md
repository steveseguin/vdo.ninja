---
description: >-
  Why are the resolution and framerate sometimes not the same as my OBS output
  settings?
---

# OBS Virtual Camera has low FPS

In OBS, set the output resolution and frame rate under **Settings > Video**, then start **Virtual Camera** before selecting it in VDO.Ninja. On Windows a stopped virtual camera can report its previous output format. If the guest preview was already open, reselect the camera.

Firefox users targeting 60 fps should also try [`&maxframerate=60`](../source-settings/and-maxframerate.md) on the publishing link. VDO.Ninja normally caps OBS Virtual Camera capture at 30 fps in Firefox unless you set a frame rate. Check the actual frame rate in connection statistics.

<figure><img src="../.gitbook/assets/image (85).png" alt="OBS Video settings showing 1920 by 1080 resolution and Common FPS Values set to 60" width="547"><figcaption><p>Set the frame rate in Settings → Video. If these controls are greyed out, stop Virtual Camera and any active streaming or recording before editing them.</p></figcaption></figure>

You may also have low frame rates if you are using the OBS virtual camera straight from OBS rather than by adding a filter to the video source. Filters may reduce the frame rate by 30% or so in my testing. Instead, considering opening two instances of OBS instead, if that is needed.

Of course, frame rates with VDO.Ninja can also be low if you don't have the video bitrate set high enough; for gaming, you might want to consider adding [`&videobitrate=20000`](../advanced-settings/video-bitrate-parameters/bitrate.md) to the view link. You can also try different video codecs, such as [`&codec=h264`](../advanced-settings/view-parameters/codec.md). If you are on a WiFi or weak Internet connection, that also can limit the frame rate of a stream due to heavy packet loss.&#x20;
