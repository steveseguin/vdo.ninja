---
description: General information about group rooms and how they work.
---

# Common questions re: Rooms

For a more in-depth guide on how to setup a group chat room, [please see this getting started guide.](https://docs.vdo.ninja/getting-started/rooms)\
\
The group chat feature in VDO.Ninja creates a virtual room where multiple devices can connect to share audio and video. It offers echo-cancellation and text-chat support as well, along with an easy to use screen share function.

Each room has a main director, whom can manage the guests from the control room, easily accessing individual sources for integration into OBS.  Only one main director can exist in a room at a time, however that main director can invite co-directors.

* Guests have their own link to join the chat room. They will be able to see all of those in the chatroom, including themselves. Settings to restrict what sources each group member can see or hear are also available.&#x20;
* Guests by default will be assigned a random stream ID each time they re-join a room with the invite link provided to them. This stream ID can be made permanent though if the invite link given to the guest specifies the stream ID in the URL using the `&push` parameter.  For more information on this, see [https://docs.vdo.ninja/guides/how-to-get-permanent-links](https://docs.vdo.ninja/guides/how-to-get-permanent-links).<br>
* The 'director' will be able to view the chat room, without joining it themselves, and they will have controls provided that will let them modify aspects of how the room shows up in their OBS.&#x20;
  * For example, directors will be able to mute a guest's audio or remove the guest from a scene.
* The director will be provided isolated direct links to each of those video streams in the group room, allowing for fine-grain mixing control in OBS. These are called "solo links" in the director's room.<br>
* Text-chat is available to those in the group chat. You can upload files to other guests in the room, pop out the chat, and see certain events listed in the chat feed. The chat is peer to peer based, so it does not go through a server and is end-to-end encrypted by default.<br>
* A room password protects the initial signaling exchange and changes the identifiers used to find the room and streams. WebRTC encrypts the peer connection even without a room password. Enter the password when prompted to keep it out of shared links and web request logs. [Room privacy](privacy-and-security-details.md).
* Stream IDs are not unique to a room, but are global.  Using a password however "salts" the stream ID, and also the room name, so if you are intending to use a basic stream ID, such as "guest\_1", then adding a password to your room would make it highly unlikely that you'd ever have a collision with someone else using the same stream ID value.<br>
* Guests present in the Group Chat room will see and hear all other present guests video/audio streams; by default anyways. There are ways to change this, both via invite-link options, but also via having a guest be assigned to a group; an option the director has.<br>
* The video quality of those in a group room will appear low to guests, but this is to ensure more bandwidth and CPU resources are made available for the OBS's access to the stream. You can increase the quality, but with potentially detrimental results.
* A room's director can set an admission limit. In a full mesh, each additional guest also increases the bandwidth and processing required by existing guests. [Room capacity](../advanced-settings/director-parameters/and-roomcap.md).
  * For larger rooms, using `&broadcast` mode or `&meshcast` may be needed to avoid overloading the CPU or network of you and/or your guests
* Group rooms cease to exist when everyone leaves a room. Settings for a room are stored client-side, in your URL parameters or browser cache/storage, so when everyone closes their browser or leaves the room, the room ceases to exist.

Using OBS VirtualCam (or the Mac equivalent), you can let your guests view the live OBS program feed. In this case, each guest only needs to view one video stream, the main mixed OBS stream, freeing up group resources to allow for even larger group rooms. This is usually called [`&broadcast`](../advanced-settings/view-parameters/broadcast.md) mode.

{% embed url="https://www.youtube.com/watch?v=m1cIT1kdlEo" %}
