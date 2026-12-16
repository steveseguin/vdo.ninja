---
description: Permission denied when trying to access the camera or microphone
---

# Enable Camera / Microphone permissions

Once camera or microphone access has been denied, often accidentally, the browser may not let VDO.Ninja ask for it again. In that case, you'll need to manually change the permission or use a different browser. How to change the permission depends on the browser and operating system.

I've provided links to some guides. If these guides are helpful for you, I'll offer a guide in [VDO.Ninja](https://vdo.ninja/) to help future users when I detect permissions have been denied.

### _**How to change a site's camera & microphone permissions**_

[Google's guide to camera and microphone permissions in Chrome](https://support.google.com/chrome/answer/2693767?hl=en)

### **Android - Chrome Browser**

1. On your Android device, open the Chrome app
2. To the right of the address bar, tap More -> Settings
3. Tap Site Settings
4. Tap Microphone or Camera
5. Make sure sites can ask for access. If you see **vdo.ninja** under **Blocked**, tap it and select **Allow**.

**If you've turned off camera or microphone access on your device**, you can [control your app permissions on Android](https://support.google.com/googleplay/answer/6270602?hl=en).

**If you're using a Chrome device at work or school**, your network administrator can set camera and microphone settings for you. In that case, you can't change them here. [Learn about using a managed Chrome device](https://support.google.com/chromebook/answer/1331549).

### **Chrome Desktop**

1. Open Chrome
2. At the top right, click More -> Settings
3. Click Privacy and security -> Site settings -> Camera or Microphone
4. Select your default setting or review your blocked and allowed sites.
   * To remove an existing exception or permission, click **Delete** to the right of the site.
   * To allow a site that you already blocked, select the site's name under **Not allowed** and change the camera or microphone permission to **Allow**.

If you still have issues, try a different browser such as Firefox.

![](<../.gitbook/assets/image (2) (1) (3).png>)

Newer versions of Chrome show a sliders icon in place of the padlock circled above.

### **Firefox Desktop**

[How to manage your camera and microphone permissions in Firefox](https://support.mozilla.org/en-US/kb/how-manage-your-camera-and-microphone-permissions)

### **Firefox Mobile**

In Firefox for Android, go to **Settings** -> **Site settings** -> **Exceptions** -> **vdo.ninja** and allow access to the camera and microphone.

If Firefox Mobile still gives you issues afterwards, try a private tab, try a different browser, or fully restart the device.

### Vivaldi / Brave / Opera

You can try following the same steps needed for Chrome above, however if that fails, ensure VDO.Ninja is not being loaded via an IFrame.

In the case of [invite.cam](https://invite.cam/) for example, which loads VDO.Ninja via an IFrame, you may need to give microphone and camera permissions to both the invite.cam and VDO.Ninja domains.

You can visit [invite.cam](https://invite.cam/) and [vdo.ninja](https://vdo.ninja/), and for each domain, ensure the microphone and camera permissions are set to allow.

### **iOS**

[Apple's guide to camera and microphone permissions in Safari](https://support.apple.com/guide/iphone/browse-the-web-privately-iphb01fc3c85/ios)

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

If you are able to start the session in this mode, you can go to the VDO.Ninja gear icon (settings), click on **User**, and then clear the local storage. This removes your saved VDO.Ninja settings but won't reset browser permissions. Refresh the page and try again.

### If you're still not getting a permission prompt

* In **Chrome on desktop**, open VDO.Ninja and click the sliders to the left of the web address -> **Reset permissions**.
* In **Firefox on desktop**, click the permissions icon to the left of the web address. Click the **X** next to **Blocked** or **Blocked Temporarily** for the camera or microphone.
* In **Safari on iPhone or iPad**, tap the **Page Menu** beside the web address, then **Website Settings** (or **...** on older versions). Set **Camera** or **Microphone** to **Allow**.
* On **Android**, open your phone's **Settings** -> **Apps** -> **Chrome** or **Firefox** -> **Permissions**. Tap **Camera** or **Microphone** and select **Allow only while using the app**.

Reload your original VDO.Ninja link and select **Allow** if prompted.
