(function () {
	"use strict";

	// Key, label, default, min, max, step and unit. Settings always use display units.
	var effects = {
		gate: [
			["threshold", "Threshold", -42, -80, 0, 1, "dB"],
			["range", "Range", 45, 0, 80, 1, "dB"],
			["attack", "Attack", 3, 0.1, 50, 0.1, "ms"],
			["hold", "Hold", 100, 0, 500, 1, "ms"],
			["release", "Release", 160, 5, 1000, 1, "ms"]
		],
		eq: [],
		deesser: [
			["threshold", "Threshold", -26, -60, 0, 1, "dB"],
			["hz", "Frequency", 5500, 2000, 12000, 50, "Hz"],
			["range", "Max cut", 6, 0, 18, 0.5, "dB"],
			["attack", "Attack", 1, 0.1, 20, 0.1, "ms"],
			["release", "Release", 65, 10, 250, 1, "ms"]
		],
		stereo: [
			["balance", "Balance", 0, -100, 100, 1, "%"],
			["width", "Width", 100, 0, 200, 1, "%"]
		],
		delay: [
			["time", "Delay", 180, 1, 1000, 1, "ms"],
			["feedback", "Feedback", 20, 0, 85, 1, "%"],
			["mix", "Mix", 15, 0, 100, 1, "%"]
		],
		crunch: [
			["drive", "Drive", 3, -12, 40, 0.1, "dB"],
			["fuzz", "Fuzz", 0, 0, 100, 1, "%"],
			["hz", "Tone", 4000, 100, 20000, 10, "Hz"],
			["cut", "Low cut", 50, 20, 500, 1, "Hz"],
			["level", "Level", -3, -12, 24, 0.1, "dB"]
		],
		"freq-shifter": [
			["shift", "Shift", 25, -1000, 1000, 0.1, "Hz"],
			["mix", "Mix", 50, 0, 100, 1, "%"]
		],
		dynamics: [
			["threshold", "Threshold", -18, -60, 0, 1, "dB"],
			["ratio", "Ratio", 3, 1, 20, 0.1, ":1"],
			["attack", "Attack", 10, 1, 50, 0.1, "ms"],
			["release", "Release", 120, 20, 250, 1, "ms"],
			["knee", "Knee", 6, 0, 12, 0.1, "dB"],
			["makeup", "Makeup", 0, 0, 20, 0.1, "dB"],
			["lookahead", "Lookahead", 0, 0, 20, 1, "ms"],
			["mix", "Mix", 100, 0, 100, 1, "%"]
		],
		limiter: [
			["ceiling", "Ceiling", -1, -24, 0, 0.1, "dB"],
			["drive", "Pre-gain", 0, -12, 24, 0.1, "dB"],
			["attack", "Lookahead", 5, 1, 50, 1, "ms"],
			["hold", "Hold", 0, 0, 50, 1, "ms"],
			["release", "Release", 80, 0, 250, 1, "ms"]
		],
		chorus: [
			["mix", "Mix", 25, 0, 100, 1, "%"],
			["depth", "Depth", 15, 2, 50, 1, "ms"],
			["detune", "Detune", 5, 1, 50, 0.1, "ct"],
			["width", "Width", 100, 0, 150, 1, "%"]
		],
		reverb: [
			["wet", "Wet", 15, 0, 100, 1, "%"],
			["room", "Room", 65, 10, 200, 1, "ms"],
			["decay", "Decay", 1, 0.1, 10, 0.1, "s"],
			["lowCut", "Low cut", 90, 10, 500, 1, "Hz"],
			["highCut", "High cut", 12000, 1000, 20000, 100, "Hz"]
		]
	};
	[80, 250, 1000, 3500, 10000].forEach(function (hz, i) {
		effects.eq.push(["hz" + i, "Frequency", hz, 20, 20000, 1, "Hz"]);
		effects.eq.push(["gain" + i, "Gain", 0, -18, 18, 0.1, "dB"]);
		effects.eq.push(["q" + i, "Bandwidth (Q)", 1, 0.1, 12, 0.1, ""]);
	});
	var shapes = ["peaking", "highpass", "lowpass", "lowshelf", "highshelf", "notch", "off"];
	var modes = ["normal", "swap", "invert", "invert-left", "invert-right", "left", "right"];
	// Only a local file selection can register code. Peers see control descriptions only.
	var plugins = Object.create(null);
	var modules = Object.create(null);
	function catalog(data) {
		var result = Object.create(null);
		if (!data || typeof data !== "object" || Object.keys(data).length > 16) return false;
		for (var type of Object.keys(data)) {
			var plugin = data[type];
			if (!/^wclap-[a-f0-9]{32}-\d{1,2}$/.test(type) || !plugin || typeof plugin.name !== "string" || !plugin.name || plugin.name.length > 48) return false;
			if (!Array.isArray(plugin.fields) || plugin.fields.length > 96) return false;
			for (var field of plugin.fields) {
				if (!Array.isArray(field) || typeof field[0] !== "string" || !/^p\d{1,10}$/.test(field[0]) || typeof field[1] !== "string" || field[1].length > 48) return false;
				if (!Number.isFinite(field[3]) || !Number.isFinite(field[4]) || !inRange(field[2], field[3], field[4]) || !(field[3] < field[4])) return false;
				if (!Number.isFinite(field[5]) || field[5] <= 0 || field[6] !== "") return false;
				if (field[7] && (!Array.isArray(field[7]) || field[7].length > 33 || field[7].length !== field[4] - field[3] + 1 || !field[7].every(function (s) { return typeof s === "string" && s.length <= 32; }))) return false;
			}
			result[type] = plugin;
		}
		return result;
	}
	function install(bundle) {
		var next = Object.assign(Object.create(null), plugins);
		bundle.plugins.forEach(function (plugin) { next[plugin.type] = plugin.info; });
		if (!catalog(next) || new TextEncoder().encode(JSON.stringify(next)).length > 16000) return false;
		bundle.plugins.forEach(function (plugin) {
			modules[plugin.type] = { module: bundle.module, memory: bundle.memory, id: plugin.id, channels: plugin.channels };
		});
		plugins = next;
		broadcast(true);
		return true;
	}
	function effect(type, available) {
		var item = { type: type, enabled: false };
		var fields = effects[type] || (available || plugins)[type].fields;
		fields.forEach(function (field) { item[field[0]] = field[2]; });
		if (type === "eq") {
			for (var i = 0; i < 5; i++) item["shape" + i] = "peaking";
		}
		if (type === "stereo") item.mode = "normal";
		return item;
	}
	function defaults() {
		return { bypass: false, input: 0, output: 0, chain: ["gate", "eq", "dynamics", "limiter"].map(effect) };
	}
	function inRange(value, min, max) {
		return typeof value === "number" && isFinite(value) && value >= min && value <= max;
	}
	// Rebuild only known parameters, whether the source is a preset or a director.
	function validate(data, available) {
		available = available || plugins;
		if (!data || !Array.isArray(data.chain) || data.chain.length > Object.keys(effects).length + Object.keys(available).length) return false;
		if (!inRange(data.input, -24, 24) || !inRange(data.output, -24, 24) || typeof data.bypass !== "boolean") return false;
		var result = { input: data.input, output: data.output, bypass: data.bypass, chain: [] };
		var seen = [];
		for (var item of data.chain) {
			if (!item || typeof item.type !== "string") return false;
			var plugin = available[item.type];
			if (!plugin && !Object.prototype.hasOwnProperty.call(effects, item.type)) return false;
			if (seen.indexOf(item.type) !== -1 || typeof item.enabled !== "boolean") return false;
			seen.push(item.type);
			var copy = { type: item.type, enabled: item.enabled };
			for (var field of plugin ? plugin.fields : effects[item.type]) {
				if (!inRange(item[field[0]], field[3], field[4])) return false;
				if (plugin && field[7] && !Number.isInteger(item[field[0]])) return false;
				copy[field[0]] = item[field[0]];
			}
			if (item.type === "eq") {
				for (var i = 0; i < 5; i++) {
					var shape = item["shape" + i];
					if (shape === undefined) shape = "peaking"; // Earlier saved racks
					if (shapes.indexOf(shape) < 0) return false;
					copy["shape" + i] = shape;
				}
			}
			if (item.type === "stereo") {
				if (modes.indexOf(item.mode) < 0) return false;
				copy.mode = item.mode;
			}
			result.chain.push(copy);
		}
		return result;
	}

	// Keep device settings in this page only. Peers address a live track, never a device ID.
	var devices = new Map();
	var modulePromise;
	var processorsReady;
	var hostReady;
	var context;
	function gain(db) {
		return Math.pow(10, db / 20);
	}
	// Signalsmith Basics maps its low, middle and high values to 0, 0.5 and 1.
	function normalized(value, low, mid, high) {
		var factor = (mid - low) / (high - mid);
		var fraction = (value - low) / (high - low);
		return fraction / (factor + fraction * (1 - factor));
	}
	function parameters(item) {
		var events = [];
		if (plugins[item.type]) {
			plugins[item.type].fields.forEach(function (field) {
				events.push({ time: 0, type: "param", id: Number(field[0].slice(1)), value: item[field[0]] });
			});
			return events;
		}
		function set(id, value) {
			events.push({ time: 0, type: "param", id: id, value: Math.max(0, Math.min(1, value)) });
		}
		if (item.type === "dynamics") {
			set(3261869474, 1 + item.threshold / 60);
			set(428635295, 1 - 1 / item.ratio);
			set(4191746757, 0); // Manual makeup gain
			set(1050910364, normalized(item.makeup, 0, 6, 20));
			set(1089147480, normalized(item.knee, 0, 3, 12));
			set(1572971764, normalized(item.lookahead, 0, 5, 20));
			set(1974656216, normalized(item.attack, 1, 20, 50));
			set(3334041361, normalized(item.release, 20, 100, 250));
			set(1223226259, item.mix / 100);
		} else if (item.type === "limiter") {
			set(224108168, normalized(gain(item.drive), gain(-12), 1, gain(24)));
			set(1951529716, normalized(gain(item.ceiling), gain(-24), gain(-12), 1));
			set(274825181, normalized(item.attack, 1, 10, 50));
			set(1212264141, normalized(item.hold, 0, 10, 50));
			set(1417304825, normalized(item.release, 0, 10, 250));
		} else if (item.type === "crunch") {
			set(2943184073, normalized(gain(item.drive), gain(-12), 4, 100));
			set(481700, item.fuzz / 100);
			set(4249490896, normalized(item.hz, 100, 4000, 20000));
			set(1100269863, normalized(item.cut, 20, 100, 500));
			set(2537258908, normalized(gain(item.level), gain(-12), 1, gain(24)));
		} else if (item.type === "freq-shifter") {
			set(1223226259, item.mix / 100);
			var shift = item.shift;
			set(2301226280, shift ? 0.5 + 0.5 * (Math.sqrt(2500 + 1.1 * shift * shift) - 50) / shift : 0.5);
		} else if (item.type === "chorus") {
			set(1223226259, item.mix / 100);
			set(1841279726, normalized(item.depth, 2, 15, 50));
			set(2967225864, normalized(item.detune, 1, 8, 50));
			set(3972183190, normalized(item.width / 100, 0, 0.5, 1.5));
		} else if (item.type === "reverb") {
			set(3538153984, normalized(item.wet / 100, 0, 1, 4));
			set(2974242839, normalized(item.room, 10, 100, 200));
			set(1506047092, normalized(item.decay, 0.01, 2, 30));
			set(2342541086, normalized(item.lowCut, 10, 80, 500));
			set(1157094815, normalized(item.highCut, 1000, 5000, 20000));
		}
		return events;
	}

	function equalizer(ctx) {
		var filters = [];
		for (var i = 0; i < 5; i++) {
			var filter = ctx.createBiquadFilter();
			filter.type = "peaking";
			filters.push(filter);
		}
		return filters;
	}
	function setEQ(filters, item, live) {
		filters.forEach(function (node, i) {
			var hz = Math.min(node.context.sampleRate / 2 - 1, item["hz" + i]);
			var shape = item["shape" + i];
			node.type = shape === "off" ? "peaking" : shape;
			var db = shape === "off" ? 0 : item["gain" + i];
			var q = item["q" + i];
			// Web Audio uses dB for resonance on the two cutoff filters.
			if (shape === "highpass" || shape === "lowpass") q = 20 * Math.log10(q);
			if (live) {
				var now = node.context.currentTime;
				node.frequency.setTargetAtTime(hz, now, 0.008);
				node.gain.setTargetAtTime(db, now, 0.008);
				node.Q.setTargetAtTime(q, now, 0.008);
			} else {
				node.frequency.value = hz;
				node.gain.value = db;
				node.Q.value = q;
			}
		});
	}

	async function loadProcessor(ctx, type) {
		if (!ctx.audioWorklet || typeof AudioWorkletNode === "undefined") throw new Error("AudioWorklet unavailable");
		if (context !== ctx) {
			context = ctx;
			hostReady = processorsReady = null;
		}
		if (type === "gate" || type === "deesser" || type === "delay" || type === "stereo") {
			if (!processorsReady) processorsReady = ctx.audioWorklet.addModule("./audiofx/processors.js?v=1").catch(function (e) { processorsReady = null; throw e; });
			await processorsReady;
			return;
		}
		if (!hostReady) hostReady = ctx.audioWorklet.addModule("./audiofx/webclap.js?v=1").catch(function (e) { hostReady = null; throw e; });
		if (modules[type]) {
			await hostReady;
			return modules[type].module;
		}
		if (!modulePromise) {
			modulePromise = fetch("./thirdparty/webclap/basics.wasm?v=1").then(function (response) {
				if (!response.ok) throw new Error("Signalsmith Basics unavailable");
				return response.arrayBuffer();
			}).then(function (bytes) { return WebAssembly.compile(bytes); }).catch(function (e) { modulePromise = null; throw e; });
		}
		var result = await Promise.all([hostReady, modulePromise]);
		return result[1];
	}

	// A slow module download must not hold up bypass or a newer rack edit.
	async function waitForProcessor(rack, type) {
		var timer;
		var interrupted = new Promise(function (resolve, reject) {
			rack.cancelLoad = resolve;
			timer = setTimeout(function () { reject(new Error("Audio effect download timed out")); }, 5000);
		});
		try {
			return await Promise.race([loadProcessor(rack.input.context, type), interrupted]);
		} finally {
			clearTimeout(timer);
			rack.cancelLoad = null;
		}
	}
	function stopNode(node) {
		node.disconnect();
		if (node.port) {
			node.removeEventListener("processorerror", node.fxError);
			node.port.onmessage = null;
			node.port.postMessage("stop");
			node.port.close();
		}
	}
	function createProcessor(rack, type, module) {
		return new Promise(function (resolve, reject) {
			var node = new AudioWorkletNode(rack.input.context, module ? "audiofx-webclap" : "audiofx-" + type, {
				channelCount: modules[type] ? modules[type].channels : 2, channelCountMode: "explicit", outputChannelCount: [2],
				processorOptions: { type: type, module: module, plugin: modules[type] }
			});
			var ready = !module;
			node.webCLAP = !!module;
			var timer = setTimeout(function () { fail(new Error("Audio effect timed out")); }, 5000);
			function fail(error) {
				clearTimeout(timer);
				if (!ready) {
					stopNode(node);
					reject(error);
				} else if (!rack.stopped && rack.nodes[type] && rack.nodes[type][0] === node) {
					// Invalidate any pending graph that still includes this node.
					rack.channel.settings = validate(rack.channel.settings);
					disable(rack.channel, type, error);
					update(rack);
				}
			}
			node.fxError = fail;
			node.addEventListener("processorerror", fail);
			node.port.onmessage = function (event) {
				if (event.data === "ready") {
					ready = true;
					clearTimeout(timer);
					resolve(node);
				} else if (event.data.error) fail(new Error(event.data.error));
				else node.reading = event.data;
			};
			if (ready) {
				clearTimeout(timer);
				resolve(node);
			}
		});
	}
	function disable(channel, type, error) {
		warnlog(error);
		channel.settings.chain.forEach(function (item) {
			if (item.type === type) item.enabled = false;
		});
		channel.failed = type;
	}
	function input(audio, track, source, destination) {
		if (!audio.fxInputs) {
			audio.fxInputs = [];
			audio.fxInputs.disconnect = function () {
				this.forEach(function (port) {
					if (port.fxRack) port.fxRack.disconnect();
					port.source.disconnect();
				});
			};
		}
		var id = track.vdoMicrophoneTrackId || track.id;
		var device = track.vdoMicrophoneId || (track.getSettings && track.getSettings().deviceId);
		var channel = devices.get(device);
		if (!channel) {
			channel = { settings: defaults() };
			if (device) devices.set(device, channel);
		}
		audio.fxInputs.push({
			id: id, label: track.label, channel: channel,
			source: source, destination: destination, audioContext: audio.audioContext
		});
	}
	function attach(audio, stream) {
		if (!audio.subGainNodes && stream && stream.getAudioTracks().length === 1 && audio.mediaStreamSource) {
			input(audio, stream.getAudioTracks()[0], audio.mediaStreamSource, audio.gainNode);
		}
		function restore(port) {
			var settings = (port.channel || fx).settings;
			if (!settings.bypass && (settings.input || settings.output || settings.chain.some(function (item) { return item.enabled; }))) {
				update(getRack(port));
			}
		}
		if (audio.fxInputs) audio.fxInputs.forEach(restore);
		restore(audio);
		broadcast();
	}
	function getRack(audio) {
		if (audio.fxRack) return audio.fxRack;
		var ctx = audio.audioContext;
		var rack = {
			source: audio.source || audio.gatingNode || audio.analyser, destination: audio.destination,
			channel: audio.channel || fx,
			input: ctx.createGain(), output: ctx.createGain(), nodes: {}, order: "",
			before: ctx.createAnalyser(), after: ctx.createAnalyser(), samples: new Float32Array(2048)
		};
		rack.source.connect(rack.before);
		rack.source.connect(rack.after);
		// createStopFunction disconnects this along with the rest of webAudio.
		rack.disconnect = function () {
			rack.stopped = true;
			if (rack.cancelLoad) rack.cancelLoad();
			Object.keys(rack.nodes).forEach(function (type) { rack.nodes[type].forEach(stopNode); });
			rack.input.disconnect();
			rack.output.disconnect();
		};
		audio.fxRack = rack;
		return rack;
	}

	// Keep the current path live during downloads. A slider edit never replaces the outgoing track.
	async function update(rack) {
		if (rack.busy) {
			if (rack.cancelLoad) rack.cancelLoad();
			return;
		}
		rack.busy = true;
		var ctx = rack.input.context;
		var target;
		try {
			do {
				target = rack.channel.settings;
				var order = [];
				for (var item of target.chain) {
					if (target.bypass || !item.enabled) continue;
					var type = item.type;
					try {
						if (!rack.nodes[type]) {
							if (type === "eq") rack.nodes.eq = equalizer(ctx);
							else {
								var module = await waitForProcessor(rack, type);
								if (rack.stopped) return;
								if (rack.channel.settings !== target) break;
								var node = await createProcessor(rack, type, module);
								if (rack.stopped) { stopNode(node); return; }
								rack.nodes[type] = [node];
							}
						}
						// Moving one knob must not retrigger the other processors.
						var processor = rack.nodes[type][0];
						var params = JSON.stringify(item);
						if (processor.fxParams !== params) {
							if (type === "eq") setEQ(rack.nodes.eq, item, true);
							else processor.port.postMessage(processor.webCLAP ? parameters(item) : item);
							processor.fxParams = params;
						}
						order.push(type);
					} catch (error) {
						if (rack.stopped) return;
						if (rack.channel.settings === target) disable(rack.channel, type, error);
					}
				}
				if (rack.channel.settings !== target) continue;
				var active = !target.bypass && (order.length || target.input || target.output);
				var key = active ? "on," + order.join(",") : "";
				if (key !== rack.order) {
					rack.source.disconnect(rack.order ? rack.input : rack.destination);
					if (!rack.order) rack.source.disconnect(rack.after);
					rack.input.disconnect();
					rack.output.disconnect();
					if (key) {
						var last = rack.input;
						order.forEach(function (type) {
							rack.nodes[type].forEach(function (node) {
								node.disconnect();
								last.connect(node);
								last = node;
							});
						});
						last.connect(rack.output);
						rack.output.connect(rack.destination);
						rack.output.connect(rack.after);
						rack.source.connect(rack.input);
					} else {
						rack.source.connect(rack.after);
						rack.source.connect(rack.destination);
					}
					rack.order = key;
				}
				Object.keys(rack.nodes).forEach(function (type) {
					if (order.indexOf(type) !== -1) return;
					rack.nodes[type].forEach(stopNode);
					delete rack.nodes[type];
				});
				rack.input.gain.setTargetAtTime(gain(target.input), ctx.currentTime, 0.008);
				rack.output.gain.setTargetAtTime(gain(target.output), ctx.currentTime, 0.008);
			} while (target !== rack.channel.settings);
		} catch (error) {
			warnlog(error);
			rack.input.disconnect();
			rack.output.disconnect();
			try { rack.source.disconnect(rack.input); } catch (e) {}
			rack.source.connect(rack.destination);
			rack.source.connect(rack.after);
			rack.order = "";
			rack.channel.settings.bypass = true;
			rack.channel.failed = "rack";
		} finally {
			rack.busy = false;
			if (!rack.stopped) broadcast();
		}
	}

	function currentAudio() {
		if (session.disableWebAudio) return false;
		for (var id in session.webAudios) {
			var audio = session.webAudios[id];
			if (audio && audio.analyser && !audio.stopped) return audio;
		}
		return false;
	}
	function meter(rack, spectrum) {
		var data = {};
		function peak(analyser, key) {
			analyser.getFloatTimeDomainData(rack.samples);
			var level = 0, sum = 0;
			for (var i = 0; i < rack.samples.length; i++) {
				var v = rack.samples[i];
				level = Math.max(level, Math.abs(v));
				sum += v * v;
			}
			data[key] = level;
			data[key + "RMS"] = Math.sqrt(sum / rack.samples.length);
		}
		peak(rack.before, "input");
		peak(rack.after, "output");
		// Individual microphones are mixed before encoding. Send only coarse levels for the open plot.
		if (spectrum) {
			var analyser = spectrum === "input" ? rack.before : rack.after;
			analyser.getFloatFrequencyData(rack.samples);
			var bin = rack.after.context.sampleRate / rack.after.fftSize;
			var span = Math.log(Math.min(20000, rack.after.context.sampleRate / 2 - 1) / 20);
			data.spectrum = [];
			for (var b = 0; b < 96; b++) {
				var start = Math.floor(20 * Math.exp(b * span / 96) / bin);
				var end = Math.ceil(20 * Math.exp((b + 1) * span / 96) / bin);
				var value = -80;
				for (var j = start; j < end; j++) value = Math.max(value, rack.samples[j]);
				data.spectrum.push(Math.round(value));
			}
		}
		for (var type in rack.nodes) {
			var node = rack.nodes[type][0];
			if (!node.port || type === "delay" || type === "stereo" || plugins[type]) continue;
			node.port.postMessage("meter");
			if (node.reading) data[type] = node.reading;
		}
		return data;
	}
	function findInput(audio, id) {
		if (!audio || !id || !audio.fxInputs) return null;
		return audio.fxInputs.find(function (item) { return item.id === id; });
	}
	function report(UUID, includePlugins) {
		var audio = currentAudio();
		var peer = UUID ? session.pcs[UUID] : fx;
		var port = findInput(audio, peer.audioFXInput);
		// Changing a capture constraint can replace the track of the same microphone.
		if (!port && peer.audioFXChannel && audio && audio.fxInputs) {
			port = audio.fxInputs.find(function (item) { return item.channel === peer.audioFXChannel; });
		}
		var channel = port ? port.channel : fx;
		peer.audioFXInput = port ? port.id : "";
		peer.audioFXChannel = port ? port.channel : null;
		var tracks = session.streamSrc ? session.streamSrc.getAudioTracks() : [];
		var noise = null;
		var track = tracks.length === 1 ? tracks[0] : null;
		if (port) track = tracks.find(function (item) { return item.id === port.id; });
		if (track && track.getSettings) {
			var caps = track.getCapabilities ? track.getCapabilities() : {};
			if (Firefox || (caps.noiseSuppression && caps.noiseSuppression.length > 1)) noise = track.getSettings().noiseSuppression;
		}
		var msg = { audioFXSettings: channel.settings, audioFXRate: audio ? audio.audioContext.sampleRate : 0, audioFXError: channel.failed, audioFXNoise: noise };
		// Send the parameter lists on open and import, never on every knob movement.
		if (includePlugins && Object.keys(plugins).length) msg.audioFXPlugins = plugins;
		msg.audioFXInput = peer.audioFXInput;
		msg.audioFXInputs = [];
		if (audio && audio.fxInputs) {
			audio.fxInputs.forEach(function (item) {
				msg.audioFXInputs.push({ id: item.id, label: item.label });
			});
		}
		if (UUID) session.sendMessage(msg, UUID);
		else if (fx.receive) fx.receive(false, msg);
	}
	function broadcast(includePlugins) {
		for (var id in session.pcs) {
			if (session.pcs[id].requestedAudioFX && session.directorList.indexOf(id) !== -1) report(id, includePlugins);
		}
		if (fx.receive) report(false, includePlugins);
	}
	function request(UUID, msg) {
		if (UUID && !session.pcs[UUID]) return;
		var audio = currentAudio();
		var peer = UUID ? session.pcs[UUID] : fx;
		var port = findInput(audio, msg.audioFXInput);
		if ("getAudioFX" in msg) {
			peer.audioFXInput = port ? port.id : "";
			peer.audioFXChannel = port ? port.channel : null;
			if (UUID) session.pcs[UUID].requestedAudioFX = msg.getAudioFX === true;
			if (msg.getAudioFX === true) report(UUID, true);
		} else if ((msg.audioFXInput && !port) || (peer.audioFXInput || "") !== (msg.audioFXInput || "")) {
			report(UUID);
		} else if (msg.getAudioFXMeter && audio) {
			var tap = msg.audioFXSpectrum;
			if (tap !== "input" && tap !== "output") tap = false;
			// A muted publisher can still adjust settings without exposing microphone activity.
			var levels = UUID && session.muted ? { input: 0, output: 0 } : meter(getRack(port || audio), tap);
			var reading = { audioFXMeter: levels, audioFXInput: peer.audioFXInput };
			if (UUID) session.sendMessage(reading, UUID);
			else if (fx.receive) fx.receive(false, reading);
		} else if (msg.requestChangeAudioFX) {
			var next = validate(msg.requestChangeAudioFX);
			if (!audio || !next) return report(UUID);
			var channel = port ? port.channel : fx;
			channel.settings = next;
			channel.failed = false;
			if (UUID) session.pcs[UUID].requestedAudioFX = true;
			update(getRack(port || audio));
		}
	}
	// Keep the optional strings out of the main language downloads.
	var language, dictionary, pending;
	function translate() {
		var lang = document.documentElement.lang.toLowerCase();
		if (lang === language) return pending;
		language = lang;
		dictionary = {};
		if (!/^(ar|cn|cs|de|es|eu|fr|hi|it|ja|kr|nl|pl|pt-br|pt|ru|tr|uk)$/.test(lang)) return pending = Promise.resolve();
		pending = fetch("./audiofx/translations/" + lang + ".json?v=1").then(function (res) {
			return res.json();
		}).then(function (data) {
			if (lang === language && data) dictionary = data;
		}).catch(function (e) { warnlog(e); });
		return pending;
	}
	function label(text) {
		var key = "audio-fx-" + text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
		if (translation.innerHTML && key in translation.innerHTML) return getTranslation(key);
		return dictionary[key] || text;
	}
	function guestButton() {
		var next = document.getElementById("advancedOptionsAudio");
		var open = document.getElementById("guestAudioFX");
		if (!currentAudio()) {
			if (open) open.remove();
			return;
		}
		if (open) return;
		open = button(next.parentNode, false);
		open.id = "guestAudioFX";
		next.parentNode.insertBefore(open, next);
	}
	function button(container, UUID) {
		if (!document.getElementById("audioFXStyle")) {
			var sheet = document.createElement("link");
			sheet.id = "audioFXStyle";
			sheet.rel = "stylesheet";
			sheet.href = "./audiofx/panel.css?v=1";
			document.head.appendChild(sheet);
		}
		var open = document.createElement("button");
		open.type = "button";
		open.className = "audio-fx-open";
		open.setAttribute("aria-haspopup", "dialog");
		open.innerHTML = '<i class="las la-sliders-h" aria-hidden="true"></i><span></span>';
		function title() { open.lastChild.textContent = label("FX rack"); }
		translate().then(title);
		title();
		open.onclick = function () {
			open.disabled = true;
			Promise.all([translate(), loadScript("./audiofx/panel.js?v=1")]).then(function () {
				if (!open.isConnected) return;
				title();
				open.disabled = false;
				open.focus({ preventScroll: true });
				fx.open(UUID);
			}).catch(function (error) {
				warnlog(error);
				warnUser(getTranslation("audio-compressor-unavailable"), 4000);
			}).then(function () { open.disabled = false; });
		};
		container.appendChild(open);
		return open;
	}
	var fx = session.audioFX = {
		settings: defaults(), input: input, shapes: shapes, modes: modes,
		button: button, label: label, attach: attach, request: request, currentAudio: currentAudio,
		install: install, catalog: catalog, guestButton: guestButton,
		effects: effects, effect: effect, defaults: defaults, validate: validate, equalizer: equalizer, setEQ: setEQ
	};
})();
