import { ClapHost } from "../thirdparty/webclap/host.js?v=1";

// The publisher supplies a compiled local module. No plugin scripts or web views run here.
class AudioFXPlugin extends AudioWorkletProcessor {
	constructor(options) {
		super();
		var config = options.processorOptions;
		this.events = [];
		this.port.onmessage = event => {
			try {
				if (event.data === "stop") {
					this.stop();
				} else if (event.data === "meter") {
					this.meter();
				} else {
					this.events = event.data;
				}
			} catch (error) {
				this.stop(error);
			}
		};
		try {
			this.plugin = config.plugin;
			this.host = this.plugin ? ClapHost.of(config.module, this.plugin.id, this.plugin.memory) : ClapHost.of(config.module, "uk.co.signalsmith.basics." + config.type);
			this.host.activate(sampleRate, 128);
			if (!this.host.startProcessing()) throw new Error("WebCLAP startup failed");
			this.port.postMessage("ready");
		} catch (error) {
			this.stop(error);
		}
	}
	stop(error) {
		var host = this.host;
		this.host = null;
		if (error) this.port.postMessage({ error: error.message || "WebCLAP error" });
		if (host) host.destroy();
	}
	meter() {
		var host = this.host;
		if (!host) return;
		// Basics PAGE_POLL. After the 8-byte header and doubles come input/output peaks,
		// chorus phase, detector level and minimum linear gain since the previous poll.
		host.fromPage(Uint8Array.of(1));
		var reading = host.toPage.shift();
		if (!reading) return;
		var values = new Float32Array(reading.buffer, reading.byteOffset + 8 + reading[1] * 8, 5);
		this.port.postMessage({ peak: values[0], gain: values[4], latency: host.latency() });
	}
	process(inputs, outputs) {
		if (!this.host) return false;
		var output = outputs[0];
		try {
			this.host.render(output, 0, output[0].length, this.events, inputs[0]);
			if (this.plugin) {
				if (!this.host.lastStatus) throw new Error("WebCLAP processing failed");
				if (this.host.audioOut === 1) output[1].set(output[0]);
				for (var i = 0; i < output[0].length; i++) {
					if (!Number.isFinite(output[0][i]) || !Number.isFinite(output[1][i])) throw new Error("Invalid WebCLAP output");
				}
			}
			this.events.length = 0;
			return true;
		} catch (error) {
			for (var c = 0; c < output.length; c++) output[c].fill(0);
			this.stop(error);
			return false;
		}
	}
}
registerProcessor("audiofx-webclap", AudioFXPlugin);
