# VDO.Ninja Examples

Open the [example gallery](index.html) to try a layout, overlay, integration or control. Search by keyword or filename, or switch to list view to scan the files. Select `</>` to read an example's HTML without starting it.

- [Feed comparison](compare.html) lets you drag a divider between two silent views. Paste two viewer links or stream IDs. To compare quality settings, use the same feed with a different `&videobitrate` in each link. This opens two viewer connections.
- [Show countdown](countdown.html) creates a transparent OBS Browser Source. Set the duration, click **Start countdown** and copy the link. The link stores the finish time, so refreshing keeps the countdown in sync. Copy a new link each time you restart.

## Licensing

The [MIT license](LICENSE) covers original example code that Steve Seguin owns or is authorized to sublicense. Third-party components retain their own copyrights and licenses; the example-code license does not replace their notices or relicense VDO.Ninja core, external assets, or hosted services.

- `360.html` and `360.js` are original MIT example code using the local A-Frame library; preserve its [A-Frame and bundled component notices](../thirdparty/aframe.min.js.LICENSE).
- The WebXR AR sender and receiver use local [Three.js 0.160.0](../thirdparty/three/README.md); preserve its [MIT notice](../thirdparty/three/LICENSE).
- `gtamap.html` uses locally bundled [Leaflet 1.9.4](../thirdparty/leaflet/README.md); preserve its [BSD-2-Clause notice](../thirdparty/leaflet/LICENSE). Map tiles still come from CARTO; the example retains its CARTO and OpenStreetMap credits.
- `midi.html` uses the locally bundled [WebMidi.js 3.0.1](../thirdparty/webmidi3.js); preserve its [Apache-2.0 and bundled dependency notices](../thirdparty/webmidi3.js.LICENSE).
- [`nes.min.css`](nes.min.css): [NES.css, Bootstrap Reboot, and Normalize.css license notices](nes.min.css.LICENSE).
- [`obs_remote/thirdparty/obs-websocket.min.js`](obs_remote/thirdparty/obs-websocket.min.js): [OBS WebSocket JavaScript library license notice](obs_remote/thirdparty/obs-websocket.min.js.LICENSE).

Keep these notices with the corresponding libraries when copying or redistributing them. Dependencies loaded from external URLs remain subject to their own licenses and service terms.

## 360-degree viewer

Open [360.html](360.html) and enter a VDO.Ninja stream ID, or open a local equirectangular photo/video. For a direct live view, use `360.html?view=STREAM_ID` (with `password` if needed). The older `/360.html` address forwards here and preserves URL parameters.

Drag or use arrow keys to look around, scroll or use +/− to zoom, and use Reset view to recenter. Local videos have playback and sound controls. The A-Frame headset button is available where WebXR is supported. Live viewing uses the existing iframe frame API and requires HTTPS/localhost and video-frame processing support; local files do not connect to a VDO.Ninja session and are not uploaded.
