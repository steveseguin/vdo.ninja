---
description: Enables transcription and closed captioning
---

# \&transcribe

Add `&transcribe` to each speaker's guest or [publish link](push.md) to caption their microphone. Add `&cc` to the link where you want to see the [live captions](../advanced-settings/settings-parameters/and-closedcaptions.md).

## Save a room transcript

1. Add `&transcribe&label=Alice` to each speaker's link before they join. Replace `Alice` with their name. Include the director if they speak.
2. Choose one guest who receives the other speakers' feeds. Add `&cc&sessionlog&sessionlogtranscript` to that guest's room link and keep the tab open for the whole session.
3. At the end, click **Hang Up** in that tab and wait for the CSV download before closing it.

The tab collects captions during the call and writes the file when you hang up. Open it in a text editor or spreadsheet. To read just the dialogue, filter the `type` column to `transcript`. Each row gives the elapsed time, the speaker's name (`source`), and their finalized words (`content`). Time starts at the first logged event.

## Aliases

* `&trans`
* `&transcript`

## Options

Example: `&transcribe=de-DE`

| Value                     | Description                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------- |
| `en-US`                   | American English                                                                                         |
| `de-DE`                   | German                                                                                                   |
| `pt-PT`                   | Portuguese                                                                                               |
| (any xx-XX language code) | You can check for additional language codes [here](https://www.science.co.il/language/Locale-codes.php). |

## Details

Transcription uses the browser's default microphone. If it picks up the wrong audio, check the browser's microphone setting. Muting your microphone in VDO.Ninja pauses your transcription. Unmuting resumes it.

Your browser may use an online speech recognition service. If captions do not appear, open the speaker's link in desktop Chrome, allow microphone access, and close any other tab using speech recognition.

{% embed url="https://www.youtube.com/embed/3eo85WAXeuk" %}

## Related

{% content-ref url="../advanced-settings/settings-parameters/and-closedcaptions.md" %}
[and-closedcaptions.md](../advanced-settings/settings-parameters/and-closedcaptions.md)
{% endcontent-ref %}

{% content-ref url="../steves-helper-apps/caption.ninja.md" %}
[caption.ninja.md](../steves-helper-apps/caption.ninja.md)
{% endcontent-ref %}
