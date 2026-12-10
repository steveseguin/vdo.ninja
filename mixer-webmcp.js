(async function(){
	if (!document.modelContext || typeof document.modelContext.registerTool !== "function"){return;}
	await document.modelContext.registerTool({
		name: "find_mixer_frames",
		description: "Find frames in saved Mixer layouts by guest stream ID or slot. Returns toolbar layout numbers and frame bounds in canvas pixels. A default-stream match is a configured fallback for an unassigned slot.",
		inputSchema: {
			type: "object",
			properties: {
				streamID: {type: "string", minLength: 1, description: "Exact guest stream ID shown in Mixer."},
				slot: {type: "integer", minimum: 1, description: "Slot number shown in Mixer."}
			},
			oneOf: [{required: ["streamID"]}, {required: ["slot"]}],
			additionalProperties: false
		},
		annotations: {readOnlyHint: true},
		execute: function(input){
			var byStream = input && typeof input.streamID === "string" && input.streamID.trim();
			var bySlot = input && Number.isInteger(input.slot) && input.slot >= 1;
			if ((!byStream && !bySlot) || Object.keys(input).length !== 1){
				throw new TypeError("Provide one guest streamID or one positive slot number.");
			}
			if (mixerRemote && !mixerRemoteReady){
				throw new Error("Waiting for shared layouts from the main Mixer.");
			}

			var settings = savedSession.settings || {};
			var height = Number(settings.pixelDensity) || pixelDensity;
			var width = height * (Number(settings.aspectRatio) || aspectRatio);
			var result = {canvasPixels: {width: Math.floor(width), height: height}, frames: []};
			var tiles = document.getElementById("containermenu").children;
			for (var i = 0; i < tiles.length; i++){
				var canvas = tiles[i].querySelector("canvas");
				if (!canvas || typeof canvas.layout !== "string"){continue;}
				var layout = JSON.parse(canvas.layout);
				for (var j = 0; j < layout.length; j++){
					var frame = layout[j];
					var slot = parseInt(frame.slot) + 1;
					var match = "slot";
					if (byStream){
						if (guestPositions[slot] === input.streamID){
							match = "assigned-stream";
						} else if (!guestPositions[slot] && frame.defaultStreamID === input.streamID){
							match = "default-stream";
						} else {
							continue;
						}
					} else if (slot !== input.slot){
						continue;
					}
					var x = frame.x * width / 100 || Number(frame.xp) || 0;
					var y = frame.y * height / 100 || Number(frame.yp) || 0;
					var w = frame.w * width / 100 || Number(frame.wp) || 0;
					var h = frame.h * height / 100 || Number(frame.hp) || 0;
					result.frames.push({
						layout: i, slot: slot, match: match,
						x: x, y: y, width: w, height: h,
						position: getOffscreenPosition(x, y, w, h, result.canvasPixels.width, height) || "on-canvas"
					});
				}
			}
			return result;
		}
	});
})().catch(function(error){
	console.warn("Mixer WebMCP registration failed", error);
});
