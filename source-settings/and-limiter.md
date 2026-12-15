---
description: Applies a generic audio limiter to the local microphone
---

# \&limiter

Sender-Side Option! ([`&push`](push.md))

## Details

`&limiter` applies a generic audio limiter to the local microphone.

A limiter is like an aggressive compressor.

The limiter is **off by default**.

{% hint style="warning" %}
Enables the audio processing pipeline.
{% endhint %}

{% hint style="danger" %}
It cannot be used along with the [`&compressor`](and-compressor.md) option.
{% endhint %}

## Related

{% content-ref url="and-compressor.md" %}
[and-compressor.md](and-compressor.md)
{% endcontent-ref %}

{% content-ref url="../advanced-settings/audio-parameters/and-audiofx.md" %}
[../advanced-settings/audio-parameters/and-audiofx.md](../advanced-settings/audio-parameters/and-audiofx.md)
{% endcontent-ref %}
