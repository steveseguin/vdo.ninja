---
description: Give a guest's mic, game and music separate volume controls in OBS while they keep their own listening and stream levels.
---

# Separate a guest's mic, game and music in OBS

You can turn down a guest's game without turning down their voice or changing what they hear. In OBS, add a **Browser Source** for each sound you want to control. Each source gets its own slider in the **Audio Mixer**.

**Already getting everything through one cable?** If OBS mixes the mic and game together, the director can't separate them later. [Keep only the game on the cable](#use-obs-virtual-camera-and-two-tabs) and send the mic directly.

## Choose a setup

| What the guest wants to share | Start here |
| --- | --- |
| A screen or browser tab, with no extra software | [Share a screen or tab](#share-a-screen-or-tab) |
| Their OBS scenes and stereo game audio | [Use OBS Virtual Camera and two tabs](#use-obs-virtual-camera-and-two-tabs) |
| Just one game or app, without a virtual cable | [Capture one app](#capture-one-app) |
| A filtered mic, game and music on separate sliders | [Send each sound separately](#send-each-sound-separately) |
| Two sounds from one VDO.Ninja tab or a stereo mixer | [Split left and right](#split-left-and-right) |

Once the guest is sending, [add the sources to OBS](#add-the-sources-to-obs) and [check the mix](#check-the-mix).

## Share a screen or tab

1. **Guest** · Open the [room invite](../getting-started/rooms/README.md), join with your microphone and wear headphones.
2. Click the **screen** icon beside the camera on the bottom bar. Starting the share after joining gives the screen its own feed.

<figure><img src="../.gitbook/assets/obs-audio-guides/room-screen-button.png" alt="Guest toolbar with the screen share button between the camera and settings gear" width="445"><figcaption></figcaption></figure>

3. In Chrome or Edge, choose what to share, then click **Share**.
   * **Music or video in a browser** · Select its tab and enable tab audio.
   * **PC audio on Windows** · Select **Entire screen**, choose a display and turn on **Share with system audio**. This shares the screen picture too.

<figure><img src="../.gitbook/assets/obs-audio-guides/chrome-system-audio.png" alt="Chrome screen picker with an arrow pointing to the Share with system audio switch" width="530"><figcaption></figcaption></figure>

4. **Director** · Copy the [solo view link](view-only-screen-sharing.md#already-sharing-in-a-room-copy-the-solo-view-link) on the guest's main tile for the mic. Copy the one on their screen tile for the game. [Add both to OBS](#add-the-sources-to-obs).

<figure><img src="../.gitbook/assets/view-only-copy-solo-link.png" alt="Copy solo view link button at the bottom of a Director's Room tile" width="385"><figcaption></figcaption></figure>

System audio can include notifications and voices from the call. If you hear yourself back, or the browser offers no audio switch, [capture just the app](#capture-one-app). If the screen replaces the camera, add [`&screensharetype=3`](../newly-added-parameters/and-screensharetype.md) to the room invite and rejoin.

## Use OBS Virtual Camera and two tabs

Use this when the guest already streams from OBS and wants to keep switching scenes. Their first tab sends the picture and mic. Their second sends the game in stereo.

### Send only the game to the cable

1. **Guest** · Keep your headphones as the normal playback device. [Install VB-CABLE](https://vb-audio.com/Cable/) on Windows or use a [virtual audio device on Mac](../platform-specific-issues/macos.md#capturing-audio).
2. In OBS, check that **Game Audio** has its own meter. If voices also move it, [capture the game application separately](share-obs-audio-with-vdo-ninja.md#2-get-the-wanted-audio-into-obs).
3. In **Settings > Audio > Advanced**, set **Monitoring Device** to **CABLE Input**. If you already use monitoring for headphones, [use a separate output](#send-each-sound-separately) instead.

<figure><img src="../.gitbook/assets/obs-audio-guides/monitoring-device.png" alt="OBS Monitoring Device set to CABLE Input"><figcaption></figcaption></figure>

4. Right-click the **Audio Mixer** and open **Advanced Audio Properties**. Choose **Monitoring Enabled** for **Game Audio** only. Older versions call this **Monitor and Output**. Set the mic to **Monitor Off**. It stays on your own stream.

<figure><img src="../.gitbook/assets/obs-audio-guides/advanced-audio-properties.png" alt="Game Audio has monitoring enabled. Discord and Microphone both show Monitor Off."><figcaption></figcaption></figure>

### Guest · Open the two tabs

1. Click **Start Virtual Camera** in OBS. Open the room invite and select **OBS Virtual Camera** and **only your microphone**. Click **Start**.

<figure><img src="../.gitbook/assets/obs-audio-guides/virtual-camera-mic.png" alt="First tab with OBS Virtual Camera and USB Microphone selected" width="440"><figcaption></figcaption></figure>

2. In a new tab, open [VDO.Ninja for game audio](https://vdo.ninja/?miconly&proaudio=1). Select **CABLE Output** alone and click **Start**. Send the **view link** that appears at the top privately to the director. Leave both tabs open.

<figure><img src="../.gitbook/assets/obs-audio-guides/vdo-audio-only.png" alt="Second tab on the Share your Microphone page with CABLE Output as the only audio source" width="400"><figcaption></figcaption></figure>

{% hint style="warning" %}
The direct microphone bypasses OBS filters and mute. Mute it in VDO.Ninja too, or <a href="#send-each-sound-separately">send the filtered OBS mic</a>.
{% endhint %}

### Director · Get the two links

* **Mic and picture** · Copy the guest's solo view link in the Director's Room.
* **Game** · Use the second tab's view link. This tab publishes outside the room. Append [`&proaudio=1`](../advanced-settings/audio-parameters/and-proaudio.md) to the generated link for stereo.

**Want the game in the room too?** Use a second room invite for the game so it appears on its own tile.

1. Append `&miconly&proaudio=1&noaudio&novideo` to that invite to avoid playing the call twice. If it contains `&push=`, give the second tab a different stream ID.
2. Open it in the second tab and select **CABLE Output**. The director can now copy the new tile's solo link and append `&proaudio=1`.

[Add both links to OBS](#add-the-sources-to-obs).

## Capture one app

Keep the guest's mic on their normal room link. Use a second feed for the game. This also works when the guest uses OBS Virtual Camera for their main picture.

### Game Capture on Windows

1. In [Game Capture](using-game-capture-with-vdo.ninja.md), choose **Window**, select the game and set **Microphone / Input** to **No microphone**.
2. Open **Show advanced settings**. Choose **Selected window/app audio** under **Audio Source**. Leave **Also add microphone/input** off.

<figure><img src="../.gitbook/assets/obs-audio-guides/game-capture-window-audio.png" alt="Game Capture Audio Source set to Selected window/app audio"><figcaption></figcaption></figure>

3. Enter a new private stream ID in **Stream / URL**, click **GO LIVE**, then **Copy Link**. Send the link to the director to [add to OBS alongside the mic](#add-the-sources-to-obs).

### Electron Capture on Windows

1. If you already use [Electron Capture for screen sharing](../steves-helper-apps/electron-capture/documentation.md#screen-share-global-hotkeys-and-user-prompts), open the [screen share page](https://vdo.ninja/?screenshare) in a separate Electron Capture window. Leave additional microphones off.
2. Click **Select Screen to Share**. Turn off **Include Desktop Audio** and enable **Include App Audio**. Choose the app window. If the app audio option is missing, use Game Capture.
3. Send the view link to the director. [Add the app and mic to OBS](#add-the-sources-to-obs).

To share all PC sound without video, choose **Capture ONLY Desktop Audio** in the screen picker. This includes any voices playing through that output.

## Send each sound separately

Use a separate output for each sound. This lets the guest share a processed mic, keep their own headphone mix and send stereo game audio. The example uses three [virtual cables](https://vb-audio.com/Cable/). Skip the third for just mic and game.

![The guest sends the filtered mic through cable A, game through B and music through C. Each has a separate tab and OBS slider.](../.gitbook/assets/obs-audio-guides/three-audio-feeds.svg)

1. **Guest** · Install the [Audio Monitor plugin for OBS](https://obsproject.com/forum/resources/audio-monitor.1186/). Open each source's **Filters** and add **Audio Monitor**. Set **Device** to **Cable A Input** for mic, **B** for game and **C** for music.
2. Put the mic's Audio Monitor after its voice filters. To follow your OBS mute, set **Mute** to **Linked to source muting**. Avoid sending a second copy through built-in OBS monitoring.
3. Join the room with **Cable A Output** as the mic. Select your camera or OBS Virtual Camera for video.
4. Open a separate [audio-only tab](https://vdo.ninja/?miconly&proaudio=1) for each remaining cable. Select one output per tab, click **Start** and share each view link privately.
5. **Director** · Use the room solo link for voice. Add `&proaudio=1` to the game and music view links, then [add the sources to OBS](#add-the-sources-to-obs).

**Already have separate devices?** Skip the plugin. Choose one device per tab, including [virtual inputs from an audio routing app](audio.md) or separate mixer outputs. For music in a browser, you can also [share just that tab with audio](https://vdo.ninja/?screenshare) and leave additional microphones off.

## Split left and right

One stereo feed can carry **two mono sounds**. Put the mic on the left and the game on the right. This works well for a direct feed to OBS. People listening to the unsplit feed in a room can hear the sounds on opposite sides. To keep the game in stereo, use [two tabs](#use-obs-virtual-camera-and-two-tabs).

### Option A · Split two inputs in VDO.Ninja

Selecting two devices normally mixes them together. Use the FX rack to put each device on its own side before VDO.Ninja sends the mix.

1. **Guest** · Prepare a [game-only cable](#send-only-the-game-to-the-cable). Add `&audiofx&proaudio=1` to your invite, or [start a standalone feed](https://vdo.ninja/?webcam&audiofx&proaudio=1). Wear headphones because pro audio turns off echo cancellation.
2. Under **Audio Source(s)**, select the mic. Hold **Ctrl** or **Command** while adding **CABLE Output**. Confirm that only these two inputs appear, then click **Start**. The direct mic stays live if you mute it in OBS.

<figure><img src="../.gitbook/assets/obs-audio-guides/virtual-camera-two-inputs.png" alt="One audio selector with CABLE Output and USB Microphone both selected" width="440"><figcaption></figcaption></figure>

3. Open the settings gear and choose **FX rack**. On a standalone feed, look under **Audio**.

<figure><img src="../.gitbook/assets/audiofx/guest.png" alt="FX rack button in the guest's Settings menu" width="350"><figcaption></figcaption></figure>

4. Select the **microphone** in the menu above the effects. Choose **Add effect > Stereo**. Keep **Normal** selected and set **Balance** and **Width** as shown below.
5. Switch to **CABLE Output** and add its own **Stereo** effect. **Width 0%** combines both sides of the game before sending it to the right. Leave **Microphone mix** unchanged.

| Selected input | Balance | Width |
| --- | ---: | ---: |
| Microphone | -100% | 0% |
| CABLE Output | +100% | 0% |

<figure><img src="../.gitbook/assets/obs-audio-guides/stereo-game-right.png" alt="FX rack with CABLE Output selected, Stereo enabled, Balance at 100 percent and Width at zero"><figcaption><p>Game audio goes right. Switch to the microphone and set Balance to -100% for the left side.</p></figcaption></figure>

The director can also [adjust the guest's rack](microphone-effects.md) when both links include `&audiofx`. These changes affect everyone receiving that feed. Use your OBS sliders for adjustments during the show.

### Option B · Send an existing stereo pair

1. On a mixer or audio interface, send the mic left and the game right on a **separate stereo output**. Keep the guest's headphone and broadcast mixes unchanged.
2. Set both ends of the cable or interface to stereo. Add `&proaudio=1&inputchannels=2` to the VDO.Ninja sending link. Select only that stereo input. Leave mono conversion off.

**Using the [Audio Monitor filters](#send-each-sound-separately) instead of a mixer?** Send both filters to one stereo cable. In each filter, enable **Mono** and set **Balance** fully left for mic and fully right for game. Leave the main OBS mixer balances unchanged. Choose only that cable's output in VDO.Ninja.

### Director · Make two links from one

Copy the same solo or view link twice. Append the options below to each copy, keeping the original room, stream ID and password. [`&playchannel`](../advanced-settings/audio-parameters/and-channeloffset-1.md) plays the selected channel as mono.

| OBS source | Add to its URL |
| --- | --- |
| Mic and picture | `&proaudio=1&playchannel=1` |
| Game audio only | `&proaudio=1&playchannel=2&novideo` |

**Already sending 5.1 audio?** With [experimental multichannel audio](../advanced-settings/audio-parameters/and-proaudio.md) (`&proaudio=4` on both ends), `&playchannel=1` through `&playchannel=6` can each select one channel. Test each channel in OBS. If your browser or device mixes them down, [send separate feeds](#send-each-sound-separately).

## Add the sources to OBS

1. In the **receiving OBS**, choose **Sources > + > Browser > Create new**. Name it **Guest Mic** and paste the mic's solo or view link into **URL**.
2. Enable **Control audio via OBS** and click **OK**.
3. Repeat with **Create new** for **Guest Game** and, if needed, **Guest Music**. Each needs its own URL and the same audio checkbox.

<figure><img src="../.gitbook/assets/obs-audio-guides/obs-receive-audio.png" alt="Browser Source properties showing the URL field and Control audio via OBS checked"><figcaption></figcaption></figure>

**Only need the sound from a screen or game?** Keep its Browser Source active and place it behind the main picture.

If you already use a group scene for the picture, keep its audio out of the mix. When all voices have their own sources, add `&noaudio` to that scene link. [Keep voices active across scene changes](room-audio-obs-meshcast-and-private-talk.md#3-keep-voices-active-when-switching-to-a-screenshare) by reusing the same OBS audio sources.

## Check the mix

Record a short sample. Have the guest speak with the game paused, then play game audio and music one at a time. Only the matching meter should move. Play everything together and mute each source in your OBS in turn. The other sounds should continue, and the guest should hear no change.

| Problem | What to check |
| --- | --- |
| Both sliders carry the same sound | Check the two URLs and the guest's cable inputs. For a split, check stereo on both ends and different channel numbers. In the FX rack, check each device separately. |
| A voice sounds doubled | Check for a second copy in Desktop Audio, the room scene or the guest's system audio. [Trace duplicate audio](../common-errors-and-known-issues/echo-or-feedback-issues.md). |
| The mic stays live when the guest mutes in OBS | Mute the direct mic in VDO.Ninja or check the Audio Monitor filter's mute link. Test before going live. |
| Game audio stops after a scene change | Keep the game source active in the guest's OBS and the corresponding Browser Source active in yours. |
