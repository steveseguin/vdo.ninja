(function (fx) {
	"use strict";
	var clipboard;
	var names = { eq: "Equalizer", gate: "Noise gate", dynamics: "Compressor", limiter: "Limiter", deesser: "De-esser", stereo: "Stereo", delay: "Delay", chorus: "Chorus", reverb: "Reverb", crunch: "Saturation", "freq-shifter": "Freq. shift" };
	var icons = { eq: "sliders-h", gate: "door-open", dynamics: "compress-arrows-alt", limiter: "grip-lines", deesser: "microphone", stereo: "headphones", delay: "clock", chorus: "wave-square", reverb: "broadcast-tower", crunch: "volume-up", "freq-shifter": "music" };
	var shapeNames = ["Bell", "High-pass", "Low-pass", "Low shelf", "High shelf", "Notch", "Off"];
	var modeNames = ["Normal", "Swap L/R", "Invert both", "Invert left", "Invert right", "Left only", "Right only"];
	function dynamicsPlot(type) {
		return type === "gate" || type === "dynamics" || type === "limiter" || type === "deesser";
	}
	function hasGain(shape) {
		return shape === "peaking" || shape === "lowshelf" || shape === "highshelf";
	}
	function startingPoint(name) {
		var data = fx.defaults();
		var gate = data.chain[0], eq = data.chain[1], comp = data.chain[2], limit = data.chain[3];
		limit.enabled = true;
		limit.ceiling = -2;
		if (name === "music") return data;
		eq.enabled = comp.enabled = true;
		eq.shape0 = "highpass";
		eq.q0 = 0.7;
		eq.gain1 = -2;
		eq.gain3 = 1.5;
		comp.threshold = -20;
		comp.ratio = 2.5;
		if (name === "room") {
			gate.enabled = true;
			gate.range = 18;
			gate.threshold = -40;
			eq.hz0 = 105;
		}
		if (name === "voice") {
			var deesser = fx.effect("deesser");
			deesser.enabled = true;
			data.chain.splice(2, 0, deesser);
		}
		return data;
	}
	var presetKey = "vdo-audiofx-presets";
	var label = fx.label;
	function icon(name) {
		return '<i class="las la-' + name + '" aria-hidden="true"></i>';
	}
	function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
	function db(value) { return value > 0 ? 20 * Math.log10(value) : -100; }
	function decibels(value) { return value > -90 ? value.toFixed(1) : "−∞"; }
	function button(parent, title, image, action) {
		var control = document.createElement("button");
		control.type = "button";
		control.innerHTML = icon(image);
		control.title = title;
		control.setAttribute("aria-label", title);
		control.onclick = action;
		parent.appendChild(control);
		return control;
	}

	fx.open = function (UUID) {
		if (document.getElementById("audioFXPanel")) return;
		var backdrop = document.createElement("div");
		backdrop.className = "modalBackdrop";
		var modal = document.createElement("div");
		modal.className = "promptModal";
		modal.id = "audioFXPanel";
		var z = 1002 + document.querySelectorAll(".promptModal, .alertModal").length;
		backdrop.style.zIndex = z;
		modal.style.zIndex = z + 1;
		modal.innerHTML = '<div class="promptModalInner">' +
			'<header><h3 id="fxTitle">' + icon("sliders-h") + '<span></span></h3><select id="fxSource"></select>' +
			'<div id="fxVersions"></div><div id="fxPresets"><select id="fxPreset"></select></div><span class="modalClose">&times;</span></header>' +
			'<div id="fxNotice" role="status" hidden></div>' +
			'<div id="fxImport" hidden><span id="fxImportHelp"></span><input type="file" aria-describedby="fxImportHelp" accept=".wasm,.tar.gz,.tgz,.gz"></div>' +
			'<div id="fxBody"><aside><div class="fx-heading"><strong></strong><span id="fxLatency"></span><button id="fxBypass" type="button"></button></div>' +
			'<select id="fxTarget" hidden></select><div id="fxChain"></div><select id="fxAdd"></select><label id="fxNoise" hidden><input type="checkbox"><span></span></label></aside>' +
			'<section><div class="fx-heading"><h4></h4><span id="fxReduction"></span><select id="fxTap"></select><div id="fxActions"></div></div>' +
			'<div id="fxPlot"><canvas></canvas><span id="fxSignal"></span></div>' +
			'<div id="fxBands"></div><div id="fxControls"></div></section></div><footer></footer></div>';
		function find(selector) { return modal.querySelector(selector); }
		var source = find("#fxSource");
		var target = find("#fxTarget"), inputID = "", inputList = "";
		var preset = find("#fxPreset");
		var noise = find("#fxNoise input");
		var add = find("#fxAdd");
		var importer = find("#fxImport"), fileInput = find("#fxImport input"), worker, timeout;
		var plugins = Object.create(null);
		function validate(data) { return fx.validate(data, plugins); }
		function effectName(type) { return plugins[type] ? plugins[type].name : label(names[type]); }
		var chain = find("#fxChain");
		var controls = find("#fxControls");
		var bypass = find("#fxBypass");
		var bands = find("#fxBands");
		var actions = find("#fxActions");
		var canvas = find("canvas");
		var state, current, selected = "eq", band = 2;
		var rate, eqContext, filters, response, layout, moving, frame;
		var analyser, streamNode, track, peaks = [], history = [], meter = {};
		var samples = new Float32Array(2048);
		var meterTime = 0, lastPoll = 0, lastFrame = 0, sent = 0;
		var presets = [];
		var values = {};
		var editing = false, lastPreview = 0;
		var signal = find("#fxSignal");
		var tap = find("#fxTap"), latency = find("#fxLatency");
		var maximum = { input: 0, output: 0 };
		latency.title = label("Plugin delay, excluding network latency");
		tap.setAttribute("aria-label", label("Spectrum source"));
		tap.add(new Option("RTA / " + label("Received"), "received"));
		tap.add(new Option("RTA / " + label("Input"), "input"));
		tap.add(new Option("RTA / " + label("Output"), "output"));
		tap.onchange = function () {
			disconnect();
			meter = {};
		};
		var notice = find("#fxNotice");
		find("#fxTitle span").textContent = label("FX rack");
		find("#fxReduction").title = label("Reduction");
		find("#fxSignal").innerHTML = "<span></span><span></span>";
		find("aside strong").textContent = label("Effects");
		chain.setAttribute("role", "group");
		chain.setAttribute("aria-label", label("Effects"));
		controls.setAttribute("role", "group");
		find("h4").id = "fxEffect";
		controls.setAttribute("aria-labelledby", "fxEffect");
		canvas.setAttribute("role", "img");
		find("#fxNoise span").textContent = label("Noise suppression");
		source.setAttribute("aria-label", label("Source"));
		source.title = getTranslation("audio-compressor-scope");
		target.setAttribute("aria-label", label("Audio input"));
		target.onchange = function () { choose(UUID, target.value); };
		preset.setAttribute("aria-label", label("Presets"));
		add.setAttribute("aria-label", label("Add effect"));
		bypass.textContent = label("Bypass");
		bypass.title = label("Bypass the entire rack");
		bypass.onclick = function () { state.bypass = !state.bypass; refresh(); send(); };
		function message(text) {
			notice.textContent = text;
			notice.hidden = !text;
		}
		// One undo step per committed edit. Comparison copies belong to the selected input.
		var versions = find("#fxVersions"), previous, alternate, side = "A";
		var past = [], future = [];
		var undo = button(versions, label("Undo"), "undo", function () { recall(past, future); });
		var redo = button(versions, label("Redo"), "redo-alt", function () { recall(future, past); });
		var first = button(versions, label("Compare A"), "copy", compare);
		var second = button(versions, label("Compare B"), "copy", compare);
		first.textContent = "A";
		second.textContent = "B";
		function compare() {
			if (side === this.textContent) return;
			var old = validate(state);
			if (alternate) state = alternate;
			alternate = old;
			side = side === "A" ? "B" : "A";
			past.length = future.length = 0;
			render();
			send(true);
		}
		function historyButtons() {
			var focused = document.activeElement;
			undo.disabled = !past.length;
			redo.disabled = !future.length;
			if (focused === undo && undo.disabled && !redo.disabled) redo.focus();
			if (focused === redo && redo.disabled && !undo.disabled) undo.focus();
			first.setAttribute("aria-pressed", String(side === "A"));
			second.setAttribute("aria-pressed", String(side === "B"));
		}
		function recall(from, to) {
			if (!from.length) return;
			to.push(validate(state));
			state = from.pop();
			render();
			send(true);
		}
		function send(recallEdit) {
			var data = validate(state);
			if (!data) return;
			if (recallEdit !== true && previous && JSON.stringify(data) !== JSON.stringify(previous)) {
				past.push(previous);
				if (past.length > 40) past.shift();
				future.length = 0;
			}
			previous = data;
			historyButtons();
			transmit(data);
		}
		function transmit(data) {
			sent = performance.now();
			var msg = { requestChangeAudioFX: data, audioFXInput: inputID };
			if (UUID) session.sendRequest(msg, UUID);
			else fx.request(false, msg);
		}
		// Only one live preview in flight. Always commit the final value on release.
		function preview() {
			var now = performance.now();
			if (!editing || sent || now - lastPreview < (UUID ? 160 : 40)) return;
			lastPreview = now;
			var data = validate(state);
			if (data) transmit(data);
		}
		function refreshPresets() {
			preset.options.length = 0;
			preset.add(new Option(label("Presets"), ""));
			presets.forEach(function (item, i) { preset.add(new Option(item.name, String(i))); });
			var builtIn = document.createElement("optgroup");
			builtIn.label = label("Starting points");
			builtIn.appendChild(new Option(label("Speech"), "speech"));
			builtIn.appendChild(new Option(label("Podcast voice"), "voice"));
			builtIn.appendChild(new Option(label("Noisy room"), "room"));
			builtIn.appendChild(new Option(label("Music limiter"), "music"));
			preset.add(builtIn);
			preset.add(new Option(label("Reset rack"), "reset"));
			preset.add(new Option(label("Export rack"), "export"));
			preset.add(new Option(label("Import rack"), "import"));
			if (presets.length) preset.add(new Option(label("Delete preset"), "delete"));
			preset.value = "";
		}
		try {
			var stored = JSON.parse(localStorage.getItem(presetKey));
			// Keep presets for other publishers. Check their plugin requirements when recalled.
			if (Array.isArray(stored)) presets = stored.filter(function (item) { return item && typeof item.name === "string" && item.data && Array.isArray(item.data.chain); });
		} catch (e) {}
		refreshPresets();
		preset.onchange = function () {
			var action = preset.value;
			preset.value = "";
			if (!action) return;
			if (action === "export") {
				var file = new Blob([JSON.stringify(validate(state), null, 2)], { type: "application/json" });
				var link = document.createElement("a");
				var url = URL.createObjectURL(file);
				link.href = url;
				link.download = "vdo-audiofx.json";
				document.body.appendChild(link);
				link.click();
				link.remove();
				setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
				return;
			}
			if (action === "import") {
				var picker = document.createElement("input");
				picker.type = "file";
				picker.accept = ".json,application/json";
				var owner = state;
				picker.onchange = async function () {
					if (!picker.files.length) return;
					var file = picker.files[0], data;
					if (file.size <= 65536) {
						try { data = validate(JSON.parse(await file.text())); } catch (e) {}
					}
					if (state !== owner || !modal.isConnected) return;
					if (!data) return message(label("Invalid audio preset"));
					state = data;
					render();
					send();
				};
				picker.click();
				return;
			}
			if (action === "delete") {
				var list = document.createElement("select");
				list.setAttribute("aria-label", label("Delete preset"));
				list.add(new Option(label("Delete preset"), ""));
				presets.forEach(function (item, i) { list.add(new Option(item.name, String(i))); });
				tools.appendChild(list);
				preset.hidden = save.hidden = copy.hidden = paste.hidden = true;
				var remove = button(tools, label("Delete preset"), "trash-alt", function () {
					if (!list.value) return;
					presets.splice(Number(list.value), 1);
					storePresets();
					cancel.click();
				});
				remove.disabled = true;
				list.onchange = function () { remove.disabled = !list.value; };
				var cancel = button(tools, label("Cancel"), "times", function () {
					list.remove();
					remove.remove();
					cancel.remove();
					preset.hidden = save.hidden = copy.hidden = paste.hidden = false;
					preset.focus();
				});
				list.focus();
				return;
			}
			if (action === "reset") state = fx.defaults();
			else if (presets[Number(action)]) {
				var saved = validate(presets[Number(action)].data);
				if (!saved) return message(label("Check the preset and import its plugins first"));
				state = saved;
			}
			else state = startingPoint(action);
			render();
			send();
		};
		var tools = find("#fxPresets");
		var save = button(tools, label("Save preset"), "save", function () {
			var field = document.createElement("input");
			field.type = "text";
			field.maxLength = 64;
			field.placeholder = label("Preset name");
			field.setAttribute("aria-label", field.placeholder);
			preset.hidden = save.hidden = copy.hidden = paste.hidden = true;
			tools.appendChild(field);
			function cancel() {
				field.remove();
				accept.remove();
				dismiss.remove();
				preset.hidden = save.hidden = copy.hidden = paste.hidden = false;
				save.focus();
			}
			var accept = button(tools, label("Save"), "check", function () {
				var name = field.value.trim();
				if (!name) return field.focus();
				var index = presets.findIndex(function (p) { return p.name === name; });
				if (index === -1) index = presets.length;
				presets[index] = { name: name, data: validate(state) };
				storePresets();
				preset.value = String(index);
				cancel();
			});
			var dismiss = button(tools, label("Cancel"), "times", cancel);
			field.oninput = function () {
				var exists = presets.some(function (p) { return p.name === field.value.trim(); });
				accept.textContent = label(exists ? "Replace" : "Save");
				accept.setAttribute("aria-label", accept.textContent);
			};
			field.onkeydown = function (e) {
				if (e.key === "Enter" || e.key === "Escape") {
					e.preventDefault();
					if (e.key === "Enter") accept.click();
					else cancel();
				}
			};
			field.oninput();
			field.focus();
		});
		function storePresets() {
			refreshPresets();
			try {
				localStorage.setItem(presetKey, JSON.stringify(presets));
			} catch (e) { message(label("Could not save preset")); }
		}
		var copy = button(tools, label("Copy rack"), "copy", function () {
			clipboard = validate(state);
			paste.disabled = false;
		});
		var paste = button(tools, label("Paste rack"), "paste", function () {
			var data = validate(clipboard);
			if (!data) return message(label("Check the preset and import its plugins first"));
			state = data;
			render();
			send();
		});
		paste.disabled = !clipboard;
		noise.onchange = function () {
			if (UUID) requestAudioHack("noiseSuppression", String(noise.checked), UUID, inputID || "default");
			else applyAudioHack("noiseSuppression", String(noise.checked), inputID || "default");
		};
		function addEffect(type) {
			selected = type;
			if (state.chain.some(function (item) { return item.type === selected; })) return render();
			var item = fx.effect(selected, plugins);
			item.enabled = true;
			state.chain.push(item);
			render();
			send();
		}
		function stopImport() {
			if (worker) worker.terminate();
			worker = null;
			clearTimeout(timeout);
			importer.hidden = true;
			fileInput.disabled = false;
		}
		function importFailed() {
			stopImport();
			message(label("Cannot load this WebCLAP effect"));
			add.focus();
		}
		importer.firstChild.textContent = label("Use trusted effects only. Directors can control them until you leave. Files stay on this device.") + " (.wclap.tar.gz / module.wasm)";
		fileInput.setAttribute("aria-label", label("Import WebCLAP"));
		button(importer, label("Cancel"), "times", function () { stopImport(); add.focus(); });
		fileInput.onchange = function () {
			var file = this.files[0];
			this.value = "";
			if (UUID || !file || worker || !state) return;
			if (file.size > 32 * 1024 * 1024 || !/\.(wasm|tar\.gz|tgz)$/i.test(file.name)) return importFailed();
			this.disabled = true;
			try {
				worker = new Worker("./audiofx/import.js?v=1", { type: "module" });
				timeout = setTimeout(importFailed, 10000);
				worker.onerror = importFailed;
				worker.onmessage = function (event) {
					if (worker !== this || UUID || !modal.isConnected) return;
					stopImport();
					if (event.data.unpack) return message(label("Extract the archive and select module.wasm"));
					var loaded = event.data.plugins;
					if (!loaded.length || !fx.install(event.data)) return importFailed();
					if (loaded.length === 1) addEffect(loaded[0].type);
					else message(label("Choose a plugin in Add effect"));
					add.focus();
				};
				worker.postMessage({ file: file, rate: rate });
			} catch (e) { importFailed(); }
		};
		add.onchange = function () {
			if (!add.value) return;
			if (add.value !== "import") return addEffect(add.value);
			add.value = "";
			modal.scrollTop = 0;
			if (UUID) return message(label("Ask the guest to import WebCLAP in") + " " + [label("Settings"), label("FX rack"), label("Add effect")].join(" > "));
			message("");
			importer.hidden = false;
			fileInput.focus();
		};
		function refresh() {
			bypass.setAttribute("aria-pressed", String(state.bypass));
			modal.classList.toggle("fx-bypassed", state.bypass);
			state.chain.forEach(function (item) {
				var row = find('[data-effect="' + item.type + '"]');
				row.firstChild.setAttribute("aria-pressed", String(item.enabled));
				row.firstChild.title = label(item.enabled ? "Bypass" : "Enable") + " " + effectName(item.type);
				row.lastChild.setAttribute("aria-pressed", String(item.type === selected));
			});
			Object.keys(values).forEach(function (key) { values[key](); });
			if (current && selected === "eq" && filters) {
				fx.setEQ(filters, current, false);
				response = null;
			}
		}
		function render() {
			var focus = document.activeElement;
			var actionIndex = Array.prototype.indexOf.call(actions.children, focus);
			var scroll = chain.scrollTop;
			chain.textContent = "";
			chain.classList.toggle("fx-many", state.chain.length > 6);
			add.options.length = 0;
			add.add(new Option("+  " + label("Add effect"), ""));
			current = state.chain.find(function (item) { return item.type === selected; }) || state.chain[0];
			selected = current ? current.type : "";
			state.chain.forEach(function (item) {
				var row = document.createElement("div");
				row.dataset.effect = item.type;
				var title = effectName(item.type);
				button(row, label("Enable") + " " + title, "power-off", function () {
					item.enabled = !item.enabled;
					refresh();
					send();
				});
				var select = button(row, title, icons[item.type] || "sliders-h", function () {
					selected = item.type;
					render();
					find('[data-effect="' + selected + '"] button:last-child').focus();
				});
				var caption = document.createElement("span");
				caption.textContent = title;
				select.appendChild(caption);
				select.setAttribute("aria-controls", "fxControls");
				chain.appendChild(row);
			});
			Object.keys(names).concat(Object.keys(plugins)).forEach(function (key) {
				if (!state.chain.some(function (item) { return item.type === key; })) add.add(new Option(effectName(key), key));
			});
			add.add(new Option(UUID ? "WebCLAP..." : label("Import WebCLAP") + "...", "import"));
			chain.scrollTop = scroll;
			var active = find('[data-effect="' + selected + '"]');
			if (active) {
				var offset = active.getBoundingClientRect().top - chain.getBoundingClientRect().top;
				if (offset < 0) chain.scrollTop += offset;
				if (offset + active.clientHeight > chain.clientHeight) chain.scrollTop += offset + active.clientHeight - chain.clientHeight;
			}
			history = [];
			layout = null;
			var dynamics = dynamicsPlot(selected);
			if (dynamics) disconnect();
			tap.hidden = dynamics;
			signal.hidden = !dynamics;
			signal.firstChild.textContent = dynamics ? label("Level") : "RTA";
			signal.lastChild.textContent = dynamics ? label("Reduction") : "";
			canvas.style.cursor = dynamics || selected === "eq" ? "crosshair" : "default";
			canvas.title = selected === "eq" ? label("Drag a band to change frequency and gain") : dynamics ? label("Drag the dashed line to adjust the threshold") : "";
			controls.classList.toggle("fx-compressor", selected === "dynamics");
			find("h4").textContent = current ? effectName(selected) : label("Spectrum");
			find("h4").title = find("h4").textContent;
			actions.textContent = "";
			if (current) {
				var index = state.chain.indexOf(current);
				function move(delta) {
					state.chain.splice(index, 1);
					state.chain.splice(index + delta, 0, current);
					render();
					send();
				}
				button(actions, label("Move earlier"), "arrow-up", function () { move(-1); }).disabled = index === 0;
				button(actions, label("Move later"), "arrow-down", function () { move(1); }).disabled = index === state.chain.length - 1;
				button(actions, label("Reset effect"), "undo", function () {
					var fresh = fx.effect(selected, plugins);
					fresh.enabled = current.enabled;
					state.chain[index] = fresh;
					render();
					send();
				});
				button(actions, label("Remove effect"), "trash-alt", function () {
					state.chain.splice(index, 1);
					render();
					send();
				});
			}
			makeControls();
			if (actionIndex !== -1 || (focus === add && add.hidden)) {
				var next = actions.children[actionIndex];
				if (next && !next.disabled && actionIndex !== 3) next.focus();
				else if (active) active.lastChild.focus();
				else add.focus();
			}
		}

		function dial(parent, object, field, trim) {
			var key = field[0], title = !trim && plugins[selected] ? field[1] : label(field[1]), min = field[3], max = field[4], step = field[5];
			var group = document.createElement("div");
			group.className = trim ? "fx-trim" : "fx-knob";
			if (field[7]) {
				var menu = document.createElement("select");
				var heading = document.createElement("label");
				heading.textContent = title;
				heading.htmlFor = menu.id = "fx-" + key;
				field[7].forEach(function (name, i) { menu.add(new Option(name, String(min + i))); });
				menu.onchange = function () { object[key] = Number(menu.value); object.enabled = true; refresh(); send(); };
				values[key] = function () { menu.value = String(object[key]); };
				group.append(heading, menu);
				parent.appendChild(group);
				return;
			}
			group.innerHTML = '<label></label><div class="fx-dial"><input type="range"></div><span><input type="number"><small></small></span>';
			var range = group.querySelector("input");
			var number = group.querySelector("input[type=number]");
			group.querySelector("small").textContent = field[6];
			group.querySelector("label").textContent = title;
			group.querySelector("label").htmlFor = number.id = "fx-" + key;
			[range, number].forEach(function (input) {
				input.min = min;
				input.max = max;
				input.step = step;
				input.setAttribute("aria-label", title + " " + field[6]);
			});
			var logScale = key.indexOf("hz") === 0;
			function fraction(value) {
				return logScale ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min);
			}
			values[key] = function () {
				var val = object[key];
				range.value = val;
				number.value = range.value;
				range.setAttribute("aria-valuetext", number.value + " " + field[6]);
				group.style.setProperty("--turn", (fraction(val) * 270) + "deg");
			};
			function input(value) {
				var rounded = min + Math.round((clamp(value, min, max) - min) / step) * step;
				object[key] = clamp(Number(rounded.toPrecision(12)), min, max);
				if (!trim) object.enabled = true;
				refresh();
				preview();
			}
			number.onchange = function () {
				if (number.value === "" || !isFinite(Number(number.value))) return values[key]();
				input(Number(number.value));
				send();
			};
			number.onkeydown = function (e) {
				if (e.key === "Enter") {
					e.preventDefault();
					number.blur();
					number.focus({ preventScroll: true });
				}
			};
			range.oninput = function () { input(Number(range.value)); };
			range.onchange = function () { editing = false; send(); };
			range.ondblclick = function () { input(field[2]); send(); };
			if (trim) {
				range.onpointerdown = function () { editing = true; };
				range.onpointerup = range.onpointercancel = function () { editing = false; };
			} else {
				var drag;
				range.onpointerdown = function (e) {
					e.preventDefault();
					range.focus();
					range.setPointerCapture(e.pointerId);
					editing = true;
					drag = { start: fraction(object[key]), pos: e.clientX - e.clientY };
				};
				range.onpointermove = function (e) {
					if (!drag) return;
					var p = clamp(drag.start + (e.clientX - e.clientY - drag.pos) / (e.shiftKey ? 900 : 145), 0, 1);
					input(logScale ? min * Math.pow(max / min, p) : min + p * (max - min));
				};
				range.onlostpointercapture = function () {
					if (!drag) return;
					drag = null;
					editing = false;
					send();
				};
			}
			parent.appendChild(group);
		}
		function modeSelector(key, text, options, titles) {
			var menu = document.createElement("select");
			menu.setAttribute("aria-label", label(text));
			menu.id = "fxMode";
			options.forEach(function (option, i) { menu.add(new Option(label(titles[i]), option)); });
			menu.value = current[key];
			menu.onchange = function () {
				current[key] = menu.value;
				current.enabled = true;
				makeControls();
				find("#fxMode").focus();
				send();
			};
			bands.appendChild(menu);
		}
		function makeControls() {
			values = {};
			bands.textContent = controls.textContent = find("footer").textContent = "";
			bands.hidden = selected !== "eq" && selected !== "stereo";
			if (selected === "stereo") modeSelector("mode", "Channel mode", fx.modes, modeNames);
			if (selected === "eq") {
				for (var i = 0; i < 5; i++) {
					var b = document.createElement("button");
					b.type = "button";
					b.textContent = label("Band") + " " + (i + 1);
					b.setAttribute("aria-pressed", String(i === band));
					b.onclick = function () {
						band = Array.prototype.indexOf.call(bands.children, this);
						makeControls();
						bands.children[band].focus();
					};
					bands.appendChild(b);
				}
				modeSelector("shape" + band, "Filter type", fx.shapes, shapeNames);
			}
			if (current) {
				var fields = plugins[selected] ? plugins[selected].fields : fx.effects[selected];
				if (selected === "eq") {
					var shape = current["shape" + band];
					fields = fields.slice(band * 3, band * 3 + 3);
					if (shape === "lowshelf" || shape === "highshelf") fields.pop();
					if (!hasGain(shape)) fields.splice(1, 1);
					if (shape === "off") fields = [];
				}
				fields.forEach(function (field) { dial(controls, current, field); });
			}
			["input", "output"].forEach(function (name) {
				var wrap = document.createElement("div");
				wrap.innerHTML = '<button type="button" class="fx-meter" id="fx-' + name + '-meter"><span><i></i></span><output aria-live="off"></output></button>';
				wrap.firstChild.setAttribute("aria-label", label(name === "input" ? "Input" : "Output") + " / " + label("Clear peak"));
				wrap.firstChild.onclick = function () { maximum[name] = 0; };
				dial(wrap, state, [name, name === "input" ? "Input" : "Output", 0, -24, 24, 0.1, "dB"], true);
				find("footer").appendChild(wrap);
			});
			canvas.setAttribute("aria-label", selected === "eq" ? label("Equalizer") + " / RTA" : find("h4").textContent);
			refresh();
		}

		function disconnect() {
			if (streamNode) streamNode.disconnect();
			streamNode = analyser = track = null;
			peaks = [];
		}
		function spectrum(stream, ctx) {
			var audio = stream && stream.getAudioTracks().find(function (t) { return t.readyState === "live"; });
			if (audio !== track || (analyser && analyser.context !== ctx)) disconnect();
			if (audio && !analyser && ctx && ctx.state === "running") {
				try {
					streamNode = ctx.createMediaStreamSource(new MediaStream([audio]));
					analyser = ctx.createAnalyser();
					analyser.fftSize = 4096;
					analyser.smoothingTimeConstant = 0.74;
					streamNode.connect(analyser);
					track = audio;
				} catch (e) { disconnect(); }
			}
			if (analyser && ctx.state === "running") analyser.getFloatFrequencyData(samples);
			else samples.fill(-100);
		}
		function plot() {
			var graph = prepareAudioCompressorGraph(canvas, canvas.clientHeight);
			var eq = selected === "eq";
			var c = graph.context, left = 38, top = 16, w = graph.width - left - (eq ? 38 : 18), h = graph.height - top - 26;
			var dynamics = dynamicsPlot(selected);
			var limit = selected === "limiter" ? "ceiling" : "threshold";
			var maxHz = Math.min(20000, rate / 2 - 1);
			var logHz = Math.log(maxHz / 20);
			var accent = graph.accent;
			var bottom = top + h;
			function x(hz) { return left + w * Math.log(hz / 20) / logHz; }
			function y(level) {
				return top + h * clamp(eq ? (18 - level) / 36 : -level / 80, 0, 1);
			}
			layout = { left: left, top: top, w: w, h: h, logHz: logHz, points: [] };
			c.fillStyle = "#96a9c3";
			c.textAlign = "right";
			c.textBaseline = "middle";
			for (var level = eq ? 18 : 0; level >= (eq ? -18 : -80); level -= eq ? 6 : 20) {
				c.fillText((level > 0 ? "+" : "") + level, left - 9, y(level));
				c.fillStyle = level === 0 ? "#42556b" : "#243448";
				c.fillRect(left, Math.round(y(level)), w, 1);
				c.fillStyle = "#96a9c3";
			}
			c.textAlign = "center";
			if (dynamics) {
				for (var s = 0; s <= 6; s++) {
					var col = left + w * s / 6;
					c.fillStyle = "#243448";
					c.fillRect(col, top, 1, h);
					if (s % 2 && w < 350) continue;
					c.fillStyle = "#96a9c3";
					c.fillText(s === 6 ? "0 s" : (s - 6) + " s", col, bottom + 13);
				}
				var now = performance.now();
				["peak", "gain"].forEach(function (field) {
					c.beginPath();
					history.forEach(function (point) {
						if (now - point.time <= 6000) c.lineTo(left + w * (1 - (now - point.time) / 6000), y(db(point[field])));
					});
					c.strokeStyle = field === "peak" ? "#66b8ff" : "#f8b956";
					c.lineWidth = 2;
					c.stroke();
				});
				var line = y(current[limit]);
				c.strokeStyle = accent;
				c.setLineDash([5, 4]);
				c.beginPath();
				c.moveTo(left, line);
				c.lineTo(left + w, line);
				c.stroke();
				c.setLineDash([]);
				c.fillStyle = accent;
				c.beginPath();
				c.arc(left + w * 0.5, line, 6, 0, 2 * Math.PI);
				c.fill();
				layout.threshold = line;
				layout.key = limit;
			} else {
				var ticks = w < 360 ? [20, 100, 1000, 10000] : [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
				ticks.forEach(function (hz) {
					if (hz > maxHz) return;
					c.fillStyle = "#243448";
					c.fillRect(Math.round(x(hz)), top, 1, h);
					c.fillStyle = "#96a9c3";
					c.fillText(hz < 1000 ? hz : hz / 1000 + "k", x(hz), bottom + 13);
				});
				if (eq) {
					c.fillStyle = "#73bdf9";
					for (var tick = 0; tick <= 80; tick += 20) c.fillText(String(-tick), left + w + 19, top + h * tick / 80);
				}
				var bars = Math.floor(w / 5);
				var bin = analyser ? analyser.context.sampleRate / analyser.fftSize : 12;
				for (var i = 0; i < bars; i++) {
					var value = -90;
					if (tap.value !== "received") {
						if (meter.spectrum) value = meter.spectrum[Math.floor(i * 96 / bars)];
					} else {
						var end = Math.ceil(20 * Math.exp(logHz * (i + 1) / bars) / bin);
						for (var j = Math.floor(20 * Math.exp(logHz * i / bars) / bin); j < Math.min(end, samples.length); j++) value = Math.max(value, samples[j]);
					}
					var bar = clamp(1 + value / 80, 0, 1) * h;
					peaks[i] = Math.max(bar, (peaks[i] || 0) - h * 0.014);
					c.fillStyle = "#23598b";
					c.fillRect(left + i * 5, bottom - bar, 4, bar);
					c.fillStyle = "#58a9ef";
					if (peaks[i] > 2) c.fillRect(left + i * 5, bottom - peaks[i], 4, 1.5);
				}
			}
			if (!eq) return;
			if (filters && !response) {
				response = new Float32Array(320);
				var hz = new Float32Array(320), mag = new Float32Array(320), phase = new Float32Array(320);
				for (var k = 0; k < hz.length; k++) hz[k] = 20 * Math.exp(logHz * k / (hz.length - 1));
				filters.forEach(function (filter) {
					filter.getFrequencyResponse(hz, mag, phase);
					for (var n = 0; n < hz.length; n++) response[n] += db(mag[n]);
				});
			}
			if (response) {
				c.lineWidth = 2.5;
				c.beginPath();
				for (var a = 0; a < response.length; a++) c.lineTo(left + w * a / (response.length - 1), y(response[a]));
				c.strokeStyle = accent;
				c.stroke();
			}
			for (var b = 0; b < 5; b++) {
				var px = x(Math.min(maxHz, current["hz" + b]));
				var shape = current["shape" + b];
				var py = y(hasGain(shape) ? current["gain" + b] : 0);
				layout.points.push([px, py]);
				c.beginPath();
				c.arc(px, py, 10, 0, 2 * Math.PI);
				c.fillStyle = b === band ? accent : "#122438";
				if (shape === "off") c.globalAlpha = 0.45;
				c.strokeStyle = accent;
				c.lineWidth = 1.5;
				c.fill();
				c.stroke();
				c.fillStyle = b === band ? "#091c29" : accent;
				c.fillText(b + 1, px, py + 0.5);
				c.globalAlpha = 1;
			}
		}
		canvas.onpointerdown = function (e) {
			if (!layout || !current) return;
			var rect = canvas.getBoundingClientRect();
			var x = e.clientX - rect.left, y = e.clientY - rect.top;
			if (selected === "eq") {
				var distance = 24, found = -1;
				layout.points.forEach(function (point, i) {
					var d = Math.hypot(point[0] - x, point[1] - y);
					if (d < distance) { distance = d; found = i; }
				});
				if (found < 0) return;
				band = found;
				makeControls();
			} else if (!layout.key || Math.abs(layout.threshold - y) > 18) return;
			moving = { rect: rect, changed: false };
			editing = true;
			canvas.setPointerCapture(e.pointerId);
		};
		canvas.onpointermove = function (e) {
			if (!moving) return;
			var x = clamp((e.clientX - moving.rect.left - layout.left) / layout.w, 0, 1);
			var y = clamp((e.clientY - moving.rect.top - layout.top) / layout.h, 0, 1);
			if (selected === "eq") {
				current["hz" + band] = Math.round(20 * Math.exp(x * layout.logHz));
				if (hasGain(current["shape" + band])) current["gain" + band] = Number((18 - 36 * y).toFixed(1));
			} else {
				current[layout.key] = Math.max(fx.effects[selected][0][3], Math.round(-80 * y));
			}
			current.enabled = true;
			moving.changed = true;
			refresh();
			preview();
		};
		canvas.onlostpointercapture = function () {
			if (moving && moving.changed) send();
			moving = null;
			editing = false;
		};

		function displayMeter(name, value) {
			var bar = find("#fx-" + name + "-meter");
			var level = db(value);
			maximum[name] = Math.max(maximum[name], value || 0);
			var max = db(maximum[name]);
			bar.title = "RMS " + decibels(db(meter[name + "RMS"])) + " dB / " + label("Peak") + " " + decibels(max) + " dB. " + label("Clear peak");
			bar.firstChild.firstChild.style.left = 100 * clamp(1 + max / 60, 0, 0.995) + "%";
			bar.firstChild.style.setProperty("--remaining", 100 * clamp(-level / 60, 0, 1) + "%");
			bar.lastChild.textContent = decibels(level);
			bar.classList.toggle("fx-clip", max >= 0);
			bar.classList.toggle("fx-hot", level >= 0);
		}
		function draw(now) {
			if (!modal.isConnected) return close();
			frame = requestAnimationFrame(draw);
			if (now - lastFrame < 40 || document.hidden) return;
			lastFrame = now;
			var peer = UUID && session.rpcs[UUID];
			if (UUID && !peer) {
				message(getTranslation("audio-compressor-disconnected"));
				setAvailable(false);
				disconnect();
				return;
			}
			if (sent && now - sent > 6000) {
				sent = 0;
				message(label("No response from the publisher"));
				if (UUID) session.sendRequest({ getAudioFX: true, audioFXInput: inputID }, UUID);
			}
			if (!state || !rate) return;
			var processing = dynamicsPlot(selected);
			if (now - lastPoll > 100) {
				lastPoll = now;
				var msg = { getAudioFXMeter: true, audioFXInput: inputID, audioFXSpectrum: processing ? false : tap.value };
				if (UUID) session.sendRequest(msg, UUID);
				else fx.request(false, msg);
			}
			if (now - meterTime > 1200) meter = {};
			displayMeter("input", meter.input);
			displayMeter("output", meter.output);
			var reading = meter[selected];
			var reduction = reading ? Math.max(0, -db(reading.gain)) : 0;
			find("#fxReduction").textContent = processing && reading ? "GR  " + reduction.toFixed(1) + " dB" : "";
			if (!processing && tap.value === "received") {
				var audio = !UUID && fx.currentAudio();
				var unavailable = UUID && session.disableViewerWebAudioPipeline;
				spectrum(UUID ? peer.streamSrc : audio && audio.destination.stream, UUID ? !unavailable && session.audioCtx : audio && audio.audioContext);
				signal.hidden = !!analyser;
				if (!analyser) signal.firstChild.textContent = getTranslation(unavailable ? "audio-compressor-unavailable" : "audio-compressor-waiting");
			} else if (!processing) {
				signal.hidden = true;
			}
			plot();
		}
		function setAvailable(available) {
			find("#fxBody").hidden = !available;
			find("footer").hidden = !available;
			tools.hidden = !available;
			versions.hidden = !available;
		}
		fx.receive = function (id, msg) {
			if (id !== UUID) return;
			if (msg.audioFXMeter) {
				if ((msg.audioFXInput || "") !== inputID) return;
				meter = msg.audioFXMeter;
				meterTime = performance.now();
				var delay = 0;
				if (meter.dynamics) delay += meter.dynamics.latency || 0;
				if (meter.limiter) delay += meter.limiter.latency || 0;
				latency.textContent = delay && rate ? Math.round(delay * 1000 / rate) + " ms" : "";
				var reading = meter[selected];
				history.push({ time: meterTime, peak: reading ? reading.peak : meter.input, gain: reading ? reading.gain : 1 });
				while (history.length && meterTime - history[0].time > 6000) history.shift();
				return;
			}
			var available = msg.audioFXPlugins ? fx.catalog(msg.audioFXPlugins) : plugins;
			if (!available) return;
			var next = fx.validate(msg.audioFXSettings, available);
			if (!next || typeof msg.audioFXRate !== "number" || !isFinite(msg.audioFXRate)) return;
			var changed = available !== plugins;
			plugins = available;
			if (inputID !== (msg.audioFXInput || "")) {
				stopImport();
				inputID = msg.audioFXInput || "";
				disconnect();
				state = null;
				moving = null;
				meter = {};
				editing = false;
			}
			// A drag preview can arrive after the pointer was released.
			if (sent && !editing && state && msg.audioFXRate && !msg.audioFXError && JSON.stringify(previous) !== JSON.stringify(next)) return;
			var inputs = Array.isArray(msg.audioFXInputs) ? msg.audioFXInputs : [];
			var list = JSON.stringify(inputs);
			if (inputList !== list) {
				inputList = list;
				target.options.length = 0;
				target.add(new Option(label("Microphone mix"), ""));
				inputs.forEach(function (track, index) {
					if (track && typeof track.id === "string") target.add(new Option(track.label || label("Microphone") + " " + (index + 1), track.id));
				});
				target.hidden = target.options.length < 2;
			}
			target.value = inputID;
			target.title = inputID && target.selectedIndex >= 0 ? target.options[target.selectedIndex].text : getTranslation("audio-compressor-scope");
			sent = 0;
			rate = msg.audioFXRate;
			setAvailable(!!rate);
			if (!rate) {
				message(getTranslation("audio-compressor-waiting"));
				return;
			}
			message(msg.audioFXError ? (plugins[msg.audioFXError] || typeof names[msg.audioFXError] === "string" ? effectName(msg.audioFXError) : "FX") + " / " + label("Unavailable, bypassed") : "");
			noise.parentNode.hidden = typeof msg.audioFXNoise !== "boolean" || (!UUID && session.roomid && session.director !== true && !session.forceMediaSettings);
			noise.checked = msg.audioFXNoise === true;
			if (!eqContext || eqContext.sampleRate !== rate) {
				try {
					var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
					eqContext = new Offline(1, 1, rate);
					filters = fx.equalizer(eqContext);
					if (current && selected === "eq") fx.setEQ(filters, current, false);
				} catch (e) { filters = null; }
				response = null;
			}
			if (editing || (!changed && state && JSON.stringify(next) === JSON.stringify(state))) return;
			if (!state) {
				maximum = { input: 0, output: 0 };
				tap.options[0].disabled = !UUID || !!inputID || session.disableViewerWebAudioPipeline;
				tap.value = tap.options[0].disabled ? "output" : "received";
				latency.textContent = "";
				past.length = future.length = 0;
				alternate = null;
				side = "A";
			}
			previous = validate(next);
			historyButtons();
			state = next;
			render();
		};
		function choose(id, trackID) {
			stopImport();
			plugins = Object.create(null);
			if (UUID && id !== UUID && session.rpcs[UUID]) session.sendRequest({ getAudioFX: false }, UUID);
			UUID = id;
			inputID = trackID || "";
			editing = false;
			disconnect();
			meter = {};
			state = null;
			moving = null;
			sent = performance.now();
			setAvailable(false);
			message(getTranslation("audio-compressor-waiting"));
			var msg = { getAudioFX: true, audioFXInput: inputID };
			if (UUID) session.sendRequest(msg, UUID);
			else fx.request(false, msg);
		}
		if (!UUID || (session.director === true && fx.currentAudio())) source.add(new Option(label("My microphone"), ""));
		if (UUID || session.director === true) {
			for (var id in session.rpcs) {
				var peer = session.rpcs[id];
				if (id !== UUID && !(peer.stats && peer.stats.info && peer.stats.info.audioFX && peer.streamSrc && peer.streamSrc.getAudioTracks().length)) continue;
				source.add(new Option(peer.label || peer.streamID || id, id));
			}
			source.value = UUID || "";
			source.onchange = function () { choose(source.value || false); };
		}
		source.disabled = source.options.length < 2;
		function close() {
			stopImport();
			cancelAnimationFrame(frame);
			if (UUID && session.rpcs[UUID]) session.sendRequest({ getAudioFX: false }, UUID);
			disconnect();
			fx.receive = null;
			modal.remove();
			backdrop.remove();
		}
		find(".modalClose").onclick = close;
		// The settings popup closes on document clicks. Keep its launcher available for focus return.
		modal.onclick = function (event) { event.stopPropagation(); };
		backdrop.onclick = function (event) {
			event.stopPropagation();
			close();
		};
		document.body.append(backdrop, modal);
		enhanceDialogAccessibility(modal);
		find(".modalClose").setAttribute("aria-label", label("Close"));
		modal.setAttribute("aria-labelledby", "fxTitle");
		find(".modalClose").focus();
		choose(UUID);
		frame = requestAnimationFrame(draw);
	};
})(session.audioFX);
