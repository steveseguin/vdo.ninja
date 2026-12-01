---
description: Can't load camera from local webserver issues and how to resolve them.
---

# Can't load camera from non-SSL host

Browsers require a secure context for camera and microphone access. For a local test on the same computer, open the site on `localhost`.

```sh
git clone https://github.com/steveseguin/vdo.ninja.git
cd vdo.ninja
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000/` on that computer and allow camera and microphone access.

To connect a phone or another computer over the LAN, serve the site over HTTPS with a certificate the device trusts for that hostname. On the phone, `localhost` points to the phone itself. An ordinary HTTP URL such as `http://192.168.1.15:8000/` cannot request the camera. [Browser requirements for media capture](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).

If participants open VDO.Ninja on different hostnames, use the same deployment salt on their links so they can find the same streams. For example, adding `&salt=vdo.ninja` to every link selects the official site salt. [How domain isolation works](../help/privacy-and-security-details.md).
