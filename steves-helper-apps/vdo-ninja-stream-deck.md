---
description: Set up Stream Deck keys and dials to control a VDO.Ninja room.
---

# VDO.Ninja for Stream Deck

Use Stream Deck keys to select a guest, mute their microphone, or add them to a scene. A Stream Deck + dial can adjust guest volume or move a supported PTZ camera.

## Connect your room

1. Install Stream Deck 6.9 or later on Windows 10+ or macOS 12+. [Download the VDO.Ninja plugin](https://github.com/steveseguin/vdo-streamdeck/releases/latest) and double-click the `.streamDeckPlugin` file.
2. In the Stream Deck app, drag **Connection Status** onto an empty key and click **Generate secure key** in its settings.
3. Leave **Director mixer room** selected, enter your room name, and click **Open VDO.Ninja**. Keep that tab open.
4. Click **Test connection**. When it says **VDO.Ninja page answered**, add a **Guest Command** key and choose the guest and command you want.

For one set of controls that follows different guests, add a **Select Guest** key and set your **Guest Command** and **Guest Scene** keys to **Selected guest**. All actions use the same connection across your profiles. Keep the connection key, generated link, and QR code private.

For screenshots and examples of guest selection, mixer layouts, and dials, see the [full setup guide](https://github.com/steveseguin/vdo-streamdeck/blob/main/docs/getting-started.md).
