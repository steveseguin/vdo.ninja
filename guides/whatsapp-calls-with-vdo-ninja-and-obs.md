---
description: Connect a WhatsApp caller to your VDO.Ninja guests with Voicemeeter Banana or two virtual audio cables, then add the caller to OBS.
---

# Take WhatsApp calls with VDO.Ninja and OBS on Windows

Join your room a second time as an audio-only guest named **WhatsApp**. That tab lets the caller talk to you and your guests. The caller just needs WhatsApp.

On the host PC, use [WhatsApp for Windows](https://www.whatsapp.com/download), headphones and **one** of these audio setups.

* [Voicemeeter Banana](https://vb-audio.com/Voicemeeter/banana.htm) has both audio connections built in.
* [VB-CABLE A+B](https://vb-audio.com/Cable/) works on its own. Use two spare cables if you already use Voicemeeter's B1 or B2 for your mic or OBS mix.

After installation, restart Windows as prompted and keep your headphones as the default playback device.

## 1. Check your host audio

Open your [VDO.Ninja room](../getting-started/rooms/README.md) in Chrome or Edge. Keep your usual microphone and headphones selected in this tab. Check that you and a guest can hear each other.

<figure><img src="../.gitbook/assets/obs-audio-guides/director-audio-controls.png" alt="Director's Room toolbar with the speaker muted in red and Enable director's microphone or video on the right" width="484"><figcaption><p>In the Director's Room, click the red speaker to hear guests. Click Enable director's microphone or video to talk to them.</p></figcaption></figure>

The default group scene leaves out the director's mic. Speak and check the **OBS Audio Mixer**. If OBS isn't capturing your voice, select **Sources > + > Audio Input Capture** and choose your mic.

## 2. Open a guest tab for WhatsApp

In the Director's Room, find **Invite a Guest**. Turn on **Guests hear others**, then click **Copy link**.

<figure><img src="../.gitbook/assets/obs-audio-guides/whatsapp-guest-invite.png" alt="Invite a Guest panel with Guests hear others on and Copy link at the lower right" width="549"><figcaption></figcaption></figure>

1. Open Chrome Incognito or Edge InPrivate on the same PC to keep the caller's settings separate.
2. Paste the invite into the address bar. Keep the entire link, including any password, and add the following to the end.

   ```text
   &miconly&novideo&label=WhatsApp&proaudio=1
   ```

3. Press **Enter** and allow microphone access. Leave the tab on the **Join Room with Microphone** screen.

## 3. Set up audio in the caller tab

In the new tab, look below **Start**. **Audio Source(s)** brings the caller into the room. **Audio Output Destination** sends the room to the caller. Leave your own mic unchecked here.

### Use Voicemeeter Banana

1. In Banana, find **Virtual Inputs**. Turn on **B1 only** for **Voicemeeter VAIO** and **B2 only** for **Voicemeeter AUX**. Leave B1 and B2 off on all other strips.
2. In the caller tab, set **Audio Source(s)** to **Voicemeeter Out B2** and **Audio Output Destination** to **Voicemeeter Input**.

<figure><img src="../.gitbook/assets/obs-audio-guides/whatsapp-voicemeeter.png" alt="Only Voicemeeter Out B2 is checked. The output destination is Voicemeeter Input." width="494"><figcaption><p>Click Test. The VAIO and B1 meters in Banana should move.</p></figcaption></figure>

Older [Voicemeeter drivers](https://voicemeeter.com/quick-tips-voicemeeter-virtual-inputs-and-outputs-windows-10-and-up/) call B1 **Voicemeeter Output** and B2 **Voicemeeter AUX Output**. [Continue to step 4](#4-choose-how-obs-receives-the-caller).

### Use two virtual cables

In the caller tab, select **CABLE-B Output** for **Audio Source(s)** and **CABLE-A Input** for **Audio Output Destination**.

<figure><img src="../.gitbook/assets/obs-audio-guides/whatsapp-cables.png" alt="Only CABLE-B Output is checked. The output destination is CABLE-A Input." width="494"><figcaption><p>Cable A carries the room to WhatsApp. Cable B carries the caller back.</p></figcaption></figure>

## 4. Choose how OBS receives the caller

**Group mix.** Keep your group scene and [continue to step 5](#5-set-the-whatsapp-microphone-and-speaker). With [Auto-add guests](../advanced-settings/view-parameters/scene.md) (`&scene=0`), the caller can go on air as soon as you click **Start**.

**Separate volume control.** Leave WhatsApp out of the group mix to avoid recording it twice. If you use individual guest sources or select guests manually, continue to step 5.

To switch an automatic group scene to manual selection before the show, turn off **Auto-add guests** under **Capture a Group Scene**. Click **Copy link** and replace the URL in your existing OBS group Browser Source.

<figure><img src="../.gitbook/assets/obs-audio-guides/whatsapp-manual-scene.png" alt="Capture a Group Scene with Auto-add guests off and a scene=1 link" width="549"><figcaption><p>Scene 1 starts empty. Click Add to Scene 1 for each guest you want in the group.</p></figcaption></figure>

## 5. Set the WhatsApp microphone and speaker

Make or answer a [WhatsApp call on the PC](https://faq.whatsapp.com/1153602608602452?cms_platform=windows-desktop). **Before switching devices**, ask the caller to keep talking. Let them know the line will go quiet until you click **Start** in VDO.Ninja.

In the WhatsApp call window, click **More (...)** and open the microphone and video settings. Choose both devices from the same column.

| Call settings | Voicemeeter | Two cables |
| --- | --- | --- |
| **Mic** | Voicemeeter Out B1 | CABLE-A Output |
| **Speaker** | Voicemeeter AUX Input | CABLE-B Input |

While the caller speaks, watch the green meter beside **Audio Source(s)** in the caller tab. In Banana, the AUX and B2 meters should also move.

## 6. Bring the caller into the room

When you're ready, click **Start** in the caller tab and leave it open. Have a guest and the caller talk to each other and check for echo.

**For the group mix**, Auto-add includes the caller for you. If you select guests manually, add the WhatsApp tile to your chosen scene. Then [check the recording](#check-the-recording).

### For a separate WhatsApp volume control

1. Keep WhatsApp out of the group mix. In the Director's Room, click **Copy solo view link** on the WhatsApp tile.

<figure><img src="../.gitbook/assets/view-only-copy-solo-link.png" alt="Copy solo view link highlighted at the bottom of the guest controls" width="380"><figcaption></figcaption></figure>

2. In OBS, select **Sources > + > Browser**. Name the source **WhatsApp**, paste the solo link into **URL**, check **Control audio via OBS** and click **OK**.

<figure><img src="../.gitbook/assets/obs-audio-guides/obs-receive-audio.png" alt="OBS Browser Source properties showing Control audio via OBS checked"><figcaption><p>Paste your full solo link in place of the example URL. Leave monitoring off and listen through your host tab.</p></figcaption></figure>

Each time you open the original guest invite again, update the existing WhatsApp source in OBS with the new solo link.

## Check the recording

Record a short test in OBS. You should hear yourself, each guest and the caller once. Muting the OBS source leaves the caller in the conversation. End the WhatsApp call to disconnect them.

## Troubleshooting

After joining, click the **settings gear** in the caller tab to check either audio device.

<figure><img src="../.gitbook/assets/obs-audio-guides/audio-only-settings-button.png" alt="Audio-only toolbar with the settings gear highlighted beside the red hang-up button" width="332"><figcaption></figcaption></figure>

* **The caller hears only the director.** Repeat step 2 with **Guests hear others** enabled. Update the solo link in OBS if you use one.
* **The caller hears nothing.** Click **Test** beside **Audio Output Destination**. If the caller hears the tone, check that the tab's speaker is on. Otherwise check the WhatsApp microphone and B1 or cable A.
* **Guests can't hear the caller.** If the caller tab's mic meter moves, unmute that tab's mic. Otherwise check the WhatsApp speaker and B2 or cable B.
* **A voice plays twice.** Select just one audio source in the caller tab. In OBS, check for a second copy through Desktop Audio, a group scene or a solo source.
