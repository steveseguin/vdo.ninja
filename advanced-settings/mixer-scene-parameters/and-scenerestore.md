---
description: Restore manual guest scene selections after a director refresh or guest reconnect.
---

# \&scenerestore

Director Option! ([`&director`](../../viewers-settings/director.md), [`&room`](../../general-settings/room.md))

## Details

Open the main director link with `&scenerestore` **before adding guests to scenes**.

```
https://vdo.ninja/?director=ROOMNAME&scenerestore
```

Add the guest to a scene as usual. The main director's browser saves the selection for that room. The guest's browser supplies an identifier so the director can recognize the returning feed. Only the director link needs the option.

* **If you refresh the director tab**, use the same link and browser profile. Once you regain main director control and reconnect to the guest, VDO.Ninja reapplies the saved selection and highlights the scene button again. Without this option, an open scene can keep showing the guest while the refreshed director page shows the button as unselected.
* **If the guest disconnects**, have them rejoin the same room with the same stream ID and browser profile. A returning guest who is in the queue must be activated before the saved selection is reapplied. If the guest shares a screen alongside their camera, re-add the separate screen-share tile manually if needed.

Saved selections expire 15 minutes after their last renewal. The main director renews them while the guest remains connected and assigned. Removing a guest from a scene clears that selection. Using the main director's **Hangup** control for that guest or denying the guest at the approval prompt clears their saved selections.

## Related

{% content-ref url="../view-parameters/scene.md" %}
[scene.md](../view-parameters/scene.md)
{% endcontent-ref %}

{% content-ref url="scenetype.md" %}
[scenetype.md](scenetype.md)
{% endcontent-ref %}

{% content-ref url="../../guides/how-to-get-permanent-links.md" %}
[how-to-get-permanent-links.md](../../guides/how-to-get-permanent-links.md)
{% endcontent-ref %}
