---
description: Applies a generic audio compressor to the local microphone
---

# \&compressor

Sender-Side Option! ([`&push`](push.md))

## Aliases

* `&comp`

## Details

By adding `&compressor` to a source link, it applies a generic audio compressor to the local microphone.

An audio compressor can help reduce spikes in audio loudness.

{% hint style="info" %}
The compressor is **off by default**.
{% endhint %}

{% hint style="warning" %}
This will enable the audio processing pipeline.
{% endhint %}

There is a toggle in the director's room which adds `&comp` to the guest's invite link.\
![](<../.gitbook/assets/image (108).png>)

## Adjust the compressor

Open the guest's **Audio settings** in the director's room. Choose **On** to compress their microphone mix or **Limiter** to catch peaks. Open the gear beside the mode to adjust threshold, ratio, attack, release, knee, and makeup gain. The threshold and ratio points can also be dragged on the response curve.

Listen to the guest as you adjust. These settings affect their mixed microphone audio for all viewers. To change only how loud they sound to you, use your playback volume instead.

![](<../.gitbook/assets/image (2) (4) (2).png>)

## Related

For individual microphone controls and a choice of plugins, see [Microphone effects and WebCLAP plugins](../guides/microphone-effects.md).

{% content-ref url="and-limiter.md" %}
[and-limiter.md](and-limiter.md)
{% endcontent-ref %}

{% content-ref url="../advanced-settings/audio-parameters/and-audiofx.md" %}
[../advanced-settings/audio-parameters/and-audiofx.md](../advanced-settings/audio-parameters/and-audiofx.md)
{% endcontent-ref %}
