// Shared by the director, Live Studio and Podcast. Grants stay in the initiating tab.
var Meshcast = (function () {
	const origin = "https://app.meshcast.io";
	const registered = document.querySelector('meta[name="meshcast-client"]');
	const client = location.origin === "https://vdo.ninja" ? "vdo" : registered && location.protocol === "https:" && registered.content.trim();
	const anonymous = location.protocol === "https:" && location.port === "" && [
		"vdo.ninja", "www.vdo.ninja", "backup.vdo.ninja", "cdn-backup.vdo.ninja", "alt.vdo.ninja", "china.vdo.ninja",
		"rtc.ninja", "backup.rtc.ninja", "versus.cam", "dev.versus.cam", "meshcast.io", "www.meshcast.io", "app.meshcast.io"
	].includes(location.hostname);
	const redirect = location.origin + "/meshcast-callback.html";
	const scopes = { guests: "relays:publish", camera: "streams:publish", program: "streams:publish restreams:read" };
	const problems = {
		bandwidth_limit: "No bandwidth remaining.",
		stream_limit: "No stream slots left.",
		no_server: "No eligible server available.",
		managed_forwarding_required: "Choose a managed server for forwarding.",
		h264_required: "These destinations require H.264.",
		already_publishing: "Stream already in use.",
		publishing_disabled: "Publishing unavailable.",
		twitch_reconnect_required: "Reconnect Twitch in Manage.",
		twitch_check_overdue: "Check Twitch in Manage."
	};

	function encode(bytes) {
		return btoa(String.fromCharCode.apply(null, new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	}

	async function request(path, options) {
		const controller = new AbortController();
		const timer = setTimeout(function () { controller.abort(); }, 15000);
		try {
			const response = await fetch(origin + path, Object.assign({
				credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", signal: controller.signal
			}, options));
			if (response.ok) return await response.json();
			const messages = {
				400: "Reconnect to Meshcast.",
				401: "Sign in again.",
				403: "Permission required. Reconnect.",
				409: "Stream changed. Review and try again.",
				429: "Too many requests. Try again shortly."
			};
			const error = new Error(messages[response.status] || "Meshcast unavailable. Try again.");
			error.status = response.status;
			error.retry = Number(response.headers.get("Retry-After")) || 10;
			throw error;
		} catch (error) {
			if (error.status) throw error;
			throw new Error("Cannot reach Meshcast. Try again.");
		} finally {
			clearTimeout(timer);
		}
	}

	async function connect(kind) {
		if (!client || !window.crypto || !crypto.subtle || !scopes[kind]) throw new Error("Meshcast sign-in unavailable.");
		const popup = window.open("about:blank", "_blank", "popup,width=560,height=740,resizable=yes,scrollbars=yes");
		if (!popup) throw new Error("Allow popups to sign in.");
		const state = encode(crypto.getRandomValues(new Uint8Array(32)));
		const verifier = encode(crypto.getRandomValues(new Uint8Array(32)));
		const challenge = encode(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
		const params = new URLSearchParams({
			client_id: client, response_type: "code", redirect_uri: redirect, scope: scopes[kind],
			state: state, code_challenge_method: "S256", code_challenge: challenge
		});
		const result = await new Promise(function (resolve) {
			function finish(value) {
				window.removeEventListener("message", receive);
				clearInterval(timer);
				resolve(value);
			}
			function receive(event) {
				const data = event.data;
				if (event.origin !== location.origin || event.source !== popup || !data || data.type !== "meshcast-connect" || data.state !== state) return;
				finish(!data.error && data.code);
			}
			const started = Date.now();
			const timer = setInterval(function () {
				if (popup.closed || Date.now() - started > 600000) finish(null);
			}, 750);
			window.addEventListener("message", receive);
			popup.location.replace(origin + "/connect/authorize?" + params);
		});
		if (!result) return null;
		const grant = await request("/connect/token", {
			method: "POST",
			body: new URLSearchParams({ client_id: client, grant_type: "authorization_code", code: result, code_verifier: verifier, redirect_uri: redirect })
		});
		if (!grant.access_token || !grant.stream_id || !grant.scope) throw new Error("Reconnect to Meshcast.");
		const permissions = grant.scope.split(" ");
		const relay = kind === "guests";
		const path = "/api/v1/streams/" + encodeURIComponent(grant.stream_id);
		const expires = Date.now() + grant.expires_in * 1000;
		let retryAfter = 0;
		async function api(suffix, data) {
			if (Date.now() >= expires) throw Object.assign(new Error("Sign in again."), { status: 401 });
			if (Date.now() < retryAfter) throw new Error("Try again shortly.");
			const headers = { Authorization: "Bearer " + grant.access_token };
			const options = { headers: headers };
			if (data) {
				headers["Content-Type"] = "application/json";
				options.method = "POST";
				options.body = JSON.stringify(data);
			}
			try {
				return await request(path + suffix, options);
			} catch (error) {
				if (error.status === 429) retryAfter = Date.now() + error.retry * 1000;
				throw error;
			}
		}
		return {
			label: grant.label || grant.stream_id,
			canPublish: permissions.includes(relay ? "relays:publish" : "streams:publish"),
			canRead: permissions.includes("restreams:read"),
			dashboard: origin + "/dashboard",
			manage: origin + "/connect/destinations/" + encodeURIComponent(grant.stream_id),
			status: function () { return api("/restreams/status"); },
			check: function (server) {
				const query = new URLSearchParams({ mode: relay ? "relay" : "broadcast", codec: "h264", timezone_offset: new Date().getTimezoneOffset() });
				if (server) query.set("server_id", server);
				return api("/preflight?" + query);
			},
			ticket: async function (preview) {
				const issue = problem(preview, kind);
				if (issue) throw new Error(issue);
				const result = await api(relay ? "/relay" : "/whip", {
					revision: preview.revision, server_id: preview.server_id, codec: "h264"
				});
				if (!validTicket(result.whip_url) || result.server_id !== preview.server_id) throw new Error("Invalid Meshcast response.");
				return result.whip_url;
			}
		};
	}

	function validTicket(url) {
		return typeof url === "string" && /^https:\/\/app\.meshcast\.io\/api\/gateway\/whip\/wt_[A-Za-z0-9_-]+$/.test(url);
	}

	function problem(preview, kind) {
		if (!preview) return "Check the server.";
		if (kind === "camera" && preview.enabled_destinations.length) return "Choose a stream without destinations.";
		if (preview.ready !== true || !preview.server_id || !preview.revision) {
			const blocked = preview.blocked_destinations && preview.blocked_destinations[0];
			const channel = blocked && preview.enabled_destinations.find(item => item.id === blocked.id);
			return (channel ? channel.name + ". " : "") + (problems[preview.errors[0]] || "Publishing unavailable.");
		}
		return "";
	}

	function servers(select, preview) {
		select.textContent = "";
		if (!select.hasAttribute("aria-label")) select.setAttribute("aria-label", "Publishing server");
		for (const item of preview.servers || []) select.add(new Option(item.name || item.id, item.id));
		select.value = preview.server_id || "";
		select.disabled = select.options.length < 2 && select.selectedIndex !== -1;
		select.title = select.selectedIndex < 0 ? "Choose a publishing server" : select.options[select.selectedIndex].text;
		if (preview.streams_available != null) select.title += " · " + preview.streams_available + " stream slots available";
		if (preview.remaining_gb != null) select.title += " · " + Number(Number(preview.remaining_gb).toFixed(1)) + " GB left";
	}

	return { connect: connect, enabled: !!client, anonymous: anonymous, validTicket: validTicket, problem: problem, servers: servers };
})();
