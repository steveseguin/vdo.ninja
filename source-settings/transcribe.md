---
description: Enables transcription and closed captioning
---

# \&transcribe

Add `&transcribe` to each speaker's guest or [publish link](push.md) to caption their microphone. Add `&cc` to the link where you want to see the [live captions](../advanced-settings/settings-parameters/and-closedcaptions.md).

## Save a room transcript

1. Add `&transcribe&label=Alice` to each speaker's link, replacing `Alice` with their name. Include the director if they speak.
2. Add `&sessionlogtranscript` to the main director's link. Add `&cc` as well if you want captions on screen.
3. After the first caption, click **Save Transcript** in the director's room. Click it again any time for an updated CSV. Each row contains the speaker's name, their words, and the elapsed time since the first caption.

Refreshing the director tab continues the same transcript when the room, password, and salt match. A signed-in director can reopen a finished meeting in a fresh tab in the same browser and download its transcript. The first new caption starts a separate transcript in that tab. Saved captions expire 48 hours after the last caption. If browser storage is blocked, download before refreshing or leaving.

For a clean director view, use a guest to save the captions. Add `&cc&sessionlog&sessionlogtranscript` to the link of a guest who receives all the speakers. Keep that tab open and click **Hang Up** at the end. In the downloaded session log, filter the `type` column to `transcript` to read just the dialogue.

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

If you embed a speaker's page in an iframe, the parent receives a `transcription-text` message for each finalized caption. The `value` field contains the words.

Your browser may use an online speech recognition service. If captions do not appear, open the speaker's link in desktop Chrome, allow microphone access, and close any other tab using speech recognition.

{% embed url="https://www.youtube.com/embed/3eo85WAXeuk" %}

## Related

{% content-ref url="../advanced-settings/settings-parameters/and-closedcaptions.md" %}
[and-closedcaptions.md](../advanced-settings/settings-parameters/and-closedcaptions.md)
{% endcontent-ref %}

{% content-ref url="../steves-helper-apps/caption.ninja.md" %}
[caption.ninja.md](../steves-helper-apps/caption.ninja.md)
{% endcontent-ref %}
