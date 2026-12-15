// These processors run on the audio thread. Allocate buffers outside process().
class AudioFXProcessor extends AudioWorkletProcessor {
	constructor() {
		super();
		this.gain = 1;
		this.peak = 0;
		this.port.onmessage = event => {
			var p = event.data;
			if (p === "stop") {
				this.stopped = true;
			} else if (p === "meter") {
				this.port.postMessage({ gain: this.gain, peak: this.peak });
				this.peak = 0;
			} else {
				this.configure(p);
			}
		};
	}
}

// Linked stereo peak detector with separate hold and gain smoothing.
class AudioFXGate extends AudioFXProcessor {
	configure(p) {
		this.threshold = Math.pow(10, p.threshold / 20);
		this.floor = Math.pow(10, -p.range / 20);
		this.hold = Math.round(p.hold * sampleRate / 1000);
		this.attack = 1 - Math.exp(-1000 / (sampleRate * p.attack));
		this.release = 1 - Math.exp(-1000 / (sampleRate * p.release));
	}
	process(inputs, outputs) {
		if (this.stopped) return false;
		var input = inputs[0];
		if (!input.length || !this.threshold) return true;
		var left = input[0];
		var right = input[1] || left;
		var out = outputs[0];
		for (var i = 0; i < left.length; i++) {
			var level = Math.max(Math.abs(left[i]), Math.abs(right[i]));
			this.peak = Math.max(this.peak, level);
			if (level >= this.threshold) this.remaining = this.hold + 1;
			if (this.remaining > 0) {
				this.remaining--;
				this.gain += (1 - this.gain) * this.attack;
			} else {
				this.gain += (this.floor - this.gain) * this.release;
			}
			out[0][i] = left[i] * this.gain;
			out[1][i] = right[i] * this.gain;
		}
		return true;
	}
}
registerProcessor("audiofx-gate", AudioFXGate);

// Wideband de-esser. A two-pole high-pass sidechain detects sibilance.
class AudioFXDeEsser extends AudioFXProcessor {
	constructor() {
		super();
		this.l1 = this.l2 = this.r1 = this.r2 = 0;
		this.envelope = 0;
	}
	configure(p) {
		var w = 2 * Math.PI * Math.min(p.hz / sampleRate, 0.475);
		var alpha = Math.sin(w) / Math.SQRT2;
		this.b0 = (1 + Math.cos(w)) / (2 * (1 + alpha));
		this.a1 = -2 * Math.cos(w) / (1 + alpha);
		this.a2 = (1 - alpha) / (1 + alpha);
		this.threshold = Math.pow(10, p.threshold / 20);
		this.floor = Math.pow(10, -p.range / 20);
		this.decay = Math.exp(-1 / (sampleRate * 0.005));
		this.attack = 1 - Math.exp(-1000 / (sampleRate * p.attack));
		this.release = 1 - Math.exp(-1000 / (sampleRate * p.release));
	}
	process(inputs, outputs) {
		if (this.stopped) return false;
		var input = inputs[0], out = outputs[0];
		if (!input.length || !this.threshold) return true;
		var left = input[0], right = input[1] || left;
		for (var i = 0; i < left.length; i++) {
			var l = this.b0 * left[i], r = this.b0 * right[i];
			var highL = l + this.l1, highR = r + this.r1;
			this.l1 = this.l2 - 2 * l - this.a1 * highL;
			this.r1 = this.r2 - 2 * r - this.a1 * highR;
			this.l2 = l - this.a2 * highL;
			this.r2 = r - this.a2 * highR;
			this.envelope = Math.max(Math.abs(highL), Math.abs(highR), this.envelope * this.decay);
			this.peak = Math.max(this.peak, this.envelope);
			var target = this.envelope > this.threshold ? Math.max(this.floor, this.threshold / this.envelope) : 1;
			this.gain += (target - this.gain) * (target < this.gain ? this.attack : this.release);
			out[0][i] = left[i] * this.gain;
			out[1][i] = right[i] * this.gain;
		}
		return true;
	}
}
registerProcessor("audiofx-deesser", AudioFXDeEsser);

class AudioFXDelay extends AudioFXProcessor {
	constructor() {
		super();
		this.left = new Float32Array(sampleRate + 1);
		this.right = new Float32Array(sampleRate + 1);
		this.index = 0;
	}
	configure(p) {
		this.time = Math.round(p.time * sampleRate / 1000);
		this.mix = p.mix / 100;
		this.feedback = p.feedback / 100;
	}
	process(inputs, outputs) {
		if (this.stopped) return false;
		var input = inputs[0], out = outputs[0];
		if (!this.time) return true;
		var left = input[0], right = input[1] || left;
		for (var i = 0; i < out[0].length; i++) {
			var address = this.index - this.time;
			if (address < 0) address += this.left.length;
			var dl = this.left[address], dr = this.right[address];
			var l = left ? left[i] : 0, r = right ? right[i] : 0;
			this.left[this.index] = l + dl * this.feedback;
			this.right[this.index] = r + dr * this.feedback;
			if (++this.index === this.left.length) this.index = 0;
			out[0][i] = l + (dl - l) * this.mix;
			out[1][i] = r + (dr - r) * this.mix;
		}
		return true;
	}
}
registerProcessor("audiofx-delay", AudioFXDelay);

class AudioFXStereo extends AudioFXProcessor {
	configure(p) {
		this.width = p.width / 100;
		this.l = 1 - Math.max(0, p.balance / 100);
		this.r = 1 + Math.min(0, p.balance / 100);
		if (p.mode === "invert" || p.mode === "invert-left") this.l *= -1;
		if (p.mode === "invert" || p.mode === "invert-right") this.r *= -1;
		this.left = p.mode === "swap" || p.mode === "right" ? 1 : 0;
		this.right = p.mode === "swap" || p.mode === "left" ? 0 : 1;
	}
	process(inputs, outputs) {
		if (this.stopped) return false;
		var input = inputs[0], out = outputs[0];
		if (!input.length || this.width === undefined) return true;
		var left = input[this.left] || input[0], right = input[this.right] || input[0];
		for (var i = 0; i < left.length; i++) {
			var mid = (left[i] + right[i]) * 0.5;
			var side = (left[i] - right[i]) * 0.5 * this.width;
			out[0][i] = (mid + side) * this.l;
			out[1][i] = (mid - side) * this.r;
		}
		return true;
	}
}
registerProcessor("audiofx-stereo", AudioFXStereo);
