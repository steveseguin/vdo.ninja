---
description: Defines the link to be treated like a scene
---

# \&scene

Viewer-Side Option! ([`&room`](../../general-settings/room.md))

## Aliases

* `&scn`

## Options

Example: `&scene=2` or `&scene=choosethename`

| Value                   | Description                                             |
| ----------------------- | ------------------------------------------------------- |
| `0` or no value | Automatically includes all guests |
| A positive number or a name | Starts empty by default. The director chooses which guests to add |

## Details

{% hint style="info" %}
Must be used in conjunction with the [`&room`](../../general-settings/room.md) parameter.&#x20;
{% endhint %}

By adding `&scene` to a room URL, it tells VDO.Ninja that this is no [`&push`](../../source-settings/push.md) connection.

`&scene=0` by default has all videos in the room automatically added to the scene. They cannot be removed.

* To use `&scene=1`, open the scene link in OBS and click **Add to Scene 1** on a guest's card in the director's room. Click the highlighted button to remove the guest.\
  ![](<../../.gitbook/assets/image (106) (1).png>)
* Other numbered scenes, such as `&scene=2`, and named scenes, such as `&scene=backstage`, have their own selections. Open a named scene link to make its button appear in the director's room.\
  <img src="../../.gitbook/assets/image (1) (2) (1) (1) (2).png" alt="Numbered scene buttons in the director's room" data-size="original">
* To show a specific feed every time, specify it with [`&view`](view.md) in the scene link. The director's **Add to Scene** and **Remove** buttons do not change the selection in a fixed view or solo link.
* The director can also adjust the volume or mute a guest in the scene.
* In [v18](../../releases/v18/), you can create custom scenes, as per the video below.

If the director refreshes, an open scene can keep showing a guest even though their button loses its highlight. To recover manual selections, put [`&scenerestore`](../mixer-scene-parameters/and-scenerestore.md) on the main director link before assigning guests.

### Let guests auto-join scenes

Manual scene selection is the default. To accept guest requests, open the **director link** with `&openscene` (alias `&openscenes`). Put `&joinscene=1` on the **guest link**. For multiple scenes, list each one once, as in `&joinscenes=1,2`.

For example, open `https://vdo.ninja/?director=MyShow&openscene`, then have the guest join with `https://vdo.ninja/?room=MyShow&joinscene=1`. If using a named scene, open its output first so its button is available when the guest joins. To keep selection entirely with the directors, omit `&openscene` from the director link.

{% embed url="https://www.youtube.com/embed/axgIqPcHExQ" %}

### Optimize scene performance using \&optimize=0&#x20;

To defer a guest's connection to a manual scene until you first add them, put [`&optimize=0`](../video-bitrate-parameters/optimize.md) on the scene URL. This saves resources when you use several scenes, with a short delay the first time you add a guest.

## Related

{% content-ref url="../../general-settings/room.md" %}
[room.md](../../general-settings/room.md)
{% endcontent-ref %}

{% content-ref url="../mixer-scene-parameters/and-solo.md" %}
[and-solo.md](../mixer-scene-parameters/and-solo.md)
{% endcontent-ref %}

{% content-ref url="../video-bitrate-parameters/optimize.md" %}
[optimize.md](../video-bitrate-parameters/optimize.md)
{% endcontent-ref %}
