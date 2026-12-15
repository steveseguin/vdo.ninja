---
description: Adjust one guest's voice or your own microphone, compare settings and load a WebCLAP effect.
---

# Microphone effects and WebCLAP plugins

Use the **FX rack** to adjust a guest's voice or your own with built-in effects or [WebCLAP plugins](#add-a-webclap-effect). Viewers and OBS hear the changes.

To change only what you hear in your headphones, use the volume slider on the guest's card.

## Open a guest's rack

1. [Open Alpha with audio effects](https://vdo.ninja/alpha/?audiofx) and choose **Create a Room**. For an existing room on Alpha, add `&audiofx` to the director link.\
   `?director=YOURROOM&audiofx`
2. Send the new **Invite a guest** link. It includes `&audiofx`. Guests with an older invite can add `&audiofx` to their link and rejoin.
3. Once the guest's microphone is active, open **Audio settings** on their card and select **FX rack**.

<figure><img src="../.gitbook/assets/audiofx/director.png" alt="The FX rack button directly below Audio settings on a guest card" width="310"><figcaption></figcaption></figure>

**For your own voice**, turn on your director microphone and choose **My microphone** in the name menu at the top of the rack. You can also open your rack from **Settings > Audio > FX rack**.

## Choose which microphone to adjust

Check the person's name at the top. If they use several mics, choose a device to adjust just that mic. Choose **Microphone mix** to apply effects to all their mics together.

![Two microphones each have their own effects. Their audio then passes through the microphone mix effects before reaching OBS and viewers.](../.gitbook/assets/audiofx/microphone-mix.svg)

## Run a sound check

Ask the guest to speak normally, then laugh or say a louder line. Changes are live.

1. Start with **Presets > Podcast voice**. This replaces the effects in the selected rack.
2. Select **Compressor**. Drag the dashed line or enter a value under **Threshold**. The orange line shows how much the compressor turns down loud sounds.
3. Toggle **Bypass** while the guest keeps talking. Adjust **Output** with the rack on until both versions sound equally loud.

<figure><img src="../.gitbook/assets/audiofx/compressor.png" alt="Jamie's compressor showing the blue voice level, orange gain reduction, dashed threshold and input and output meters"><figcaption><p>Select an effect's name to edit it. Changing a setting turns the effect on. Use its power button to turn it off.</p></figcaption></figure>

### What do you hear?

| Sound | Try this |
| --- | --- |
| Room noise between words | Turn on **Noise gate**. Raise **Threshold** until the noise drops out. If words get cut off, lower it. |
| Boomy or muffled voice | Open **Equalizer**. Drag point **2** down to reduce boom or point **4** up for clarity. |
| Sharp S sounds | Lower the **De-esser** threshold. If it's missing, choose **Add effect > De-esser**. |
| Sudden loud peaks | Put **Limiter** last using the up and down arrows. Lower **Ceiling** to leave more headroom. |

<figure><img src="../.gitbook/assets/audiofx/equalizer.png" alt="The equalizer with five numbered bands and numeric frequency, gain and bandwidth controls" width="540"><figcaption><p>The blue bars show the live spectrum. The green line shows your EQ settings. Select a band to type exact values.</p></figcaption></figure>

Switch between **RTA / Input** and **RTA / Output** to see the frequencies before and after the rack. On a guest's **Microphone mix**, directors can also select **RTA / Received** to see what arrived over the connection.

## Add a WebCLAP effect

Each guest imports their own plugins. The files stay on that device, and the director can adjust the effects during the call. Viewers and OBS need no extra setup.

Use a trusted **WebCLAP** audio effect with mono or stereo input and output. Desktop VST, AU and native CLAP files won't load.

### On the guest's device

Open **Settings > FX rack**.

<figure><img src="../.gitbook/assets/audiofx/guest.png" alt="FX rack between Close Settings and User in the guest's Settings menu" width="350"><figcaption></figcaption></figure>

1. Choose **Add effect > Import WebCLAP**.
2. Select the `.wclap.tar.gz` file or its extracted `module.wasm`.
3. A single effect turns on immediately. If the bundle contains several effects, open **Add effect** again and pick one.

<figure><img src="../.gitbook/assets/audiofx/wet-chorus.png" alt="WetChorus enabled in the effects list above Add effect" width="420"><figcaption><p>WetChorus is active here. The other four effects are off.</p></figcaption></figure>

### On the director's device

Open the guest's rack and select the imported effect. Adjust it using the rack's dials and menus. Use the arrows to move the effect or the trash button to remove it.

<figure><img src="../.gitbook/assets/audiofx/plugin-controls.png" alt="WetChorus controls in the director's rack with Speed and Mode dials and a Depth menu" width="520"><figcaption></figcaption></figure>

To add a plugin to **your own microphone**, open **Settings > Audio > FX rack** and follow the same import steps.

## Compare and save

* **Compare two versions.** Start on **A**, switch to **B** and make a change. Switch back to **A** to hear the original.
* **Reuse a rack.** Select the disk icon to save a named preset in this browser. To move it to another browser, use **Presets > Export rack** and **Presets > Import rack**.
* **Reuse a plugin preset.** Presets store settings only. After reloading, import the same plugin on the sending device before recalling the preset.

## If something is missing

* If **FX rack** is missing, check that both devices have a version with the rack, both links include `&audiofx` and the guest's microphone is active. Remove [`&noap`](../general-settings/noaudioprocessing.md) from the sending link if present.
* If **Import WebCLAP** is missing, open the rack on the device sending the audio.
* If a plugin won't load, check that the file is at most 32 MB. If the browser can't unpack the archive, extract it and select `module.wasm`.

See [`&audiofx` link examples and options](../advanced-settings/audio-parameters/and-audiofx.md).
