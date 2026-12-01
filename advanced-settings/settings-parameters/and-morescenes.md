---
description: Reference for the &morescenes URL parameter in VDO.Ninja including behavior examples and related options.
---

# &morescenes

#### **Description**

Adds additional numbered scene buttons beyond the default 8 scenes in the director's control room.

#### **Director-Side Option**

This parameter extends the number of scene selection buttons available to the director.

#### **Usage**

* **`&morescenes=12`** - Shows 12 scene buttons (1-12)
* **`&morescenes=16`** - Shows 16 scene buttons (1-16)
* **`&morescenes=20`** - Shows 20 scene buttons (1-20)

#### **Examples**

```
https://vdo.ninja/?room=roomname&director&morescenes=12
https://vdo.ninja/?room=roomname&director&morescenes=16
```

#### **Details**

* Default without parameter: 8 scene buttons
* Bare `&morescenes`: 16 buttons. A value below 9 keeps the standard 8 buttons.
* Maximum practical limit depends on screen size and UI layout
* Scene buttons appear in the director's control interface
* Each scene can have different guests/layouts assigned

#### **Visual Example**

When `&morescenes=12` is used, the director will see:

![Scene buttons 1-12 in the director interface](<../../.gitbook/assets/image (1) (1) (1) (1) (1) (1) (1) (1).png>)

#### **Notes**

* Useful for productions with many different scene configurations
* Use the corresponding numbered scene URL in OBS. To recover manual assignments after a director refresh, enable [`&scenerestore`](../mixer-scene-parameters/and-scenerestore.md) before assigning guests.

#### **Related Parameters**

* [`&scene`](../../advanced-settings/view-parameters/scene.md) - Specifies which scene to view
* [`&director`](../../viewers-settings/director.md) - Enables director mode
* [`&layouts`](../director-parameters/and-layouts.md) - Pre-configures scene layouts