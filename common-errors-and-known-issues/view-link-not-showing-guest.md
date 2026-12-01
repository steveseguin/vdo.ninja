---
description: Why a ?view link shows nothing or the wrong thing
---

# View link not showing a guest

Common causes and quick fixes when `?view=` shows nothing or the wrong feed.

- Use the publisher's stream ID. For example, `?view=ABC123` matches `?push=ABC123`. A number in `?view=` is also treated as a stream ID. To show a director-selected scene, use its scene link.
- Get IDs: In Director, copy the guest’s stream ID from the guest tile menu; then use it in `?view=`.
- In rooms, use `?scene&room=MyRoom` to render the scene, or `?scene&room=MyRoom&view=ID1,ID2` to pull specific streams in a room
- Push vs view: Don’t paste a `?push=` link into OBS. Replace `?push=` with `?view=` when capturing in OBS.
- Empty view: `?view` with no value disables playback. Provide at least one valid ID.

Related

- [How to send the audio/video output of one OBS to another OBS using VDO.Ninja](../guides/how-to-send-the-audio-video-output-of-one-obs-to-another-obs-using-vdo.ninja.md)
- [`&view`](../advanced-settings/view-parameters/view.md)
- [`&scene`](../advanced-settings/view-parameters/scene.md)
- [No video in OBS, just an "Add camera" button](no-video-in-obs-just-an-add-camera-button.md)
