---
description: Enhanced IFRAME API Documentation - HTTP/WSS API Integration
---

# IFRAME API for Directors

#### Overview

The VDO.Ninja IFRAME API provides access to all HTTP/WSS API commands through the `action` parameter. This means you can use any command from the [HTTP/WSS API](https://github.com/steveseguin/Companion-Ninja) directly through the iframe's postMessage interface.

#### Using HTTP/WSS API Commands via IFRAME

All commands available in the HTTP/WSS API can be accessed through the IFRAME API using this format:

```
iframe.contentWindow.postMessage({
    action: "commandName",
    value: "value",
    value2: "optional",
    target: "optional", // for director commands
    cib: "callback-id" // optional callback identifier
}, new URL(iframe.src).origin);
```

#### Director Permissions

Embed the room's director link, or a co-director link issued by the main director for that room. A guest iframe has guest permissions. Keep the director page and its link private. Iframe messages do not require an HTTP/WSS API key.

Example director iframe URL:

```
https://vdo.ninja/?director=myroom&cleanoutput
```

### Complete Command Reference

**Self Commands (No Target Required)**

These commands affect the local VDO.Ninja instance:

```
// Microphone control
iframe.contentWindow.postMessage({ action: "mic", value: "toggle" }, new URL(iframe.src).origin);

// Camera control  
iframe.contentWindow.postMessage({ action: "camera", value: false }, new URL(iframe.src).origin);

// Speaker control
iframe.contentWindow.postMessage({ action: "speaker", value: true }, new URL(iframe.src).origin);

// Volume control (0-200)
iframe.contentWindow.postMessage({ action: "volume", value: 85 }, new URL(iframe.src).origin);

// Recording
iframe.contentWindow.postMessage({ action: "record", value: true }, new URL(iframe.src).origin);

// Bitrate control
iframe.contentWindow.postMessage({ action: "bitrate", value: 2500 }, new URL(iframe.src).origin);

// Layout control
iframe.contentWindow.postMessage({ action: "layout", value: 2 }, new URL(iframe.src).origin);

// Custom layout object
iframe.contentWindow.postMessage({ 
    action: "layout", 
    value: [
        {x: 0, y: 0, w: 50, h: 100, slot: 0},
        {x: 50, y: 0, w: 50, h: 100, slot: 1}
    ]
}, new URL(iframe.src).origin);

// Group management
iframe.contentWindow.postMessage({ action: "joinGroup", value: "1" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "leaveGroup", value: "2" }, new URL(iframe.src).origin);

// Get information
iframe.contentWindow.postMessage({ action: "getDetails", cib: "details-123" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "getGuestList", cib: "guests-456" }, new URL(iframe.src).origin);

// Camera PTZ controls
iframe.contentWindow.postMessage({ action: "zoom", value: 0.1 }, new URL(iframe.src).origin); // Relative
iframe.contentWindow.postMessage({ action: "zoom", value: 1.5, value2: "abs" }, new URL(iframe.src).origin); // Absolute
iframe.contentWindow.postMessage({ action: "pan", value: -0.5 }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "tilt", value: 0.1 }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "focus", value: 0.8, value2: "abs" }, new URL(iframe.src).origin);

// Other controls
iframe.contentWindow.postMessage({ action: "reload" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "hangup" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "togglehand" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "togglescreenshare" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "forceKeyframe" }, new URL(iframe.src).origin);
iframe.contentWindow.postMessage({ action: "sendChat", value: "Hello everyone!" }, new URL(iframe.src).origin);
```

PTZ commands require the sender to opt in with `&ptz` and grant camera permissions, and the camera must support PTZ/focus. In Chrome, PTZ changes are blocked when the sender tab/window is hidden, so keep it visible during control. If you are not acting as a director, PTZ control also requires `&remote` on both sides.

**Director Commands (Target Required)**

These commands require director permissions and target specific guests:

```
// Target can be:
// - Slot number: "1", "2", "3", etc.
// - Stream ID: "abc123xyz"
// - "*" for all guests (where applicable)

// Guest microphone control
iframe.contentWindow.postMessage({ 
    action: "mic", 
    target: "1", 
    value: "toggle" 
}, new URL(iframe.src).origin);

// Guest camera control
iframe.contentWindow.postMessage({ 
    action: "camera", 
    target: "streamID123", 
    value: false 
}, new URL(iframe.src).origin);

// Add guest to scene
iframe.contentWindow.postMessage({ 
    action: "setScene",
    target: "2", 
    value: 1, // Scene number
    value2: true // Set membership even if the command is repeated
}, new URL(iframe.src).origin);

// Transfer guest to another room
iframe.contentWindow.postMessage({ 
    action: "forward", 
    target: "1", 
    value: "newroom" 
}, new URL(iframe.src).origin);

// Solo chat with guest
iframe.contentWindow.postMessage({ 
    action: "soloChat", 
    target: "3" 
}, new URL(iframe.src).origin);

// Two-way solo chat
iframe.contentWindow.postMessage({ 
    action: "soloChatBidirectional", 
    target: "2" 
}, new URL(iframe.src).origin);

// Send private message to guest
iframe.contentWindow.postMessage({ 
    action: "sendChat", 
    target: "1", 
    value: "Private message" 
}, new URL(iframe.src).origin);

// Overlay message on guest's screen
iframe.contentWindow.postMessage({ 
    action: "sendDirectorChat", 
    target: "2", 
    value: "You're live in 10 seconds!" 
}, new URL(iframe.src).origin);

// Guest volume control
iframe.contentWindow.postMessage({ 
    action: "volume", 
    target: "1", 
    value: 120  // 0-200
}, new URL(iframe.src).origin);

// Disconnect specific guest
iframe.contentWindow.postMessage({ 
    action: "hangup", 
    target: "3" 
}, new URL(iframe.src).origin);

// Guest camera PTZ control
iframe.contentWindow.postMessage({ 
    action: "zoom", 
    target: "1", 
    value: 0.1 
}, new URL(iframe.src).origin);

// Timer controls for guest
iframe.contentWindow.postMessage({ 
    action: "startRoomTimer", 
    target: "1", 
    value: 600  // 10 minutes in seconds
}, new URL(iframe.src).origin);

// Change guest position in mixer
iframe.contentWindow.postMessage({ 
    action: "mixorder", 
    target: "2", 
    value: -1  // Move up
}, new URL(iframe.src).origin);
```

#### Targeting a guest

Send an `action` and a `target`. Omit `function` when using this form so a toggle runs once.

```
iframe.contentWindow.postMessage({
    target: "1",      // Guest slot or stream ID
    action: "mic",    // Action to perform
    value: "toggle"   // Value (optional)
}, new URL(iframe.src).origin);
```

The following camera actions accept a guest target:

- `ptzZoom`
- `ptzPan`
- `ptzTilt`
- `ptzFocus`
- `ptzAutofocus`
- `remoteMirror` (aliases: `mirror`, `mirrorGuest`)
- `remoteRotate` (aliases: `rotate`, `rotateGuest`)

```javascript
iframe.contentWindow.postMessage({
    target: "guestStreamID",
    action: "remoteMirror",
    value: true      // true/false to set, omit for toggle
}, new URL(iframe.src).origin);
```

#### Controlling the embedded page

For a local command, send the action without a guest target:

```
iframe.contentWindow.postMessage({
    action: "zoom",
    value: 0.5,
    value2: "abs"
}, new URL(iframe.src).origin);
```

#### Advanced DOM Manipulation

Target specific video elements by stream ID:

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
        muted: true,
        volume: 0.5
    }
}, new URL(iframe.src).origin);
```

#### Special Functions

```
// Preview local webcam
iframe.contentWindow.postMessage({
    function: "previewWebcam"
}, new URL(iframe.src).origin);

// Publish screen share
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

// Execute code (use with extreme caution)
iframe.contentWindow.postMessage({
    function: "eval",
    value: "console.log('Hello from eval');"
}, new URL(iframe.src).origin);
```

#### Handling Responses

Listen for responses with callback IDs:

```
window.addEventListener("message", function(e) {
    if (e.source !== iframe.contentWindow || e.origin !== new URL(iframe.src).origin) return;
    
    if (e.data.cib === "my-callback-123") {
        console.log("Received response:", e.data);
        
        // Handle different response types
        if (e.data.guestList) {
            console.log("Guest list:", e.data.guestList);
        } else if (e.data.detailedState) {
            console.log("State info:", e.data.detailedState);
        } else if ("result" in e.data) {
            console.log("Command result:", e.data.result);
        }
    }
});
```

#### Complete Example: Director Control Panel

```
<!DOCTYPE html>
<html>
<head>
    <title>VDO.Ninja Director Control Panel</title>
</head>
<body>
    <h1>Director Control Panel</h1>
    
    <div id="container"></div>
    
    <div id="controls">
        <h2>Guest Controls</h2>
        <select id="guest-select"></select>
        
        <button onclick="controlGuest('mic', 'toggle')">Toggle Mic</button>
        <button onclick="controlGuest('camera', 'toggle')">Toggle Camera</button>
        <button onclick="controlGuest('setScene', 1, true)">Add to Scene 1</button>
        <button onclick="controlGuest('forward', 'lobby')">Send to Lobby</button>
        <button onclick="controlGuest('zoom', 0.1)">Zoom In</button>
        <button onclick="controlGuest('zoom', -0.1)">Zoom Out</button>
    </div>
    
    <div id="log"></div>

    <script>
    // Create iframe with director permissions
    const iframe = document.createElement("iframe");
    iframe.allow = "camera;microphone;fullscreen;display-capture;autoplay;";
    iframe.src = "https://vdo.ninja/?director=myroom&cleanoutput";
    iframe.style.width = "800px";
    iframe.style.height = "600px";
    document.getElementById("container").appendChild(iframe);
    
    // Control function
    function controlGuest(action, value, value2) {
        const target = document.getElementById("guest-select").value;
        
        const message = {
            action: action,
            target: target
        };
        
        if (!target) return;
        if (value2 !== undefined) message.value2 = value2;
        if (value !== undefined) {
            message.value = value;
        }
        
        // Generate callback ID
        const callbackId = `cb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        message.cib = callbackId;
        
        iframe.contentWindow.postMessage(message, new URL(iframe.src).origin);
        log(`Sent: ${JSON.stringify(message)}`);
    }
    
    // Listen for responses
    window.addEventListener("message", function(e) {
        if (e.source !== iframe.contentWindow || e.origin !== new URL(iframe.src).origin) return;
        
        log(`Received: ${JSON.stringify(e.data)}`);
        
        // Handle specific events
        if (e.data.action === "iframe-loaded" || e.data.action === "view-connection" || e.data.action === "guest-connected") {
            iframe.contentWindow.postMessage({ getGuestList: true }, new URL(iframe.src).origin);
        } else if (e.data.guestList) {
            updateGuestList(e.data.guestList);
        }
    });
    
    // Logging
    function log(message) {
        const logDiv = document.getElementById("log");
        const entry = document.createElement("div");
        entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        logDiv.appendChild(entry);
        logDiv.scrollTop = logDiv.scrollHeight;
    }
    
    // Update guest list
    function updateGuestList(guests) {
        const select = document.getElementById("guest-select");
        select.innerHTML = "";
        
        Object.entries(guests).forEach(([slot, guest]) => {
            const option = document.createElement("option");
            option.value = guest.streamID || slot;
            option.textContent = guest.label || `Guest ${slot}`;
            select.appendChild(option);
        });
    }
    
    </script>
</body>
</html>
```

#### Important Notes

1. **Director Permissions**: Use the room director link or the co-director link issued for that room
2. **Target Format**: Use slot numbers (1, 2, 3) or stream IDs for targeting
3. **Callback IDs**: Use unique `cib` values to track responses
4. **Error Handling**: Commands may fail silently without proper permissions
5. **Timing**: Wait for iframe to load before sending commands

#### Troubleshooting

* **Commands not working**: Check director permissions in iframe URL
* **No response**: Verify callback ID handling and message source
* **Guest not found**: Confirm target value matches slot or stream ID
* **Permission errors**: Ensure using `&director=` not `&room=`

This integration allows you to build powerful control interfaces using the full capabilities of the VDO.Ninja API through simple iframe messaging.
