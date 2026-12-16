---
description: Permission denied when trying to access the camera or microphone
---

# Enable Camera / Microphone permissions

Once camera or microphone access has been denied, often accidentally, the browser may not let VDO.Ninja ask for it again. In that case, you'll need to manually change the permission or use a different browser. How to change the permission depends on the browser and operating system.

### _**How to change a site's camera & microphone permissions**_

**Desktop** - [Chrome](#chrome-desktop) · [Firefox](#firefox-desktop) · [Edge](#microsoft-edge) · [Safari](#safari-on-mac) · [Brave, Opera and Vivaldi](#vivaldi-brave-opera)

**Mobile** - [Chrome on Android](#android-chrome-browser) · [Firefox on Android](#firefox-mobile) · [iPhone and iPad](#ios)

### **Chrome Desktop**

1. Open VDO.Ninja in Chrome and click the sliders to the left of the web address.
2. Turn on **Camera** or **Microphone**, or click **Reset permissions** to have Chrome ask again. Reload the page and select **Allow** if prompted.

<figure><img src="../.gitbook/assets/permissions-chrome-desktop.png" alt="Chrome with the sliders circled beside vdo.ninja and an arrow pointing to Reset permissions"><figcaption></figcaption></figure>

If you don't see **Reset permissions**, you can also [change the site permissions in Chrome settings](https://support.google.com/chrome/answer/2693767?hl=en).

1. At the top right, click **More** → **Settings**.
2. Click **Privacy and security** → **Site settings** → **Camera** or **Microphone**.
3. Under **Not allowed**, select **vdo.ninja** and change the permission to **Allow**. To remove a saved exception, click **Delete** beside the site.

Older versions of Chrome use the padlock circled below instead of the sliders.

![](<../.gitbook/assets/image (2) (1) (3).png>)

If you still have issues, try a different browser such as Firefox.

### **Firefox Desktop**

1. With VDO.Ninja open, click the permissions icon to the left of the web address.
2. Click the **X** next to **Blocked** or **Blocked Temporarily** for each device you want to use. Reload the page and click **Allow** when asked.

<figure><img src="../.gitbook/assets/permissions-firefox-desktop.png" alt="Firefox with the permissions icon circled and arrows pointing to the X beside each blocked device"><figcaption></figcaption></figure>

[How to manage your camera and microphone permissions in Firefox](https://support.mozilla.org/en-US/kb/how-manage-your-camera-and-microphone-permissions)

### **Android - Chrome Browser**

1. On your Android device, open the Chrome app.
2. Tap **More** (three dots) → **Settings**.
3. Tap **Site settings**.
4. Tap **Microphone** or **Camera**.
5. Make sure sites can ask for access. If you see **vdo.ninja** under **Blocked**, tap it and select **Allow**.

To check [Android's app permissions](https://support.google.com/android/answer/9431959?hl=en), open your phone's **Settings** → **Apps** → **Chrome**.

1. Tap **Permissions**.
2. Tap **Camera** or **Microphone**.
3. Select **Allow only while using the app**. Repeat for the other device if needed.

<figure><img src="../.gitbook/assets/permissions-chrome-android.png" alt="Android Settings showing Chrome's App info, Permissions and Camera permission screens, with numbered arrows"><figcaption></figcaption></figure>

**If you're using a Chrome device at work or school**, your network administrator can set camera and microphone settings for you. In that case, you can't change them here. [Learn about using a managed Chrome device](https://support.google.com/chromebook/answer/1331549).

### **Firefox Mobile**

In Firefox for Android, go to **Settings** → **Site settings** → **Exceptions** → **vdo.ninja** and allow access to the camera and microphone.

If Firefox still can't access the camera or microphone, open your phone's **Settings** → **Apps** → **Firefox**.

1. Tap **Permissions**.
2. Tap **Camera** or **Microphone**.
3. Select **Allow only while using the app**.

<figure><img src="../.gitbook/assets/permissions-firefox-android.png" alt="Android Settings showing Firefox's App info, Permissions and Camera permission screens, with numbered arrows"><figcaption></figcaption></figure>

If Firefox still won't ask for permission, try opening the link in a private tab or another browser. On an iPhone or iPad, see [iOS](#ios).

### Vivaldi / Brave / Opera

Try the same steps as for [Chrome](#chrome-desktop). If that fails, check whether VDO.Ninja is being loaded in an iframe.

In the case of [invite.cam](https://invite.cam/) for example, which loads VDO.Ninja via an IFrame, you may need to give microphone and camera permissions to both the invite.cam and VDO.Ninja domains.

You can visit [invite.cam](https://invite.cam/) and [vdo.ninja](https://vdo.ninja/), and for each domain, ensure the microphone and camera permissions are set to allow.

### **iOS**

Open your VDO.Ninja link in **Safari** on your iPhone or iPad.

1. Tap the **Page Menu** beside the web address.
2. Scroll down and tap **Website Settings**. On iOS 26, tap the **three dots** next to the text size controls, then scroll down to **Website Settings for vdo.ninja**.
3. Tap **Camera** or **Microphone**.
4. Choose **Allow**. If you don't see it, swipe up in the settings panel.

Repeat for the other device if needed, then close the menu and reload the page.

<figure><img src="../.gitbook/assets/permissions-safari-page-menu.png" alt="Safari on iOS 27 with the Page Menu circled beside vdo.ninja and an arrow pointing to Website Settings" width="560"><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/permissions-safari-camera-mic.png" alt="Settings for vdo.ninja on iOS 27 with arrows pointing to Camera, Microphone and Allow" width="560"><figcaption></figcaption></figure>

<details>

<summary>Show iOS 26 screenshots (three-dot menu)</summary>

<figure><img src="../.gitbook/assets/permissions-safari-26-page-menu.png" alt="Safari on iOS 26 with the Page Menu circled beside vdo.ninja and the three dots circled next to the text size controls" width="560"><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/permissions-safari-26-camera-mic.png" alt="Website Settings on iOS 26 with arrows pointing to the Camera and Microphone settings and the Allow option" width="560"><figcaption></figcaption></figure>

</details>

If you're using Chrome or Firefox, go to **Settings** → **Privacy & Security** → **Camera** or **Microphone** and turn on your browser if listed.

[Apple's guide to camera and microphone permissions in Safari](https://support.apple.com/guide/iphone/browse-the-web-privately-iphb01fc3c85/ios)

If the issue persists, fully close Safari and try again. Sometimes updating your version of iOS and restarting can help solve issues with camera permissions as well.

### IFrame permissions not provided

If VDO.Ninja works directly but not when embedded on another site, the site owner may need to add `allow="camera; microphone"` to the iframe.

{% content-ref url="../guides/iframe-api-documentation.md" %}
[iframe-api-documentation.md](../guides/iframe-api-documentation.md)
{% endcontent-ref %}

### Try safe mode

If you've already allowed access but the camera still won't start, try adding [`&safemode`](../newly-added-parameters/and-safemode.md) to your invite link to use the default camera and microphone settings.

To join without a camera or microphone, add [`&videodevice=0`](../source-settings/videodevice.md)[`&audiodevice=0`](../source-settings/audiodevice.md). Neither option changes your browser permissions.

If safe mode works, you can go to the VDO.Ninja gear icon (settings), click on **User**, and then clear the local storage. This removes your saved VDO.Ninja settings but won't reset browser permissions. Refresh the page and try again.

### Microsoft Edge

Open **Settings** → **Privacy, search, and services** → **Site permissions** → **All sites**. Select **vdo.ninja** and set **Camera** or **Microphone** to **Allow**.

### Safari on Mac

With VDO.Ninja open, choose **Safari** → **Settings** → **Websites**. Select **Camera** or **Microphone** and choose **Allow** next to **vdo.ninja**.

### If you're still not getting a permission prompt

If the site already has permission, check whether your computer allows the browser to use the camera or microphone.

* **Windows 11** - Open **Settings** → **Privacy & security** → **Camera** or **Microphone**. Check that access is on for the device, apps and desktop apps. On Windows 10, look under **Privacy**.
* **Mac** - Open **System Settings** → **Privacy & Security** → **Camera** or **Microphone** and turn on your browser if listed. Quit and reopen it if prompted.

Reload your original VDO.Ninja link and select **Allow** if prompted.
