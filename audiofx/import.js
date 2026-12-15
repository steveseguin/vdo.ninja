import { ClapHost } from "../thirdparty/webclap/host.js?v=1";
import { bundleOf, memoryImportOf } from "../thirdparty/webclap/bundle.js?v=1";

// Inspect and audition a local module away from the call. Never open the bundle's web page.
function describe(host, rate) {
	if (![1, 2].includes(host.audioIn) || ![1, 2].includes(host.audioOut)) return;
	var fields = [];
	for (var param of host.params) {
		if (param.readonly || param.hidden || param.max <= param.min) continue;
		if (fields.length >= 96) return;
		var span = param.max - param.min;
		var step = param.stepped ? 1 : Math.pow(10, Math.floor(Math.log10(span)) - 3);
		var field = ["p" + param.id, param.name.slice(0, 48) || "#" + param.id, param.init, param.min, param.max, step, ""];
		if (param.stepped && Number.isInteger(param.min) && Number.isInteger(param.max) && span <= 32) {
			var options = [];
			for (var n = param.min; n <= param.max; n++) options.push((host.valueToText(param.id, n) || String(n)).slice(0, 32));
			field.push(options);
		}
		fields.push(field);
	}
	host.activate(rate, 128);
	if (!host.startProcessing()) return;
	var input = [new Float32Array(128).fill(0.01), new Float32Array(128).fill(0.01)];
	var output = [new Float32Array(128), new Float32Array(128)];
	for (var i = 0; i < 8; i++) {
		host.render(output, 0, 128, [], input);
		if (!host.lastStatus || !output[0].every(Number.isFinite) || !output[1].every(Number.isFinite)) return;
	}
	return { name: host.descriptor.name.slice(0, 48), fields: fields };
}

self.onmessage = async function (event) {
	try {
		var file = event.data.file;
		var bytes = new Uint8Array(await file.arrayBuffer());
		if (/\.(tar\.gz|tgz)$/i.test(file.name)) {
			if (typeof DecompressionStream === "undefined") return self.postMessage({ unpack: true });
			bytes = (await bundleOf(bytes)).module;
		}
		var module = await WebAssembly.compile(bytes);
		var memory = memoryImportOf(bytes);
		var digest = await crypto.subtle.digest("SHA-256", bytes);
		var key = "wclap-" + Array.from(new Uint8Array(digest, 0, 16), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
		var first = ClapHost.of(module, undefined, memory);
		var ids = first.plugins;
		var plugins = [];
		for (var i = 0; i < ids.length && i < 16; i++) {
			var host = null;
			try {
				host = i ? ClapHost.of(module, ids[i], memory) : first;
				var info = describe(host, event.data.rate);
				if (info) plugins.push({ type: key + "-" + i, id: ids[i], channels: host.audioIn, info: info });
			} catch (e) {
				// A bundle can contain instruments and effects with different requirements.
			} finally {
				if (host) host.destroy();
			}
		}
		self.postMessage({ plugins: plugins, module: module, memory: memory });
	} catch (e) {
		self.postMessage({ plugins: [] });
	}
};
