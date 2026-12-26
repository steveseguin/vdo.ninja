---
description: Let a WhatsApp caller talk to you and your VDO.Ninja guests using Voicemeeter Banana or two virtual audio cables. Give the caller a separate volume control in OBS.
---

# Take WhatsApp calls with VDO.Ninja and OBS on Windows

Use [WhatsApp for Windows](https://www.whatsapp.com/download) on your host PC. Join your VDO.Ninja room a second time as an audio-only guest named **WhatsApp**. That tab sends the caller's voice into the room and lets the caller hear you and your guests.

**Where do I select the cable?** In the caller's VDO.Ninja tab, look below the green **Start** button for **Audio Source(s)** and **Audio Output Destination**. After joining, click the **settings gear** to find them again.

## Open a guest tab for the caller

1. Keep your mic and headphones selected in your host tab. In the Director's Room, click **Enable director's microphone or video** if guests can't hear you yet.
2. Copy the link from **Invite a Guest**. Keep any password and append `&miconly&novideo&label=WhatsApp&proaudio=1`. Use your own room name in place of `PodcastRoom`.

   ```text
   https://vdo.ninja/?room=PodcastRoom&miconly&novideo&label=WhatsApp&proaudio=1
   ```

3. On the host PC, open that link in Chrome Incognito or Edge InPrivate to keep its settings separate. Allow microphone access. Leave the tab on the setup screen.
4. During a [WhatsApp test call](https://faq.whatsapp.com/1153602608602452?cms_platform=windows-desktop), click **More (...)** in the call window for device settings. Pick one setup below.

## Use Voicemeeter Banana

[Voicemeeter Banana](https://vb-audio.com/Voicemeeter/banana.htm) has both audio paths built in. If you already use B1 or B2 for your mic or OBS mix, [use two spare virtual cables](#use-two-virtual-cables) to keep your current setup.

Under **Virtual Inputs**, turn on **B1 only** for **Voicemeeter VAIO** and **B2 only** for **Voicemeeter AUX**. Leave B1 and B2 off on all other strips, including your mic. Keep Windows playback on your headphones.

| App | Microphone / Audio Source(s) | Speaker / Audio Output Destination |
| --- | --- | --- |
| VDO.Ninja caller tab | **Voicemeeter Out B2** | **Voicemeeter Input** |
| WhatsApp for Windows | **Voicemeeter Out B1** | **Voicemeeter AUX Input** |

<figure><img src="../.gitbook/assets/obs-audio-guides/whatsapp-voicemeeter.png" alt="VDO.Ninja caller tab with only Voicemeeter Out B2 checked and Voicemeeter Input selected as the audio output" width="494"><figcaption><p>Click Test beside Audio Output Destination. The VAIO and B1 meters should move. When the caller speaks, AUX and B2 should move.</p></figcaption></figure>

Older [Voicemeeter drivers](https://voicemeeter.com/quick-tips-voicemeeter-virtual-inputs-and-outputs-windows-10-and-up/) call B1 **Voicemeeter Output** and B2 **Voicemeeter AUX Output**. [Continue to OBS](#bring-the-caller-on-air).

## Use two virtual cables

With [VB-CABLE A+B](https://vb-audio.com/Cable/), cable A carries the room to WhatsApp and cable B carries the caller back. Use a different cable for each direction to prevent echo.

| App | Microphone / Audio Source(s) | Speaker / Audio Output Destination |
| --- | --- | --- |
| VDO.Ninja caller tab | **CABLE-B Output** | **CABLE-A Input** |
| WhatsApp for Windows | **CABLE-A Output** | **CABLE-B Input** |

<figure><img src="../.gitbook/assets/obs-audio-guides/whatsapp-cables.png" alt="VDO.Ninja caller tab with only CABLE-B Output checked and CABLE-A Input selected as the audio output" width="494"><figcaption></figcaption></figure>

## Bring the caller on air

If your live OBS scene uses [auto-add](../advanced-settings/view-parameters/scene.md) (`&scene=0`), **the caller goes on air as soon as they join**. Click **Start** in the caller tab when ready. Skip the separate source below if OBS already receives the caller.

For a **separate WhatsApp volume control** in OBS, keep the caller out of the group scene. Use a [manually selected scene](call-in-show-with-obs.md#show-callers-together-in-one-source) or individual guest sources.

1. In the Director's Room, click **Copy solo view link** on the WhatsApp tile.

<figure><img src="../.gitbook/assets/view-only-copy-solo-link.png" alt="Copy solo view link at the bottom of the guest's controls in the Director's Room" width="380"><figcaption></figcaption></figure>

2. In OBS, choose **Sources > + > Browser**, name it **WhatsApp**, paste the solo link into **URL** and enable **Control audio via OBS**. Leave monitoring off. Listen through your host tab.

Before going live, have the caller and a guest talk to each other. Check for echo and record a short sample in OBS. You should hear each voice once.

**Muting the caller in OBS leaves them in the conversation.** End the WhatsApp call to disconnect them.

## Fix missing or doubled audio

| What you hear | What to check |
| --- | --- |
| The caller can't hear the room | Click **Test** in the caller tab's settings. If the caller hears the tone, check the tab's speaker mute. Otherwise check the WhatsApp microphone and B1 or cable A. |
| The room can't hear the caller | If the caller tab's mic meter moves when the caller speaks, unmute that tab's mic. Otherwise check the WhatsApp speaker and B2 or cable B. |
| A voice plays twice | Select just one audio source in the caller tab. In OBS, check for a second copy through Desktop Audio, a group scene or a solo source. |
