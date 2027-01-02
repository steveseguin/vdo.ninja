---
description: Invite players, preview gameplay, copy individual feeds into OBS and use a VDO.Ninja director alongside Versus.cam.
---

# Versus.cam

Use [Versus.cam](https://versus.cam/) in Chrome or Edge to watch remote players and add individual feeds to OBS. You can keep the VDO.Ninja director open alongside it.

**Running a tournament?** Start with the [tournament guide](../guides/esports-tournament.md) if you want team voice chat, observer switching or one OBS game source per team.

## Open a room and invite players

1. Enter a unique **Room name** and **Password**, or use **Generate** for each. For an existing VDO.Ninja room, enter its exact name and password.
2. Click **Open room**. Choose **Copy invite link** and send the link privately to each player. If you set a password, use **Copy password** and send it separately.
3. Ask each player to open the link in Chrome or Edge, enter a recognizable name, choose screen sharing and select their game window. Have them share game audio if available and leave their microphone off. Check that voice chat stays out of the game feed.

<figure><img src="../.gitbook/assets/esports/versus-open.png" alt="Versus.cam welcome screen with room name, password, Open room, Import tournament setup and Multiple rooms" width="445"><figcaption><p>Use Open room for one match. If you already have a private setup file, choose Import tournament setup.</p></figcaption></figure>

## Add a player's feed to OBS

1. Find the player's name above their preview. Click **Copy link** under that preview.
2. In OBS, choose **Sources > + > Browser**, name the source after the player and paste the link into **URL**.
3. For a full HD scene, set **Width** to **1920** and **Height** to **1080**. Enable **Control audio via OBS** to mix the game sound in OBS. Click **OK** and check the picture and audio meter.

<figure><img src="../.gitbook/assets/esports/versus-room.png" alt="Two sample feeds with Graph and Copy link below each preview and Copy invite link in the room toolbar"><figcaption><p>Copy invite link is for players joining the room. Copy link under Alex's preview gives OBS just Alex's feed.</p></figcaption></figure>

Repeat for each feed you want to control separately. Keep OBS links private. **Open director** lets you manage the same room from VDO.Ninja. A solo link always follows its player. For a feed that changes when you select a different player, use a [switchable team scene](../guides/esports-tournament.md).

## Monitor the match

* **Graph** shows bitrate over time. Orange or red indicates packet loss. If there are several viewers, select one to check its connection. If you see **Waiting for stats**, open the view link in OBS first.
* Click the bitrate or resolution below a preview to request a change for that output. The sender needs [remote control](../general-settings/remote.md) enabled. The standard **Copy invite link** includes it.
* **+ Stream** takes a stream ID. For a link ending in `?view=AlexGame`, enter `AlexGame`. The stream and room must use the same password.
* **Chat** shows or hides text messages for this room.

## Work with multiple rooms

Choose **Multiple rooms**, enter the first room's details and click **Add room**. Use **+ Room** for each additional room. If you used [Tournament setup](https://vdo.ninja/examples/tournament.html), choose **Import tournament setup** and select the file ending in `-private-setup.json` instead.

Select a tab to start monitoring that room. Switching tabs keeps open monitors connected. Use **Rooms** if the tabs don't fit. To disconnect a monitor, select it, click **x** and confirm.

## Optional Game Capture invites

For a player who needs to capture one application's audio, choose **Game Capture** in a manual room. Use **New ID** for each additional player. With an imported roster, choose **Links** beside the player's name.

<figure><img src="../.gitbook/assets/esports/versus-links.png" alt="Alex's Links dialog with browser links, Copy app invite and the separate producer-only Copy OBS link" width="445"><figcaption><p>Send the app invite to the player. Keep the producer's OBS link for your own Browser Source.</p></figcaption></figure>

Choose **Copy app invite** and send the instructions privately. The imported player invite also includes their team chat link. Use **Copy OBS link** for a dedicated Browser Source. These app invites use a separate feed. For director switching in the tournament's game scene, send the browser invite.

[How to use Game Capture](../guides/using-game-capture-with-vdo.ninja.md)

## Earlier versions

{% embed url="https://youtu.be/I12ASNWHPPI" %}
[https://youtu.be/I12ASNWHPPI](https://youtu.be/I12ASNWHPPI)
{% endembed %}

[Versus.cam updates](../updates/updates-versus.cam.md)
