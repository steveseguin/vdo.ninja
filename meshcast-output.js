// One local program publisher per producer. The account, capture and channel
// confirmations have different lifetimes. Closing capture never stops other inputs.
export function createMeshcastOutput(render, release) {
	const output = {
		connect, refresh, start, stop, disconnect, manage,
		grant: null, preview: null, reports: [], phase: "idle", error: "", busy: false
	};
	let check = 0;
	let selectedServer = "";
	let pollTimer, expiryTimer, active, editor;
	function running() {
		return output.phase === "live" || output.phase === "starting";
	}

	async function connect() {
		if (running() || output.busy) return;
		output.busy = true;
		output.error = "";
		render();
		try {
			const grant = await Meshcast.connect("program");
			if (grant) {
				disconnect();
				output.grant = grant;
				await refresh();
			}
		} catch (error) {
			output.error = error.message;
		} finally {
			output.busy = false;
			render();
		}
	}

	function manage() {
		editor = window.open(output.grant.manage, "_blank", "popup,width=880,height=790,resizable=yes,scrollbars=yes");
		if (!editor) {
			output.error = "Allow popups to manage destinations.";
			render();
		}
	}
	function onFocus() {
		if (!editor) return;
		editor = null;
		if (output.grant && !running()) refresh();
	}
	window.addEventListener("focus", onFocus);

	async function refresh(server = selectedServer) {
		const grant = output.grant;
		if (!grant || running()) return;
		const id = ++check;
		selectedServer = server;
		output.hold = false;
		output.preview = null;
		output.error = "";
		output.busy = true;
		render();
		try {
			if (!grant.canPublish) {
				if (grant.canRead) poll();
				output.error = "Monitoring only. Reconnect to publish.";
				return;
			}
			const result = await grant.check(server);
			if (id !== check) return;
			output.preview = result;
			selectedServer = result.server_id || server;
			output.error = Meshcast.problem(result, "program");
			if (!output.error && result.requires_h264 && !supportsH264()) output.error = "Use a browser with H.264 support.";
		} catch (error) {
			if (id === check) output.error = error.message;
		} finally {
			if (id === check) {
				output.busy = false;
				render();
			}
		}
	}

	function supportsH264() {
		if (!window.RTCRtpSender || !RTCRtpSender.getCapabilities || !window.RTCRtpTransceiver || !RTCRtpTransceiver.prototype.setCodecPreferences) return false;
		const caps = RTCRtpSender.getCapabilities("video");
		return caps && caps.codecs.some(codec => codec.mimeType.toLowerCase() === "video/h264");
	}

	async function poll() {
		const grant = output.grant;
		const id = check;
		if (!grant || !grant.canRead || (grant.canPublish && output.phase !== "live")) return;
		const timestamp = Date.now();
		clearTimeout(pollTimer);
		let wait = 10000;
		try {
			const result = await grant.status();
			if (grant !== output.grant || id !== check) return;
			output.reports = result.destinations.map(item => {
				const status = item.status || {};
				return { item, status, expires: timestamp + status.expires_in_seconds * 1000, timestamp };
			});
		} catch (error) {
			if (grant !== output.grant || id !== check) return;
			for (const row of output.reports) row.expires = 0;
			if (error.status === 429) wait = Math.max(wait, error.retry * 1000);
			if (error.status === 401 || error.status === 403) {
				output.error = error.message;
				render();
				return;
			}
		}
		render();
		pollTimer = setTimeout(poll, wait);
		clearTimeout(expiryTimer);
		function expire() {
			const now = Date.now();
			const times = output.reports.map(row => row.expires - now).filter(value => value > 0);
			if (times.length) expiryTimer = setTimeout(function () {
				render();
				expire();
			}, Math.min(...times) + 10);
		}
		expire();
	}

	output.channels = function () {
		const rows = [];
		for (const { item, status, expires, timestamp } of output.reports) {
			const fresh = expires > Date.now() && status.fresh;
			let label = "Unconfirmed";
			let retry = 0;
			if (fresh && !item.enabled && status.reported_state === "forwarding") label = "Stopping";
			else if (fresh && status.applied) {
				if (!item.enabled || status.state === "stopped") label = "Stopped";
				else if (status.state === "forwarding") label = "Forwarding";
				else if (status.state === "retrying") {
					retry = timestamp + status.retry_in_seconds * 1000;
					const seconds = Math.ceil((retry - Date.now()) / 1000);
					label = seconds > 0 ? "Retry in " + seconds + "s" : "Retrying";
				} else if (status.state === "failed") label = "Failed";
				else if (status.state === "stalled") label = "Stalled";
				else if (status.state === "starting") label = "Starting";
			}
			if (item.enabled !== false || label === "Stopping") rows.push({ name: item.name, label, retry });
		}
		return rows;
	};

	output.updateRetry = function (badge, channel, translate) {
		if (!channel.retry) return;
		function tick() {
			if (!badge.isConnected) return;
			const seconds = Math.ceil((channel.retry - Date.now()) / 1000);
			badge.textContent = translate(seconds > 0 ? "Retry in " + seconds + "s" : "Retrying");
			if (seconds > 0) setTimeout(tick, 1000);
		}
		setTimeout(tick, 1000);
	};

	function removeResource(resource) {
		if (resource) fetch(resource, { method: "DELETE", credentials: "omit", keepalive: true, redirect: "error", referrerPolicy: "no-referrer" }).catch(function () {});
	}

	async function start(stream) {
		const preview = output.preview;
		if (!preview || !preview.ready || output.error || output.busy || active) return;
		const grant = output.grant;
		const job = {};
		active = job;
		// A successful status response replaces the preview, even when it contains no channels.
		output.reports = preview.enabled_destinations.map(item => ({ item, status: {} }));
		output.error = "";
		output.phase = "starting";
		render();
		try {
			if (!stream.getAudioTracks().some(t => t.readyState === "live") || !stream.getVideoTracks().some(t => t.readyState === "live")) {
				throw new Error("Preview video and audio before going live.");
			}
			const pc = new RTCPeerConnection();
			job.pc = pc;
			for (const track of stream.getTracks()) {
				const sender = pc.addTransceiver(track, { direction: "sendonly", streams: [stream] });
				if (track.kind === "video" && supportsH264() && sender.setCodecPreferences) {
					sender.setCodecPreferences(RTCRtpSender.getCapabilities("video").codecs.filter(c => c.mimeType.toLowerCase() === "video/h264"));
				}
				track.addEventListener("ended", () => { if (active === job) stop("Capture ended."); }, { once: true });
			}
			pc.onconnectionstatechange = function () {
				if (active !== job) return;
				if (pc.connectionState === "connected") {
					clearTimeout(job.timeout);
					output.phase = "live";
					render();
					poll();
				} else if (pc.connectionState === "failed" || pc.connectionState === "closed") stop("Publisher disconnected.");
				else if (pc.connectionState === "disconnected") {
					output.phase = "starting";
					check++;
					clearTimeout(pollTimer);
					clearTimeout(expiryTimer);
					clearTimeout(job.timeout);
					job.timeout = setTimeout(() => { if (active === job) stop("Publisher disconnected."); }, 15000);
					for (const row of output.reports) row.expires = 0;
					render();
				}
			};
			job.timeout = setTimeout(() => { if (active === job) stop("Publisher connection timed out."); }, 35000);
			await pc.setLocalDescription(await pc.createOffer());
			if (pc.iceGatheringState !== "complete") await new Promise(resolve => {
				pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === "complete") resolve(); };
				setTimeout(resolve, 2500);
			});
			if (active !== job) return;
			const url = await grant.ticket(preview);
			if (active !== job) return;
			const response = await fetch(url, {
				method: "POST", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
				headers: { "Content-Type": "application/sdp" }, body: pc.localDescription.sdp
			});
			if (!response.ok) throw new Error("Meshcast rejected the upload. Check the stream and retry.");
			const location = response.headers.get("Location");
			if (location) {
				const resource = new URL(location, url);
				if (resource.origin === new URL(url).origin) job.resource = resource.href;
			}
			if (active !== job) return removeResource(job.resource);
			const sdp = await response.text();
			if (preview.requires_h264 && !/a=rtpmap:\d+ H264\//i.test(sdp)) throw new Error("Meshcast needs H.264 for RTMP.");
			if (active === job) await pc.setRemoteDescription({ type: "answer", sdp });
		} catch (error) {
			if (active !== job) return;
			stop(error.message);
		}
	}

	function stop(message) {
		const job = active;
		active = null;
		check++;
		clearTimeout(pollTimer);
		clearTimeout(expiryTimer);
		if (job) {
			clearTimeout(job.timeout);
			if (job.pc) job.pc.close();
			removeResource(job.resource);
		}
		const protection = job && job.resource && output.preview && output.preview.reconnect_protection;
		output.hold = !!(output.grant && protection);
		output.phase = "idle";
		output.busy = false;
		output.reports = [];
		output.preview = null;
		output.error = message || "";
		release();
		render();
	}

	function disconnect() {
		output.grant = null;
		selectedServer = "";
		editor = null;
		stop();
	}
	function dispose() {
		window.removeEventListener("focus", onFocus);
		window.removeEventListener("pagehide", dispose);
		disconnect();
	}
	output.dispose = dispose;
	window.addEventListener("pagehide", dispose);
	return output;
}
