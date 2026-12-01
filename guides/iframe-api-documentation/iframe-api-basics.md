---
description: 'Understanding the VDO.Ninja IFRAME API: Detecting User Joins and Disconnects'
---

# IFRAME API Basics

The VDO.Ninja IFRAME API allows websites to embed and interact with VDO.Ninja streams. One of the most useful features is the ability to detect when users join or disconnect from your stream through event messaging. This guide will explain how to implement this functionality in your own projects.

### How the IFRAME API Works

VDO.Ninja's IFRAME API uses the browser's `postMessage` API to communicate between your parent website and the embedded VDO.Ninja iframe. This allows you to:

1. Send commands to control the VDO.Ninja instance
2. Receive events and data from the VDO.Ninja instance

### Setting Up the Basic Structure

irst, you need to create an iframe that loads VDO.Ninja:

```
// Create the iframe element
var iframe = document.createElement("iframe");

// Set necessary permissions
iframe.allow = "camera;microphone;fullscreen;display-capture;autoplay;";

// Set the source URL (your VDO.Ninja room)
iframe.src = "https://vdo.ninja/?room=your-room-name&cleanoutput";

// Add the iframe to your page
document.getElementById("container").appendChild(iframe);
```

### Setting Up the Event Listener

To detect joins and disconnects, you need to set up an event listener for messages from the iframe:

```
// Set up event listener (cross-browser compatible)
var eventMethod = window.addEventListener ? "addEventListener" : "attachEvent";
var eventer = window[eventMethod];
var messageEvent = eventMethod === "attachEvent" ? "onmessage" : "message";

// Add the event listener
eventer(messageEvent, function (e) {
    // Make sure the message is from our VDO.Ninja iframe
    if (e.source !== iframe.contentWindow || e.origin !== new URL(iframe.src).origin) return;
    
    // Log the data for debugging
    console.log(e.data);
    
    // Process specific events
    if ("action" in e.data) {
        // Handle different actions
        handleAction(e.data);
    }
}, false);
```

### Detecting User Joins and Disconnects

The key events to watch for are:

#### Guest Connections

```
function handleAction(data) {
    if (data.action === "guest-connected" || data.action === "director-connected") {
        console.log(data.action, data.streamID, data.UUID);
    } else if (data.action === "view-connection" || data.action === "push-connection") {
        console.log(data.action, data.value ? "connected" : "disconnected", data.UUID);
    }
}
```

#### Disconnections

```
function handleAction(data) {
    if (data.action === "view-connection" && data.value === false) {
        console.log("Stopped receiving from peer:", data.UUID);
    } else if (data.action === "push-connection" && data.value === false) {
        console.log("Stopped sending to peer:", data.UUID);
    }
}
```

### Complete Working Example

Here's a complete example that demonstrates detecting joins and disconnects:

```
// Create the container for the iframe
var container = document.createElement("div");
container.id = "vdo-container";
document.body.appendChild(container);

// Create the iframe element
var iframe = document.createElement("iframe");
iframe.allow = "camera;microphone;fullscreen;display-capture;autoplay;";
iframe.src = "https://vdo.ninja/?room=your-room-name&cleanoutput";
iframe.style.width = "100%";
iframe.style.height = "100%";
container.appendChild(iframe);

// Create a status display element
var statusDiv = document.createElement("div");
statusDiv.id = "connection-status";
document.body.appendChild(statusDiv);

// Set up event listener
var eventMethod = window.addEventListener ? "addEventListener" : "attachEvent";
var eventer = window[eventMethod];
var messageEvent = eventMethod === "attachEvent" ? "onmessage" : "message";

// Keep track of connected users
var connectedUsers = {};

// Add the event listener
eventer(messageEvent, function (e) {
    // Make sure the message is from our VDO.Ninja iframe
    if (e.source !== iframe.contentWindow || e.origin !== new URL(iframe.src).origin) return;
    
    // Log all messages for debugging
    console.log(e.data);
    
    // Process specific actions
    if ("action" in e.data) {
        handleAction(e.data);
    }
}, false);

function handleAction(data) {
    if (data.action !== "view-connection" && data.action !== "push-connection") return;
    if (!data.UUID) return;

    const directions = connectedUsers[data.UUID] || {};
    if (data.value) {
        directions[data.action] = true;
        connectedUsers[data.UUID] = directions;
    } else {
        delete directions[data.action];
        if (!Object.keys(directions).length) delete connectedUsers[data.UUID];
    }
    updateStatusDisplay(data.action + " " + (data.value ? "opened: " : "closed: ") + (data.streamID || data.UUID));
}

function updateStatusDisplay(message) {
    var timestamp = new Date().toLocaleTimeString();
    var line = document.createElement("p");
    line.textContent = timestamp + ": " + message;
    statusDiv.appendChild(line);
    
    // Update connected users count
    var count = Object.keys(connectedUsers).length;
    document.getElementById("user-count").textContent = count;
}

// Add a user count display
var countDiv = document.createElement("div");
countDiv.innerHTML = "Connected peers: <span id='user-count'>0</span>";
document.body.insertBefore(countDiv, statusDiv);
```

### Waiting Room Example

You can implement a waiting room like the one in the `waitingroom.html` file from your code samples:

```
// Setup event listener
var eventMethod = window.addEventListener ? "addEventListener" : "attachEvent";
var eventer = window[eventMethod];
var messageEvent = eventMethod === "attachEvent" ? "onmessage" : "message";
var waiting = null;

eventer(messageEvent, function (e) {
    if (e.source !== iframe.contentWindow || e.origin !== new URL(iframe.src).origin) return;
    
    if ("action" in e.data) {
        if (e.data.action == "joining-room") {
            // Show initial joining message
            outputWindow.innerHTML = "JOINING ROOM";
            
            // After 1 second, show waiting message if director hasn't joined
            waiting = setTimeout(function() {
                outputWindow.innerHTML = "Waiting for the director to join";
                outputWindow.classList.remove("hidden");
            }, 1000);
        } 
        else if (e.data.action == "director-connected") {
            // Director has joined, clear waiting message
            clearTimeout(waiting);
            outputWindow.innerHTML = "";
            outputWindow.classList.add("hidden");
        }
    }
});
```

### Getting Additional Information About Connections

For more detailed information about connections, you can use the `getStreamIDs` or `getDetailedState` commands:

```
// Request info about all connected streams
iframe.contentWindow.postMessage({ "getStreamIDs": true }, new URL(iframe.src).origin);

// Request detailed state information
iframe.contentWindow.postMessage({ "getDetailedState": true }, new URL(iframe.src).origin);
```

### Best Practices

1. **Always check the source**: Make sure messages are coming from your VDO.Ninja iframe.
2. **Handle disconnections gracefully**: Sometimes connections drop unexpectedly.
3. **Consider implementing reconnection logic**: If important users disconnect, you might want to notify them or attempt to reconnect.
4. **Debug with console.log**: Log all events during development to understand the full message flow.
5. **Test with multiple users**: The behavior can be different depending on who connects first.

By implementing these techniques, you can build sophisticated applications that respond to users joining and leaving your VDO.Ninja sessions, creating more interactive and responsive experiences.

## VDO.Ninja IFRAME API - Complete Inbound Control Reference

See the [working iframe example](https://vdo.ninja/iframe) to send commands and inspect events.

This document provides a comprehensive list of all inbound remote control calls available through the VDO.Ninja IFRAME API. These commands allow you to control a VDO.Ninja instance embedded in an iframe from your parent webpage.

### Table of Contents

* [Basic Usage](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#basic-usage)
* [Audio Controls](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#audio-controls)
* [Video Controls](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#video-controls)
* [Stream Management](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#stream-management)
* [Recording Controls](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#recording-controls)
* [Group Management](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#group-management)
* [Bitrate & Quality Controls](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#bitrate--quality-controls)
* [Device Management](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#device-management)
* [Layout & Display Controls](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#layout--display-controls)
* [Data & Messaging](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#data--messaging)
* [Statistics & Monitoring](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#statistics--monitoring)
* [Utility Functions](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#utility-functions)
* [Advanced Controls](https://github.com/steveseguin/Companion-Ninja/blob/main/iframeapi.md#advanced-controls)

### Basic Usage

To send commands to the VDO.Ninja iframe:

```
iframe.contentWindow.postMessage({
    command: value,
    // optional parameters
}, new URL(iframe.src).origin);
```

### Audio Controls

#### `mic` - Microphone Control

Controls the local microphone mute state.

```
// Unmute microphone
iframe.contentWindow.postMessage({ mic: true }, new URL(iframe.src).origin);

// Mute microphone
iframe.contentWindow.postMessage({ mic: false }, new URL(iframe.src).origin);

// Toggle microphone
iframe.contentWindow.postMessage({ mic: "toggle" }, new URL(iframe.src).origin);
```

#### `mute` / `speaker` - Speaker Control

Controls the speaker mute state (incoming audio).

```
// Mute speakers
iframe.contentWindow.postMessage({ mute: true }, new URL(iframe.src).origin);
// OR
iframe.contentWindow.postMessage({ speaker: false }, new URL(iframe.src).origin);

// Unmute speakers
iframe.contentWindow.postMessage({ mute: false }, new URL(iframe.src).origin);
// OR
iframe.contentWindow.postMessage({ speaker: true }, new URL(iframe.src).origin);

// Toggle speaker
iframe.contentWindow.postMessage({ mute: "toggle" }, new URL(iframe.src).origin);
```

#### `volume` - Volume Control

Sets the volume level for incoming audio (0.0 to 1.0).

```
// Set volume to 50%
iframe.contentWindow.postMessage({ volume: 0.5 }, new URL(iframe.src).origin);

// Set volume for specific stream
iframe.contentWindow.postMessage({ 
    volume: 0.8, 
    target: "streamID123" // or use "*" for all streams
}, new URL(iframe.src).origin);
```

#### `panning` - Audio Panning

Adjusts stereo panning for incoming audio.

```
// Pan halfway left (0 is full left, 90 is center, 180 is full right)
iframe.contentWindow.postMessage({ 
    panning: 45,
    UUID: "connection-uuid" // optional, applies to all if omitted
}, new URL(iframe.src).origin);
```

#### `targetAudioBitrate` - Audio Bitrate Target

Sets the target audio bitrate (in kbps).

```
iframe.contentWindow.postMessage({ 
    targetAudioBitrate: 128,
    target: "streamID123" // optional
}, new URL(iframe.src).origin);
```

#### `audiobitrate` - Audio Bitrate Control

Changes the audio bitrate with optional lock.

```
iframe.contentWindow.postMessage({ 
    audiobitrate: 64,
    lock: true, // optional, defaults to true
    target: "streamID123" // optional
}, new URL(iframe.src).origin);
```

#### `PPT` - Push-to-Talk

Controls push-to-talk functionality.

```
// Activate PPT (unmute)
iframe.contentWindow.postMessage({ PPT: true }, new URL(iframe.src).origin);

// Deactivate PPT (mute)
iframe.contentWindow.postMessage({ PPT: false }, new URL(iframe.src).origin);

// Toggle PPT
iframe.contentWindow.postMessage({ PPT: "toggle" }, new URL(iframe.src).origin);
```

### Video Controls

#### `camera` - Camera Control

Controls the local camera on/off state.

```
// Turn on camera
iframe.contentWindow.postMessage({ camera: true }, new URL(iframe.src).origin);

// Turn off camera
iframe.contentWindow.postMessage({ camera: false }, new URL(iframe.src).origin);

// Toggle camera
iframe.contentWindow.postMessage({ camera: "toggle" }, new URL(iframe.src).origin);
```

#### `pauseinvisible` - Pause Invisible Videos

Controls whether videos hidden in the mixer are paused.

```
// Enable pause invisible
iframe.contentWindow.postMessage({ pauseinvisible: true }, new URL(iframe.src).origin);

// Disable pause invisible
iframe.contentWindow.postMessage({ pauseinvisible: false }, new URL(iframe.src).origin);

// Toggle
iframe.contentWindow.postMessage({ pauseinvisible: "toggle" }, new URL(iframe.src).origin);
```

#### `keyframe` - Request Keyframe

Forces a keyframe to be sent to all scene connections.

```
iframe.contentWindow.postMessage({ keyframe: true }, new URL(iframe.src).origin);
```

### Stream Management

#### `requestStream` - Request Specific Stream

Loads a specific stream by ID.

```
iframe.contentWindow.postMessage({ 
    requestStream: "streamID123" 
}, new URL(iframe.src).origin);
```

#### `close` / `hangup` - Disconnect Streams

Disconnects and hangs up connections.

```
// Normal hangup
iframe.contentWindow.postMessage({ close: true }, new URL(iframe.src).origin);

// Emergency stop (immediate)
iframe.contentWindow.postMessage({ close: "estop" }, new URL(iframe.src).origin);

// Hangup and reload
iframe.contentWindow.postMessage({ close: "reload" }, new URL(iframe.src).origin);
```

### Recording Controls

#### `record` - Local Recording Control

Controls local video recording.

```
// Start recording
iframe.contentWindow.postMessage({ record: true }, new URL(iframe.src).origin);

// Stop recording
iframe.contentWindow.postMessage({ record: false }, new URL(iframe.src).origin);

// Record specific video element
iframe.contentWindow.postMessage({ 
    record: "videoElementId" 
}, new URL(iframe.src).origin);
```

### Group Management

#### `groups` - Set Groups

Sets the groups for the local stream.

```
// Set groups as array
iframe.contentWindow.postMessage({ 
    groups: ["group1", "group2"] 
}, new URL(iframe.src).origin);

// Set groups as comma-separated string
iframe.contentWindow.postMessage({ 
    groups: "group1,group2" 
}, new URL(iframe.src).origin);

// Clear groups
iframe.contentWindow.postMessage({ groups: [] }, new URL(iframe.src).origin);
```

#### `groupView` - Set View Groups

Sets which groups are visible.

```
// View specific groups
iframe.contentWindow.postMessage({ 
    groupView: ["group1", "group3"] 
}, new URL(iframe.src).origin);

// View all groups
iframe.contentWindow.postMessage({ groupView: [] }, new URL(iframe.src).origin);
```

### Bitrate & Quality Controls

#### `bitrate` - Video Bitrate Control

Sets video bitrate for streams (in kbps).

```
// Set bitrate for all streams
iframe.contentWindow.postMessage({ 
    bitrate: 2500,
    lock: true // optional, defaults to true
}, new URL(iframe.src).origin);

// Set bitrate for specific stream
iframe.contentWindow.postMessage({ 
    bitrate: 1000,
    target: "streamID123" // or UUID: "uuid-here"
}, new URL(iframe.src).origin);
```

#### `targetBitrate` - Target Video Bitrate

Sets the fundamental bitrate target.

```
iframe.contentWindow.postMessage({ 
    targetBitrate: 3000,
    target: "streamID123" // optional
}, new URL(iframe.src).origin);
```

#### `manualBitrate` - Manual Bandwidth Control

Sets manual bandwidth limits.

```
iframe.contentWindow.postMessage({ 
    manualBitrate: 5000,
    target: "streamID123" // optional
}, new URL(iframe.src).origin);
```

#### `scale` - Resolution Scaling

Controls resolution scaling.

```
// Set specific scale percentage
iframe.contentWindow.postMessage({ scale: 50 }, new URL(iframe.src).origin);

// Disable manual scaling (enable dynamic)
iframe.contentWindow.postMessage({ scale: false }, new URL(iframe.src).origin);

// Apply to specific stream
iframe.contentWindow.postMessage({ 
    scale: 75,
    UUID: "connection-uuid"
}, new URL(iframe.src).origin);
```

#### `targetWidth` / `targetHeight` - Resolution Request

Request specific resolution from remote connection.

```
iframe.contentWindow.postMessage({ 
    targetWidth: 1280,
    targetHeight: 720,
    UUID: "connection-uuid" // required
}, new URL(iframe.src).origin);
```

### Device Management

#### `changeVideoDevice` - Change Camera

Changes the active video input device.

```
iframe.contentWindow.postMessage({ 
    changeVideoDevice: 1 // Index in the video input selector
}, new URL(iframe.src).origin);
```

#### `changeAudioDevice` - Change Microphone

Changes the active audio input device.

```
iframe.contentWindow.postMessage({ 
    changeAudioDevice: 1 // First microphone in the input list
}, new URL(iframe.src).origin);
```

#### `changeAudioOutputDevice` - Change Speaker

Changes the audio output device.

```
iframe.contentWindow.postMessage({ 
    changeAudioOutputDevice: "deviceId-here" 
}, new URL(iframe.src).origin);
```

#### `getDeviceList` - List Available Devices

Requests a list of available media devices.

```
iframe.contentWindow.postMessage({ 
    getDeviceList: true,
    cib: "callback-id" // optional callback ID
}, new URL(iframe.src).origin);

// Response will be sent back via postMessage:
// { deviceList: [...], cib: "callback-id" }
```

### Layout & Display Controls

#### `layout` - Set Layout



Sets the display layout.

```
// Set single layout
iframe.contentWindow.postMessage({ layout: "grid" }, new URL(iframe.src).origin);

// Set multiple layouts (array)
iframe.contentWindow.postMessage({ 
    layout: ["grid", "presenter"] 
}, new URL(iframe.src).origin);

// With scene control (director only)
iframe.contentWindow.postMessage({ 
    layout: "grid",
    scene: 1,
    UUID: "target-uuid" // optional
}, new URL(iframe.src).origin);
```

#### `previewMode` - Switch Preview Mode

Switches between preview modes.

```
iframe.contentWindow.postMessage({ 
    previewMode: 1 // mode number
}, new URL(iframe.src).origin);
```

#### `slotmode` - Slot Mode Control

Controls slot mode behavior.

```
iframe.contentWindow.postMessage({ 
    slotmode: 1 // slot mode number, or false to disable
}, new URL(iframe.src).origin);
```

#### `advancedMode` - Toggle Advanced UI

Shows/hides advanced UI elements.

```
// Show advanced elements
iframe.contentWindow.postMessage({ advancedMode: true }, new URL(iframe.src).origin);

// Hide advanced elements
iframe.contentWindow.postMessage({ advancedMode: false }, new URL(iframe.src).origin);
```

#### `toggleSettings` - Toggle Settings Panel

Controls the settings panel visibility.

```
// Toggle settings
iframe.contentWindow.postMessage({ toggleSettings: "toggle" }, new URL(iframe.src).origin);

// Show settings
iframe.contentWindow.postMessage({ toggleSettings: true }, new URL(iframe.src).origin);
```

#### `target` - DOM Manipulation

Manipulates video elements in the DOM.

```
// Add video to grid
iframe.contentWindow.postMessage({ 
    target: "streamID123",
    add: true
}, new URL(iframe.src).origin);

// Remove video from grid
iframe.contentWindow.postMessage({ 
    target: "streamID123",
    remove: true
}, new URL(iframe.src).origin);

// Replace all videos with target
iframe.contentWindow.postMessage({ 
    target: "streamID123",
    replace: true
}, new URL(iframe.src).origin);

// Apply settings to video element
iframe.contentWindow.postMessage({ 
    target: "streamID123",
    settings: {
        style: "transform: scale(1.5);",
        muted: true
    }
}, new URL(iframe.src).origin);
```

### Data & Messaging

#### `sendData` - Send Generic Data

Sends data through peer connections.

```
iframe.contentWindow.postMessage({ 
    sendData: { custom: "data" },
    UUID: "target-uuid", // optional
    // Use streamID instead of UUID to select a connected publisher
}, new URL(iframe.src).origin);
```

#### `sendChat` - Send Chat Message

Sends a chat message to all peers.

```
iframe.contentWindow.postMessage({ 
    sendChat: "Hello everyone!" 
}, new URL(iframe.src).origin);
```

#### `sendMessage` - WebRTC Message to Viewers

Sends a message to viewer connections.

```
iframe.contentWindow.postMessage({ 
    sendMessage: { pipe: { text: "Hello" } }
}, new URL(iframe.src).origin);
```

#### `sendRequest` - WebRTC Request to Publishers

Sends a request to publisher connections.

```
iframe.contentWindow.postMessage({ 
    sendRequest: { pipe: { text: "Hello" } }
}, new URL(iframe.src).origin);
```

#### `sendPeers` - Message All Peers

Sends a message to all connected peers.

```
iframe.contentWindow.postMessage({ 
    sendPeers: { pipe: { text: "Hello" } }
}, new URL(iframe.src).origin);
```

#### `sendRawMIDI` - Send MIDI Data

Sends raw MIDI messages.

```
iframe.contentWindow.postMessage({ 
    sendRawMIDI: {
        data: [144, 60, 127], // MIDI data array
        channel: 1,
        timestamp: Date.now()
    },
    UUID: "target-uuid" // optional
}, new URL(iframe.src).origin);
```

### Statistics & Monitoring

#### `getStats` - Get Quick Stats

Requests current statistics.

```
// Get all stats
iframe.contentWindow.postMessage({ 
    getStats: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);

// Get stats for specific stream
iframe.contentWindow.postMessage({ 
    getStats: true,
    streamID: "streamID123",
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

#### `getFreshStats` - Get Detailed Stats

Requests detailed statistics (takes \~1 second).

```
iframe.contentWindow.postMessage({ 
    getFreshStats: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

#### `getRemoteStats` - Request Remote Stats

Requests statistics from remote peers.

```
iframe.contentWindow.postMessage({ 
    getRemoteStats: true 
}, new URL(iframe.src).origin);
```

#### `requestStatsContinuous` - Continuous Stats

Enables/disables continuous statistics updates.

```
// Enable continuous stats
iframe.contentWindow.postMessage({ 
    requestStatsContinuous: true 
}, new URL(iframe.src).origin);

// Disable continuous stats
iframe.contentWindow.postMessage({ 
    requestStatsContinuous: false 
}, new URL(iframe.src).origin);
```

#### `getLoudness` - Audio Loudness Monitoring

Enables/disables loudness monitoring.

```
// Enable loudness monitoring
iframe.contentWindow.postMessage({ 
    getLoudness: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);

// Disable loudness monitoring
iframe.contentWindow.postMessage({ 
    getLoudness: false 
}, new URL(iframe.src).origin);
```

Notes:

- Loudness push is opt-in and off by default.
- Call `getLoudness: true` once to subscribe.
- `&pushloudness` (or `&getloudness`) in the iframe URL also enables loudness push.
- The first message is a snapshot (`mode: "snapshot"`), then continuous updates arrive as `mode: "update"`.
- Loudness messages use `action: "loudness"` and include a `loudness` object.
- `cib` is echoed only if you provide it on the subscribe request.
- Avoid polling `getLoudness` on an interval.

#### `getStreamIDs` - List Stream IDs

Gets a list of all connected stream IDs.

```
iframe.contentWindow.postMessage({ 
    getStreamIDs: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

#### `getStreamInfo` - Detailed Stream Information

Gets detailed information about all streams.

```
iframe.contentWindow.postMessage({ 
    getStreamInfo: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

#### `getDetailedState` - Complete State Information

Gets comprehensive state information.

```
iframe.contentWindow.postMessage({ 
    getDetailedState: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

For chunked viewer integrations, each remote stream entry can include:

* `chunkedBufferDefault` - the current inherited/default chunked playout request
* `chunkedBufferOverride` - an explicit per-stream buffer override, if one is set
* `chunkedBufferRequested` - the effective requested value for that stream before live adaptation
* `chunkedBufferCeil` - the configured viewer-side ceiling for chunked playout
* `chunkedBufferAdaptive` - whether adaptive chunked target adjustments are enabled

#### `getGuestList` - Get Guest List

Gets a list of all connected guests.

```
iframe.contentWindow.postMessage({ 
    getGuestList: true,
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

### Utility Functions

#### `reload` - Reload Page

Forces a page reload.

```
iframe.contentWindow.postMessage({ reload: true }, new URL(iframe.src).origin);
```

#### `style` - Inject Custom CSS

Injects custom CSS into the iframe.

```
iframe.contentWindow.postMessage({ 
    style: `
        .videoContainer { border: 2px solid red; }
        #mutebutton { background: blue; }
    `
}, new URL(iframe.src).origin);
```

#### `function` - Execute Built-in Functions

Executes predefined functions.

```
// Preview webcam
iframe.contentWindow.postMessage({ 
    function: "previewWebcam" 
}, new URL(iframe.src).origin);

// Publish screen
iframe.contentWindow.postMessage({ 
    function: "publishScreen" 
}, new URL(iframe.src).origin);

// Change HTML content
iframe.contentWindow.postMessage({ 
    function: "changeHTML",
    target: "elementId",
    value: "<p>New content</p>"
}, new URL(iframe.src).origin);

// Route WebSocket message
iframe.contentWindow.postMessage({ 
    function: "routeMessage",
    value: { /* message data */ }
}, new URL(iframe.src).origin);

// Execute arbitrary code (use with caution)
iframe.contentWindow.postMessage({ 
    function: "eval",
    value: "console.log('Hello from eval');"
}, new URL(iframe.src).origin);
```

#### `saveVideoFrameToDisk` - Save Screenshot

Saves a video frame to disk.

```
// Save local video
iframe.contentWindow.postMessage({ 
    saveVideoFrameToDisk: true,
    filename: "screenshot.png" // optional
}, new URL(iframe.src).origin);

// Save specific stream
iframe.contentWindow.postMessage({ 
    saveVideoFrameToDisk: true,
    streamID: "streamID123",
    filename: "stream-capture.jpg"
}, new URL(iframe.src).origin);

// Save all streams
iframe.contentWindow.postMessage({ 
    saveVideoFrameToDisk: true,
    UUID: "*"
}, new URL(iframe.src).origin);
```

#### `getVideoFrame` - Get Video Frame Data

The reply contains the PNG as a Blob in `imageData`, with `imageType: "png"`.

```
iframe.contentWindow.postMessage({ 
    getVideoFrame: true,
    streamID: "streamID123", // or UUID
    cib: "callback-id"
}, new URL(iframe.src).origin);
```

#### `copyVideoFrameToClipboard` - Copy Screenshot

Copies a video frame to clipboard.

```
iframe.contentWindow.postMessage({ 
    copyVideoFrameToClipboard: true,
    streamID: "streamID123" // or UUID
}, new URL(iframe.src).origin);
```

#### `getSnapshotBySlot` / `getSnapshotByStreamID` - Get Slot/Stream Snapshot

Gets a snapshot from a specific slot or stream using MediaStreamTrackProcessor.

```
// By slot number
iframe.contentWindow.postMessage({ 
    getSnapshotBySlot: 0, // slot index
    cib: "callback-id"
}, new URL(iframe.src).origin);

// By stream ID
iframe.contentWindow.postMessage({ 
    getSnapshotByStreamID: "streamID123",
    cib: "callback-id"
}, new URL(iframe.src).origin);

// Response includes base64 image data:
// {
//     type: 'frame',
//     frame: 'data:image/png;base64,...',
//     UUID: 'connection-uuid',
//     streamID: 'streamID123',
//     slot: 0,
//     format: 'png',
//     cib: 'callback-id'
// }
```

### Advanced Controls

#### `sceneState` - OBS Scene State

Sets the scene state for OBS integration.

```
// Scene is live
iframe.contentWindow.postMessage({ 
    sceneState: true 
}, new URL(iframe.src).origin);

// Scene is not live
iframe.contentWindow.postMessage({ 
    sceneState: false 
}, new URL(iframe.src).origin);
```

#### `layouts` - OBS Layout Sync

Syncs layouts with OBS.

```
iframe.contentWindow.postMessage({ 
    layouts: ["layout1", "layout2"],
    obsSceneTriggers: true // optional
}, new URL(iframe.src).origin);
```

#### `obsCommand` - OBS Commands

Sends commands to OBS.

```
iframe.contentWindow.postMessage({ 
    obsCommand: "some-command",
    remote: "remote-id", // optional
    UUID: "target-uuid", // optional
    streamID: "streamID123" // optional
}, new URL(iframe.src).origin);
```

#### `setBufferDelay` - Audio/Video Buffer Delay

Sets the buffer delay in milliseconds.

**Keeping audio synchronized:** for normal WebRTC streams, load the viewer iframe with [`&sync=0`](../../advanced-settings/view-parameters/sync.md) before connecting, for example `https://vdo.ninja/?view=streamID123&sync=0`. This enables Web Audio compensation so audio can follow subsequent buffer changes. The API message alone does not enable that processing path.

This is entirely viewer-side; the publisher does not need any changes. Neither `&buffer2` nor chunked publishing is required. `sync=0` means compensation with no extra fixed audio offset, not synchronization disabled. Changes may take time to settle and are not guaranteed to be frame accurate.

```
// Set default buffer delay
iframe.contentWindow.postMessage({ 
    setBufferDelay: 200 
}, new URL(iframe.src).origin);

// Set for specific stream
iframe.contentWindow.postMessage({ 
    setBufferDelay: 300,
    streamID: "streamID123" // or UUID or label
}, new URL(iframe.src).origin);

// Set for all streams
iframe.contentWindow.postMessage({ 
    setBufferDelay: 250,
    UUID: "*"
}, new URL(iframe.src).origin);
```

Notes:

* Sending `setBufferDelay` **without** `streamID`, `UUID`, or `label` updates the viewer's default requested buffer.
* Sending it **with** `streamID`, `UUID`, or `label` creates/updates an explicit per-stream override.
* For normal WebRTC, native receiver buffer hints are clamped to 0-4000 ms. Larger requests are not a way to extend native video buffering and can leave separately delayed audio out of sync. See [`&sync`](../../advanced-settings/view-parameters/sync.md) for audio-node limits and negative-offset examples; negative sync reduces available added audio delay rather than providing negative latency.
* `UUID: "*"` fans the same request out to all currently connected streams when no `streamID` or `label` is supplied. A supplied `streamID` takes precedence, so omit it when targeting every stream.
* For chunked video workflows, the live target can still differ from the requested value if adaptive buffering is enabled.
* If you need a fixed long-delay video target, load the viewer with:

```text
&noaudio&chunkbufferadaptive=0&chunkbufferceil=180000
```

That pattern is useful for music-sync tools where the audio is handled externally and VDO.Ninja is only delaying video to match it.

#### `automixer` - Automixer Control

Controls the automatic mixer behavior.

```
// Enable automixer
iframe.contentWindow.postMessage({ 
    automixer: true 
}, new URL(iframe.src).origin);

// Disable automixer (manual control)
iframe.contentWindow.postMessage({ 
    automixer: false 
}, new URL(iframe.src).origin);
```

#### `enableYouTube` - YouTube Chat Integration



Enables YouTube chat integration.

```
// Enable with API key
iframe.contentWindow.postMessage({ 
    enableYouTube: "your-youtube-api-key" 
}, new URL(iframe.src).origin);

// Enable with existing key
iframe.contentWindow.postMessage({ 
    enableYouTube: true 
}, new URL(iframe.src).origin);
```

#### `nextSlide` / `prevSlide` - Slide Navigation

Controls slide navigation.

```
// Next slide
iframe.contentWindow.postMessage({ nextSlide: true }, new URL(iframe.src).origin);

// Previous slide
iframe.contentWindow.postMessage({ prevSlide: true }, new URL(iframe.src).origin);
```

#### `getFaces` / `faceTrack` - Face Detection

Controls face detection/tracking.

```
// Enable face tracking
iframe.contentWindow.postMessage({ 
    getFaces: true,
    faceTrack: true
}, new URL(iframe.src).origin);

// Disable face tracking
iframe.contentWindow.postMessage({ 
    getFaces: true,
    faceTrack: false
}, new URL(iframe.src).origin);
```

#### `getEffectsData` - Effects Data

Gets data from visual effects (face tracking, etc.).

```
// Get specific effect data
iframe.contentWindow.postMessage({ 
    getEffectsData: "effect-name" 
}, new URL(iframe.src).origin);

// Disable effects data
iframe.contentWindow.postMessage({ 
    getEffectsData: false 
}, new URL(iframe.src).origin);
```

#### `action` - Companion API Actions



Executes Companion API actions.

```
iframe.contentWindow.postMessage({ 
    action: "action-name",
    value: "action-value",
    target: "optional-target"
}, new URL(iframe.src).origin);
```

### Response Handling

Many commands support a callback ID (`cib`) for tracking responses:

```
// Send request with callback ID
iframe.contentWindow.postMessage({ 
    getStats: true,
    cib: "unique-callback-123"
}, new URL(iframe.src).origin);

// Listen for response
window.addEventListener("message", function(e) {
    if (e.source !== iframe.contentWindow || e.origin !== new URL(iframe.src).origin) return;
    if (e.data.cib === "unique-callback-123") {
        console.log("Stats received:", e.data.stats);
    }
});
```

### Notes



* All commands are sent via `postMessage` to the iframe's `contentWindow`
* Send messages to the origin of your embedded VDO.Ninja page
* Some commands require director privileges to function
* Commands that affect remote streams often accept `UUID`, `streamID`, or `target` parameters
* The `lock` parameter on bitrate controls prevents automatic adjustments
* Many "get" commands return data via postMessage back to the parent window
