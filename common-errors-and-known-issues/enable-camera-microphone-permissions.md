---
description: Permission denied when trying to access the camera or microphone
---

# Enable Camera / Microphone permissions

If you accidentally blocked the camera or microphone, reload VDO.Ninja and click **Allow** if asked. If your browser doesn't ask again, follow the steps below.

### _**How to change a site's camera & microphone permissions**_

[Android Chrome](#android-chrome-browser) · [iPhone and iPad](#ios) · [Chrome Desktop](#chrome-desktop) · [Firefox Desktop](#firefox-desktop) · [Firefox Mobile](#firefox-mobile)

### **Android - Chrome Browser**

1. On your Android device, open the Chrome app.
2. Tap **More** (three dots) -> **Settings** -> **Site settings**.
3. Tap **Microphone** or **Camera** and make sure sites can ask for access.
4. If **vdo.ninja** is under **Blocked**, tap it and select **Allow**. Reload VDO.Ninja.

**If Chrome still can't access your camera or microphone**, open [Android's app permissions](https://support.google.com/android/answer/9431959?hl=en) under **Settings** -> **Apps** -> **Chrome** -> **Permissions**. Tap **Camera** or **Microphone** and select **Allow only while using the app**.

<figure><img src="../.gitbook/assets/android-app-permissions.png" alt="Camera and Microphone under Not allowed in Android's app permissions" width="320"><figcaption></figcaption></figure>

**If you're using a Chrome device at work or school**, your network administrator can set camera and microphone settings for you. In that case, you can't change them here. [Learn about using a managed Chrome device](https://support.google.com/chromebook/answer/1331549).

### **Chrome Desktop**

1. With VDO.Ninja open, click the sliders icon <img src="../.gitbook/assets/chrome-site-controls.png" alt="Site controls" data-size="line"> to the left of the web address.
2. Turn on **Camera** or **Microphone**. If you don't see them, click **Site settings** and change the permission to **Allow**.
3. Reload VDO.Ninja.

<figure><img src="../.gitbook/assets/chrome-permissions.png" alt="Camera and Microphone set to Allow in Chrome's site settings" width="520"><figcaption></figcaption></figure>

If you still have issues, try a different browser, such as Firefox.

### **Firefox Desktop**

1. With VDO.Ninja open, click the permissions icon <img src="../.gitbook/assets/firefox-blocked.png" alt="Blocked camera and microphone" data-size="line"> in the address bar.
2. Click the **X** next to **Blocked** or **Blocked Temporarily** for the camera or microphone.
3. Reload VDO.Ninja and click **Allow** when asked.

<figure><img src="../.gitbook/assets/firefox-permissions.png" alt="Firefox shows an X beside each blocked permission" width="420"><figcaption></figcaption></figure>

If you don't see the icon, you can also [change the permissions in Firefox settings](https://support.mozilla.org/en-US/kb/how-manage-your-camera-and-microphone-permissions).

### **Firefox Mobile**

On Android, go to **Settings** -> **Site settings** -> **Exceptions** -> **vdo.ninja** in Firefox and allow access to the camera and microphone.

If they're still blocked, check **Settings** -> **Apps** -> **Firefox** -> **Permissions** on your phone.

On an iPhone or iPad, go to **Settings** -> **Privacy & Security** -> **Camera** or **Microphone** and turn on **Firefox** if listed.

### Vivaldi / Brave / Opera

You can try following the same steps needed for Chrome above, however if that fails, ensure VDO.Ninja is not being loaded via an IFrame.

In the case of [invite.cam](https://invite.cam/) for example, which loads VDO.Ninja via an IFrame, you may need to give microphone and camera permissions to both the invite.cam and VDO.Ninja domains.

You can visit [invite.cam](https://invite.cam/) and [vdo.ninja](https://vdo.ninja/), and for each domain, ensure the microphone and camera permissions are set to allow.

### **iOS**

1. On your iPhone or iPad, open VDO.Ninja in Safari.
2. Tap the **Page Menu** <img src="../.gitbook/assets/safari-page-menu.png" alt="Page Menu" data-size="line"> beside the web address, then **Website Settings** (or **...** on older versions).
3. Set **Camera** or **Microphone** to **Allow**, then reload VDO.Ninja.

If the issue persists, fully close Safari and try again. Sometimes updating your version of iOS and restarting can help solve issues with camera permissions as well.

### IFrame permissions not provided

If embedding VDO.Ninja into a site as an IFrame, you'll not be allowed access to camera or microphones unless that IFRAME-element has allowed said permissions.\
\
See the documentation for more details

{% content-ref url="../guides/iframe-api-documentation.md" %}
[iframe-api-documentation.md](../guides/iframe-api-documentation.md)
{% endcontent-ref %}

### Try safe mode

Adding [`&safemode`](../newly-added-parameters/and-safemode.md) or [`&videodevice=0`](../source-settings/videodevice.md)[`&audiodevice=0`](../source-settings/audiodevice.md) to the [https://vdo.ninja/](https://vdo.ninja/) link can either try the camera in safe mode or disable the camera/microphone completely.

In either mode, you might be able to bypass the initial camera selection page, or start the system with the default camera settings.

If safe mode works, you can clear your saved VDO.Ninja settings under the gear icon -> **User**. This won't reset your browser's camera or microphone permissions.
