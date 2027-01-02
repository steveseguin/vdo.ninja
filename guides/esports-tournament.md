---
description: Set up private team rooms, invite players and observers, switch feeds in OBS, and let casters hear the game without hearing themselves.
---

# Run an esports tournament in OBS

[Tournament setup](https://vdo.ninja/examples/tournament.html) creates the rooms, invites and OBS scenes. Each team gets a private room and one game source in OBS, even if four players share their screens.

**Use the VDO.Ninja director to pick a player. Use OBS to switch teams.** [Versus.cam](https://versus.cam/) is optional. It lets you watch several feeds and resend invites from one page. For a single match with individual OBS sources, follow the [Versus.cam quick start](../steves-helper-apps/versus.cam.md).

## 1. Enter the roster

1. Name the tournament. In **Format**, set the number of teams, players per team, observers and casters. Click **Apply**.
2. Choose a team on the left. Click its name to edit it. Enter the players or choose **Paste names** and paste one name per line.
3. Fill in **Observers** and **Casters**. Click **Save setup** before closing the page.

<figure><img src="../.gitbook/assets/esports/tournament-roster.png" alt="Winter Cup roster with eight teams, four Falcons players, Open director, Copy invite and Export to OBS"><figcaption><p>In this example, two Falcons invites have been copied. The eye opens a preview of the message.</p></figcaption></figure>

**Already have a spreadsheet?** Select a team and click **Paste names**. Copy all team rows without the header. Put the team name first, then one player per column. For eight teams of four, copy eight rows and five columns. Click **Apply names** and confirm.

## 2. Save the two files and load OBS

Choose **Export to OBS** and then **Download collection**. An event named Winter Cup gives you two files.

| File | Where to open it |
| --- | --- |
| `Winter-Cup-private-setup.json` | **Open setup** in Tournament setup or **Import tournament setup** in Versus.cam |
| `Winter-Cup-obs.json` | **Scene Collection > Import** in OBS |

{% hint style="warning" %}
**Keep both files private.** They contain room passwords. Use **Open setup** to resume later. Starting fresh creates new rooms, even with the same team names.
{% endhint %}

1. In OBS, choose **Scene Collection > Import**, select the OBS file and click **Import**. Choose the new collection from the **Scene Collection** menu.
2. For 1080p60, set both resolutions in **Settings > Video** to **1920 x 1080** and the frame rate to **60**. Your [scene collection](https://obsproject.com/kb/scene-collections) leaves your stream destination and encoder settings unchanged.
3. Look for a scene per team, **Observers** and **Voices**. With eight teams, you get 10 scenes and 18 Browser Sources. Each team and observer scene includes **Voices**, so commentary and team chat continue across cuts.

<figure><img src="../.gitbook/assets/esports/tournament-obs.png" alt="OBS scene collection dialog showing Download collection, 10 scenes and 18 browser sources" width="465"><figcaption><p>Download collection gives you the OBS file. Save setup keeps your roster and room details.</p></figcaption></figure>

Already have a show built in OBS? Use **Copy URL** under **OBS Browser Sources** in each room to add just the sources you need. Enable **Control audio via OBS** and start each team chat source muted with monitoring off.

## 3. Open the rooms and send invites

Before guests join, use **Open director** or the arrow beside each room. Keep those tabs open. Only the production crew needs the director links.

Click **Copy invite** beside each name and send the whole message privately.

| Role | What to open |
| --- | --- |
| Player | Open the game link and share the game window with game audio. Leave the mic off. Open the second link in another tab, choose the headset mic and click **Start**. Keep both tabs open. |
| Observer | Use the screen link to share the spectator view with game audio. |
| Caster | Wear headphones, open the mic link, choose the mic and click **Start**. The producer supplies the program return in step 5. |

Tell players when team voice may go on air. If chat is audible in the game feed, [capture just the game's audio](audio.md) before you go live. Muting the chat source won't remove voices mixed into the game.

### Monitor the teams in Versus.cam

In [Versus.cam](https://versus.cam/), choose **Import tournament setup** and open the **private setup** file. Select an **Idle** room to start monitoring it. Open rooms stay connected when you switch tabs. Close unused monitors with **x**.

<figure><img src="../.gitbook/assets/esports/versus-tournament.png" alt="Versus.cam with the Falcons tab active, four sample screen feeds, the invite list, chat and Open director"><figcaption><p>Four feeds are connected. The checkmarks count invites copied on this page.</p></figcaption></figure>

Use **Copy invite** here or in Tournament setup. Choose **Links** to resend just one link. Use **Open director** if you haven't already opened that room's controls. The imported OBS collection already has your game sources, so you can skip **Copy link** under the previews.

## 4. Choose who goes on air

{% hint style="warning" %}
**Switching players in the team already on air changes the live picture immediately.** To check a new player first, cut to Observers, change the team's selection, then preview the team in OBS.
{% endhint %}

1. In the **Observers** director, find a guest whose label ends in **Screen**. Click **Scene: main** near the bottom of the card. Check the **Observers** scene in OBS.
2. With the observers on air, open the Falcons director. Click **Scene: main** on **T1 P1 Alex Screen**. In OBS **Studio Mode**, select **T1 - Falcons** in Preview. Check the picture, then click **Cut**.
3. To show Morgan instead, click **Scene: main** on Morgan's Screen card. The last screen selected supplies both picture and game sound.
4. To return to Alex, **Ctrl-click** Alex's highlighted **Scene: main** button or **Cmd-click** on Mac. A plain click on a highlighted button removes that feed.

<figure><img src="../.gitbook/assets/esports/director-scenes.png" alt="Alex's Screen card on the left with Scene: main selected and Mic card on the right with Scene: comms selected"><figcaption><p>On the left, Scene: main selects Alex's screen. On the right, Scene: comms selects Alex's mic for the optional listen-in in step 6.</p></figcaption></figure>

**Blank picture?** Check that the correct OBS collection is active and the team's Game source is loaded. The named scene buttons appear when the corresponding Browser Sources connect. If a button is missing, refresh that Browser Source in OBS with the director open. Use **Scene: main** on a **Screen** card. **Add to scene 1** controls a different scene.

## 5. Send the program back to casters

The casters need the live picture and game sound without an echo of their own voices. Use OBS Virtual Camera for the picture and a [virtual audio cable](share-obs-audio-with-vdo-ninja.md) for sound. The device names below are for VB-CABLE on Windows.

1. In OBS, click the gear beside **Start Virtual Camera**, choose **Program (Default)** and start the camera.
2. In **Settings > Audio > Advanced**, set **Monitoring Device** to **CABLE Input**. Open the OBS mixer's **Advanced Audio Properties**. Enable monitoring for game sources (**Monitor and Output** in older versions). Keep **Caster voices** unmuted with **Monitor Off**.
3. In the **Casters** director, enable the director's camera and microphone. Select **OBS Virtual Camera** for video and **CABLE Output** for audio. Click **Start**.
4. Click **Scene: casters** on each caster's mic card. Check that **Caster voices** moves in the OBS mixer when they talk.

<figure><img src="../.gitbook/assets/obs-audio-guides/vdo-camera-and-audio.png" alt="VDO.Ninja device selection with OBS Virtual Camera and CABLE Output" width="462"><figcaption><p>OBS sends sound into CABLE Input. The caster director takes it from CABLE Output.</p></figcaption></figure>

## 6. Listen in on one team

1. In the OBS mixer, check that **T1 Comms** is muted with monitoring off. In the Falcons director, click **Scene: comms** on the **Mic** cards you want to hear.
2. Unmute **T1 Comms** in the OBS mixer to put those voices on air. Enable monitoring for that source if the casters should hear them too.
3. **To end the listen-in, mute T1 Comms and turn its monitoring off.** Then remove the mics from **Scene: comms**. Cutting to another team leaves the shared **Voices** scene active.

Before going live, record a short rehearsal. Switch between two players, cut to an observer, start and stop a listen-in, then play it back. Check for one game soundtrack, continuous commentary and silence from the team after the listen-in ends. Have a caster confirm they hear the game without their own voice coming back.
