import { createMeshcastOutput } from "../meshcast-output.js?ver=1";
import { initChat } from "./chat.js?ver=20261229-1";
import { guestLabelText } from "../core/legacy/label-text.js?v=3";

const root = document.getElementById("studio-root");
const roomForm = document.getElementById("room-form");
const roomNameInput = document.getElementById("room-name");
const roomPasswordInput = document.getElementById("room-password");
const randomRoomButton = document.getElementById("random-room");
const directorFrame = document.getElementById("director-frame");
const stage = document.getElementById("stage");
const stageOverlay = document.getElementById("stage-overlay");
const guidesButton = document.getElementById("toggle-guides");
const restoreButton = document.getElementById("restore-layout");
const restoreGuests = document.getElementById("restore-guests");
let previousPreset = null;
// Keep backstage positions with this arrangement only, outside saved shows and output.
const removedBoxes = new WeakMap();
const stageEmpty = document.getElementById("stage-empty");
const presetButtons = document.querySelectorAll(".layout-preset");
const layoutPresets = Array.from(presetButtons, button => button.dataset.preset);
const customLayoutList = document.getElementById("custom-layout-list");
const layoutScroll = document.getElementById("layout-scroll");
const scrollBack = document.getElementById("layout-scroll-back");
const scrollForward = document.getElementById("layout-scroll-forward");
const saveLayoutButton = document.getElementById("save-layout");
const layoutDialog = document.getElementById("layout-dialog");
const savedLayout = document.getElementById("saved-layout");
const layoutName = document.getElementById("layout-name");
const deleteLayoutButton = document.getElementById("layout-delete");
let layoutToSave = null;
let selectedCustomLayout = null;
const boxInspector = document.getElementById("box-inspector");
const boxInspectorTitle = document.getElementById("box-inspector-title");
const boxSlot = document.getElementById("box-slot");
const sceneList = document.getElementById("scene-list");
const sourceList = document.getElementById("source-list");
const activeSceneTitle = document.getElementById("active-scene-title");
const connectionStatus = document.getElementById("connection-status");
const joinSoundButton = document.getElementById("toggle-join-sound");
const audioInvite = document.getElementById("invite-audio-only");
const hidePreview = document.getElementById("invite-no-preview");
const passwordPrompt = document.getElementById("invite-password-prompt");
const meshcastMonitor = document.getElementById("meshcast-monitor");
let meshcastPublisher = null;
const toast = document.getElementById("toast");

const params = new URLSearchParams(window.location.search);
const language = params.get("ln") || params.get("language");
let studioText = {};
const DEFAULT_POLL_MS = 1400;
const REQUEST_TIMEOUT_MS = 3500;
const STORAGE_PREFIX = "studio.session.";
const STORAGE_WARNING = "Storage unavailable. Export a template to keep your changes.";
const JOIN_SOUND_STORAGE_KEY = "studio.joinSound";
const MESHCAST_STORAGE_KEY = "studio.meshcast.whipEndpoint";
const TEMPLATE_VERSION = 1;
const APP_STATE_VERSION = 4;
const THUMBNAIL_REFRESH_MS = 5000;
const DISCONNECTED_SOURCE_RETENTION_MS = 30000;
const SAMPLE_SOURCES = [
	{ label: "Sample Host", color: "#2457d6", loudness: 42 },
	{ label: "Sample Guest", color: "#13a66f", loudness: 28 },
	{ label: "Screen Share", color: "#8b5cf6", loudness: 0, screenSharing: true }
];

let storedJoinSound = false;
let sessionSaveBlocked = false;
try {
	storedJoinSound = localStorage.getItem(JOIN_SOUND_STORAGE_KEY) === "1";
} catch (error) {
	storedJoinSound = false;
}

const state = {
	room: params.get("room") || params.get("r") || params.get("director") || params.get("dir") || "",
	password: params.get("password") || params.get("pass") || params.get("pw") || "",
	inviteHash: null,
	iframeReady: false,
	sourceSnapshotReady: false,
	pollTimer: null,
	thumbnailTimer: null,
	audioContext: null,
	joinSound: storedJoinSound,
	pendingRequests: new Map(),
	activeSceneId: "auto",
	lastAppliedSceneId: null,
	featuredChat: "",
	selectedBoxId: null,
	pendingDeleteSceneId: null,
	pendingDeleteTimer: null,
	dragOperation: null,
	sources: new Map(),
	placeholders: [],
	scenes: [],
	customLayouts: [],
	sceneOptions: { transition: null, labels: null, transparent: null },
	output: {
		status: "No output window opened",
		mode: "idle"
	},
	brand: {
		background: "#05070d",
		radius: 10,
		labels: true
	}
};

const defaultScenes = [
	{
		id: "scene_1",
		name: "Scene 1",
		auto: true,
		layout: []
	}
];

function clone(value) {
	return JSON.parse(JSON.stringify(value));
}

function tr(text) {
	return studioText["studio-" + text.toLowerCase().replace(/\W+/g, "-")] || text;
}

// The embedded director and its translation helpers load only after room selection.
async function translateRoomGate() {
	var lang = language;
	try {
		if (!params.has("ln") && !params.has("language")) lang = localStorage.getItem("vdo_ninja_language");
		if (!lang) return;
		var link = document.querySelector(".studio-switch");
		if (language) link.search = "?ln=" + encodeURIComponent(language);
		var auto = lang === "auto";
		if (auto) lang = navigator.language.toLowerCase().replace("_", "-");
		if (!/^[a-z0-9-]+$/i.test(lang)) return;
		var response = await fetch("../translations/" + lang + ".json?v=8");
		if (!response.ok && auto && lang.includes("-")) {
			lang = lang.split("-")[0];
			response = await fetch("../translations/" + lang + ".json?v=8");
		}
		if (!response.ok) return;
		var catalog = await response.json();
		roomForm.lang = lang;
		if (catalog.titles && catalog.titles["studio-random-room"]) randomRoomButton.title = catalog.titles["studio-random-room"];
		roomForm.querySelectorAll("[data-translate]").forEach(function (element) {
			var text = catalog.innerHTML && catalog.innerHTML[element.dataset.translate];
			if (text) element.textContent = text;
		});
		if (catalog.placeholders && catalog.placeholders.optional) roomPasswordInput.placeholder = catalog.placeholders.optional;
	} catch (error) {
		// Keep the English labels when storage or the selected language is unavailable.
	}
}

function resizeStage() {
	// The inspector and wrapped toolbar reduce the space available to the preview.
	const shell = stage.parentElement;
	if (window.matchMedia("(max-width: 1000px)").matches) {
		stage.style.width = "";
		shell.style.minHeight = "";
		return;
	}
	const style = window.getComputedStyle(shell);
	const width = shell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
	const controls = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.rowGap) + boxInspector.offsetHeight;
	shell.style.minHeight = controls + 144 + "px";
	const height = shell.clientHeight - controls;
	stage.style.width = Math.max(0, Math.min(1180, width, height * 16 / 9)) + "px";
}

function createId(prefix) {
	return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeRoomName(value) {
	// Match the room name used by the embedded director and guest pages.
	return (value || "")
		.trim()
		.replace(/[\W]+/g, "_")
		.slice(0, 30);
}

function randomRoomName() {
	return `show-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

function getActiveScene() {
	return state.scenes.find(scene => scene.id === state.activeSceneId) || state.scenes[0];
}

function sessionStorageKey() {
	return `${STORAGE_PREFIX}${state.room || "default"}`;
}

function showMeshcastSettings(show) {
	document.getElementById("meshcast-settings").hidden = !show;
	document.getElementById("meshcast-settings-toggle").setAttribute("aria-expanded", String(show));
}

function readMeshcastEndpoint() {
	var endpoint = document.getElementById("meshcast-endpoint").value.trim();
	var status = document.getElementById("meshcast-storage-status");
	try {
		// Stream Links offers both a raw WHIP URL and a VDO.Ninja publish link.
		var link = /^https:\/\/vdo\.ninja\/\?/i.test(endpoint);
		if (link) {
			var params = new URL(endpoint).searchParams;
			endpoint = params.get("whip") || params.get("meshcast2") || "";
		}
		if (/^pk_[A-Za-z0-9_-]+$/.test(endpoint)) {
			return "https://app.meshcast.io/api/gateway/whip/" + endpoint;
		}
		var url = new URL(endpoint);
		if (link && url.origin !== "https://app.meshcast.io") {
			status.textContent = tr("Use Copy WHIP in Meshcast Stream Links.");
			return "";
		}
		if (url.hostname === "app.meshcast.io" && !/^\/api\/gateway\/(whip\/.+|[^/]+\/whip\/?$)/.test(url.pathname)) {
			status.textContent = tr("Choose Publish video, then Copy WHIP.");
			return "";
		}
		if (url.protocol === "https:" || url.protocol === "http:") {
			return endpoint;
		}
	} catch (error) {
		// Keep private publishing URLs out of error logs.
	}
	status.textContent = tr("Paste a Meshcast WHIP URL or publish key.");
	return "";
}

function saveMeshcastEndpoint() {
	var remember = document.getElementById("remember-meshcast");
	var status = document.getElementById("meshcast-storage-status");
	var endpoint = "";
	if (remember.checked) {
		endpoint = readMeshcastEndpoint();
		if (!endpoint) {
			return;
		}
	}
	try {
		if (remember.checked) {
			localStorage.setItem(MESHCAST_STORAGE_KEY, endpoint);
			status.textContent = tr("Private URL saved in this browser.");
		} else {
			localStorage.removeItem(MESHCAST_STORAGE_KEY);
			status.textContent = tr("Private URL is not saved.");
		}
		document.getElementById("meshcast-saved").hidden = !remember.checked;
	} catch (error) {
		showMeshcastSettings(true);
		status.textContent = "Browser storage is unavailable. Saved settings could not be changed. You can still Go Live; use browser site settings to clear a previously saved URL.";
	}
}

function loadMeshcastEndpoint() {
	try {
		var endpoint = localStorage.getItem(MESHCAST_STORAGE_KEY);
		if (endpoint) {
			document.getElementById("meshcast-endpoint").value = endpoint;
			document.getElementById("remember-meshcast").checked = true;
			document.getElementById("meshcast-saved").hidden = false;
			document.getElementById("meshcast-storage-status").textContent = tr("Using the saved private URL.");
		}
	} catch (error) {
		document.getElementById("meshcast-storage-status").textContent = "Browser storage is unavailable. Paste your WHIP URL to Go Live for this visit.";
	}
}

function saveSession() {
	if (!state.room || sessionSaveBlocked) {
		return false;
	}
	const payload = {
		activeSceneId: state.activeSceneId,
		lastAppliedSceneId: state.lastAppliedSceneId,
		version: APP_STATE_VERSION,
		restoreGuests: restoreGuests.checked,
		scenes: state.scenes,
		customLayouts: state.customLayouts,
		sceneOptions: state.sceneOptions,
		brand: state.brand,
		placeholders: state.placeholders
	};
	try {
		localStorage.setItem(sessionStorageKey(), JSON.stringify(payload));
		return true;
	} catch (error) {
		console.warn("Unable to save studio session", error);
		return false;
	}
}

function loadSession() {
	sessionSaveBlocked = false;
	clearPendingSceneDelete(false);
	state.scenes = clone(defaultScenes);
	state.customLayouts = [];
	state.activeSceneId = "scene_1";
	state.lastAppliedSceneId = null;
	state.placeholders = [];
	state.sceneOptions = normalizeSceneOptions();
	restoreGuests.checked = false;
	let original = null;
	let damaged = false;
	try {
		original = localStorage.getItem(sessionStorageKey());
		const saved = JSON.parse(original || "null");
		if (saved && saved.version === APP_STATE_VERSION && Array.isArray(saved.scenes) && saved.scenes.length) {
			restoreGuests.checked = saved.restoreGuests === true;
			const scenes = [];
			saved.scenes.forEach((scene, index) => {
				try {
					const restored = normalizeTemplateScene(scene, index);
					scenes.push(restored);
					if (scene.id === saved.activeSceneId) state.activeSceneId = restored.id;
				} catch (error) { damaged = true; }
			});
			if (scenes.length) state.scenes = scenes;
			state.customLayouts = readCustomLayouts(saved, scenes, () => { damaged = true; });
			if (Array.isArray(saved.placeholders)) saved.placeholders.forEach((item, index) => {
				try { state.placeholders.push(normalizePlaceholders([item], index)[0]); }
				catch (error) { damaged = true; }
			});
			state.brand = normalizeBrand(saved.brand);
			state.sceneOptions = normalizeSceneOptions(saved.sceneOptions);
		} else if (saved) damaged = true;
	} catch (error) {
		damaged = true;
		if (original === null) sessionSaveBlocked = true;
		console.warn("Unable to load studio session", error);
	}
	if (damaged && original) {
		try {
			localStorage.setItem(sessionStorageKey() + ".recovery." + Date.now(), original);
			showToast("Recovered valid saved items. The original session is kept in this browser as a recovery copy.");
		} catch (error) {
			sessionSaveBlocked = true;
			showToast("Saved data could not be recovered safely. Automatic saving is paused to preserve it.");
		}
	}
	if (!state.scenes.some(scene => scene.id === state.activeSceneId)) {
		state.activeSceneId = state.scenes[0].id;
	}
	if (state.lastAppliedSceneId && !state.scenes.some(scene => scene.id === state.lastAppliedSceneId)) {
		state.lastAppliedSceneId = null;
	}
}

function normalizeTemplateScene(scene, index) {
	if (!scene || typeof scene !== "object" || !Array.isArray(scene.layout)) {
		throw new Error("Invalid scene");
	}
	const name =
		String(scene.name || `Scene ${index + 1}`)
			.trim()
			.slice(0, 48) || `Scene ${index + 1}`;
	const layout = scene.layout.map((item, itemIndex) => {
		if (!item || typeof item !== "object") {
			throw new Error("Invalid layout item");
		}
		return {
			id: createId("box"),
			streamID: typeof item.streamID === "string" ? item.streamID : "",
			slot: Number.isFinite(parseInt(item.slot, 10)) && parseInt(item.slot, 10) >= 0 ? parseInt(item.slot, 10) : itemIndex,
			label: typeof item.label === "string" ? item.label.slice(0, 80) : "",
			x: clamp(parseFloat(item.x) || 0, 0, 99),
			y: clamp(parseFloat(item.y) || 0, 0, 99),
			w: clamp(parseFloat(item.w) || 40, 7, 100),
			h: clamp(parseFloat(item.h) || 36, 8, 100),
			z: parseInt(item.z, 10) || itemIndex + 1,
			cover: item.cover !== false
		};
	});
	layout.forEach(item => {
		item.x = clamp(item.x, 0, 93);
		item.y = clamp(item.y, 0, 92);
		item.w = clamp(item.w, 7, 100 - item.x);
		item.h = clamp(item.h, 8, 100 - item.y);
	});
	return {
		id: createId("scene"),
		name,
		auto: Boolean(scene.auto) && !layout.length,
		preset: !scene.auto && scene.preset !== "auto" && layoutPresets.includes(scene.preset) ? scene.preset : "",
		layout
	};
}

function normalizeSceneOptions(options) {
	options = options || {};
	return {
		transition: typeof options.transition === "number" && Number.isFinite(options.transition) ? clamp(Math.round(options.transition), 0, 5000) : null,
		labels: typeof options.labels === "boolean" ? options.labels : null,
		transparent: typeof options.transparent === "boolean" ? options.transparent : null,
		useBackground: options.useBackground === true
	};
}

function normalizeBrand(brand) {
	brand = brand || {};
	return {
		background: /^#[0-9a-f]{6}$/i.test(brand.background || "") ? brand.background : state.brand.background,
		radius: clamp(parseInt(brand.radius, 10) || 0, 0, 32),
		labels: brand.labels !== false
	};
}

function normalizePlaceholders(placeholders, offset = 0) {
	if (!Array.isArray(placeholders)) {
		return [];
	}
	return placeholders.map((item, index) => {
		index += offset;
		if (!item || typeof item !== "object") {
			throw new Error("Invalid guest slot");
		}
		let slot = parseInt(item.slot, 10);
		if (!Number.isFinite(slot) || !slot) {
			slot = index + 1;
		}
		return {
			streamID: createId("placeholder"),
			label: String(item.label || `Guest Slot ${index + 1}`).slice(0, 80),
			slot: Math.max(1, slot),
			placeholder: true,
			sample: item.sample === true,
			color: /^#[0-9a-f]{6}$/i.test(item.color || "") ? item.color : "#2457d6",
			screenSharing: item.screenSharing === true,
			loudness: clamp(parseInt(item.loudness, 10) || 0, 0, 100)
		};
	});
}

function exportTemplate() {
	const payload = {
		app: "vdo.ninja.studio",
		version: TEMPLATE_VERSION,
		exportedAt: new Date().toISOString(),
		scenes: state.scenes,
		customLayouts: state.customLayouts,
		sceneOptions: state.sceneOptions,
		brand: state.brand,
		placeholders: state.placeholders
	};
	if (window.obsstudio) {
		const input = document.getElementById("obs-export-json");
		input.value = JSON.stringify(payload, null, "\t");
		document.getElementById("obs-export-filename").textContent = `${state.room || "studio"}-template.json`;
		document.getElementById("obs-export").classList.remove("hidden");
		input.focus();
		input.select();
		return;
	}
	const blob = new Blob([JSON.stringify(payload, null, "\t")], { type: "application/json" });
	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = `${state.room || "studio"}-template.json`;
	link.click();
	URL.revokeObjectURL(link.href);
	showToast("Template exported");
}

// Mixer saves guest slots from zero. A null entry still occupies its slot.
function mixerScenes(payload) {
	const settings = payload.settings || {};
	const layouts = Array.isArray(payload.layouts) ? payload.layouts : [payload];
	const scenes = [];
	layouts.forEach((layout, index) => {
		const items = [];
		function addBox(box, slot, streamID = "") {
			if (box === null) return;
			if (!box || typeof box !== "object" || Array.isArray(box)) throw new Error("Invalid Mixer box");
			if (box.iframeSrc) return;
			if (box.slot != null) slot = Number(box.slot);
			if (!Number.isSafeInteger(slot) || slot < 0) throw new Error("Invalid Mixer slot");
			let { x, y, w, h } = box;
			if (box.wp != null) {
				const height = Number(settings.pixelDensity);
				const width = Math.floor(height * Number(settings.aspectRatio));
				if (!(width > 0 && height > 0)) throw new Error("Missing Mixer canvas size");
				x = box.xp * 100 / width;
				y = box.yp * 100 / height;
				w = box.wp * 100 / width;
				h = box.hp * 100 / height;
			}
			if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) throw new Error("Invalid Mixer dimensions");
			const z = parseInt(box.zIndex, 10) || parseInt(box.z, 10) || 0;
			const cover = box.cover == null ? box.c !== false : box.cover !== false;
			items.push({ streamID, slot, x, y, w, h, z, cover });
		}
		if (Array.isArray(layout)) {
			layout.forEach((box, slot) => addBox(box, slot));
		} else {
			// Combined JSON keys identify pinned streams. The empty key holds unassigned boxes.
			for (const id of Object.keys(layout)) {
				if (!id && Array.isArray(layout[id])) {
					layout[id].forEach((box, slot) => addBox(box, slot));
				} else {
					if (!directorFrame.contentWindow.isValidStreamID(id)) throw new Error("Invalid Mixer stream");
					addBox(layout[id], items.length, id);
				}
			}
		}
		if (!items.length) return;
		items.sort((a, b) => a.z - b.z);
		items.forEach((item, i) => { item.z = i + 1; });
		const name = (Array.isArray(payload.obsScenes) && payload.obsScenes[index]) || "Mixer " + (index + 1);
		scenes.push(normalizeTemplateScene({ name, layout: items }, index));
	});
	if (!scenes.length) throw new Error("No Mixer layouts");
	return scenes;
}

function importTemplateFile(file) {
	if (!file) {
		return;
	}
	const reader = new FileReader();
	reader.onload = () => {
		try {
			const payload = JSON.parse(reader.result);
			if (payload && typeof payload === "object" && !("scenes" in payload)) {
				const imported = mixerScenes(payload);
				// Adding Mixer scenes must not change the program or replace a saved show.
				state.scenes = state.scenes.concat(imported);
				for (const scene of imported) addCustomLayout(state.customLayouts, scene);
				renderCustomLayouts();
				renderScenes();
				syncSceneActionButtons();
				showToast(saveSession() ? "Mixer layouts added" : STORAGE_WARNING);
				return;
			}
			if (!payload || !Array.isArray(payload.scenes) || !payload.scenes.length) {
				throw new Error("Missing scenes");
			}
			const scenes = payload.scenes.map(normalizeTemplateScene);
			const customLayouts = readCustomLayouts(payload, scenes);
			let brand = state.brand;
			let placeholders = state.placeholders;
			if (payload.brand && typeof payload.brand === "object") {
				brand = normalizeBrand(payload.brand);
			}
			if (Array.isArray(payload.placeholders)) {
				placeholders = normalizePlaceholders(payload.placeholders);
			}
			clearPendingSceneDelete(false);
			state.scenes = scenes;
			state.customLayouts = customLayouts;
			state.activeSceneId = scenes[0].id;
			state.lastAppliedSceneId = null;
			state.selectedBoxId = null;
			state.brand = brand;
			state.placeholders = placeholders;
			state.sceneOptions = normalizeSceneOptions(payload.sceneOptions);
			renderCustomLayouts();
			renderAll();
			showToast(applySceneToFrame() ? "Template imported" : STORAGE_WARNING);
		} catch (error) {
			showToast("Invalid template file");
		} finally {
			document.getElementById("template-file").value = "";
		}
	};
	reader.readAsText(file);
}

function showToast(message) {
	toast.textContent = tr(message);
	toast.dataset.show = "true";
	clearTimeout(toast.hideTimer);
	toast.hideTimer = setTimeout(() => {
		toast.dataset.show = "false";
	}, 1800);
}

function setStatus(text, mode = "idle") {
	connectionStatus.textContent = tr(text);
	connectionStatus.dataset.state = mode;
}

function setOutputStatus(text, mode = "idle") {
	state.output.status = text;
	state.output.mode = mode;
	const status = document.getElementById("output-status");
	if (!status) {
		return;
	}
	status.dataset.state = mode;
	const value = status.querySelector(".output-status__value");
	text = tr(text);
	if (value && value.textContent !== text) {
		value.textContent = text;
	}
}

function refreshMeshcastPublisher() {
	if (!meshcastPublisher) return;
	var doc;
	try {
		if (!meshcastPublisher.closed) doc = meshcastPublisher.document;
	} catch (error) {
		// The publisher window navigated to another site.
	}
	if (!doc) {
		meshcastPublisher = null;
		meshcastMonitor.classList.add("hidden");
		setOutputStatus("Meshcast publisher closed or unavailable");
		return;
	}
	if (!doc.documentElement) return;
	var status = doc.documentElement.dataset.meshcastPublish;
	var label = status ? meshcastPublisher.getTranslation("meshcast-publish-" + status) : "Meshcast publisher";
	var message = doc.querySelector("#meshcastPublishError p");
	var text = message ? message.textContent : label;
	if (status === "no-audio") text = meshcastPublisher.getTranslation("meshcast-publish-share-audio");
	if (meshcastMonitor.dataset.message === text) return;
	meshcastMonitor.dataset.message = text;
	meshcastMonitor.classList.remove("hidden");
	if (status === "connected") {
		meshcastMonitor.dataset.state = "live";
	} else if (status === "no-audio") {
		meshcastMonitor.dataset.state = "warning";
	} else if (status === "failed") {
		meshcastMonitor.dataset.state = "error";
	} else {
		meshcastMonitor.dataset.state = "idle";
	}
	meshcastMonitor.querySelector("span").textContent = label;
	setOutputStatus(status ? text : "Select the publisher tab and include tab audio", meshcastMonitor.dataset.state);
}

function setupMultistream() {
	const manual = document.getElementById("meshcast-manual");
	const panel = document.getElementById("multistream-output");
	const saved = document.getElementById("meshcast-endpoint").value;
	if (!window.Meshcast || !Meshcast.enabled) {
		// Publishing to a private WHIP URL doesn't require account access or anonymous relays.
		manual.hidden = false;
		return;
	}
	let publisher, stream, watch;
	const output = createMeshcastOutput(render, release);
	const change = button("Connect", async () => {
		if (meshcastPublisher && !meshcastPublisher.closed) return meshcastPublisher.focus();
		change.disabled = true;
		await output.connect();
		change.disabled = false;
		if (output.grant || output.error) {
			manual.hidden = true;
			panel.hidden = false;
		}
	}, "Choose a Meshcast stream to use with this show.");
	manual.querySelector(".panel-heading a").replaceWith(change);
	manual.hidden = !saved;
	panel.hidden = !!saved;

	function button(label, handler, hint) {
		const element = document.createElement("button");
		element.type = "button";
		element.className = "button button--secondary";
		element.textContent = tr(label);
		if (hint) element.title = tr(hint);
		element.onclick = handler;
		return element;
	}

	function line(className, text) {
		const element = document.createElement("div");
		element.className = className;
		if (text) element.textContent = text;
		panel.appendChild(element);
		return element;
	}

	function heading(title, label, action) {
		const row = line("panel-heading");
		const h2 = document.createElement("h2");
		if (!output.grant) h2.dataset.translate = "studio-multistream";
		h2.textContent = title;
		h2.title = title;
		row.appendChild(h2);
		if (label) row.appendChild(button(label, action));
	}

	function release() {
		clearInterval(watch);
		if (stream) stream.getTracks().forEach(track => track.stop());
		if (publisher && !publisher.closed) publisher.close();
		if (publisher) {
			meshcastMonitor.classList.add("hidden");
			setOutputStatus("Publisher closed");
		}
		stream = null;
		publisher = null;
	}

	function preview() {
		const url = new URL(buildSceneUrl());
		// Never inherit an input publisher or a private key into an account preview.
		for (const name of ["meshcast", "meshcast1", "meshcast2", "meshcast2screen", "whippush", "whipout", "pushwhip", "whippushtoken", "whipouttoken", "pushwhiptoken", "recordwindow", "publish"]) url.searchParams.delete(name);
		url.searchParams.set("cleanviewer", "");
		url.searchParams.set("nopush", "");
		url.searchParams.set("nosettings", "");
		const win = openUrl(url.href, "Share the scene tab with audio");
		if (!win) return;
		publisher = win;
		render();
		let installed = false;
		watch = setInterval(function () {
			if (publisher !== win) return;
			if (win.closed) return output.stop();
			try {
				if (win.location.href === "about:blank") return;
				const doc = win.document;
				const panel = doc.getElementById("publishSettings");
				if (installed || !panel || doc.readyState !== "complete") return;
				installed = true;
				panel.classList.add("record-only");
				panel.style.display = "block";
				panel.querySelector("h3").textContent = tr("Preview") + " " + getActiveScene().name;
				const help = panel.querySelector("small");
				help.textContent = tr("Choose this tab and include tab audio. Start broadcasting from Studio.");
				const share = doc.getElementById("startPublishingButton");
				share.classList.remove("hidden");
				share.textContent = tr("Share tab for preview");
				share.onclick = async function () {
					share.disabled = true;
					try {
						const capture = await win.navigator.mediaDevices.getDisplayMedia({
							video: { displaySurface: "browser" }, audio: true, preferCurrentTab: true, selfBrowserSurface: "include"
						});
						if (publisher !== win || !capture.getAudioTracks().length || !capture.getVideoTracks().length) {
							capture.getTracks().forEach(t => t.stop());
							help.textContent = tr("Share this tab again with tab audio enabled.");
							return;
						}
						stream = capture;
						for (const track of stream.getTracks()) track.addEventListener("ended", function () {
							if (publisher === win) output.stop("Capture ended.");
						}, { once: true });
						panel.style.display = "none";
						render();
						window.focus();
					} catch (error) {
						help.textContent = tr("Allow screen sharing and choose this tab with audio.");
					} finally {
						share.disabled = false;
					}
				};
			} catch (error) {
				output.stop("Cannot open the preview. Try again.");
			}
		}, 400);
	}

	function render() {
		const grant = output.grant;
		const info = output.preview;
		const active = output.phase !== "idle";
		panel.textContent = "";
		if (!grant) {
			heading(tr("Multistream"), "Guide", () => window.open("https://app.meshcast.io/docs/restreaming", "_blank", "noopener,noreferrer"));
			const row = line("output-actions");
			const connect = button(output.busy ? "Connecting…" : "Connect Meshcast", output.connect, "Choose a Meshcast stream to use with this show.");
			connect.disabled = output.busy;
			row.appendChild(connect);
			const key = button("URL or key", () => {
				panel.hidden = true;
				manual.hidden = false;
				showMeshcastSettings(true);
				document.getElementById("meshcast-endpoint").focus();
			}, "Enter a WHIP URL or publishing key manually.");
			key.disabled = output.busy;
			row.appendChild(key);
		} else {
			heading(grant.label, publisher ? "Manage" : "Change stream", publisher ? output.manage : output.connect);
			if (info && !publisher && info.servers.length) {
				const field = line("field-row field-row--stacked");
				const label = document.createElement("span");
				label.textContent = tr("Publishing server");
				const select = document.createElement("select");
				select.setAttribute("aria-label", label.textContent);
				Meshcast.servers(select, info);
				select.onchange = () => output.refresh(select.value);
				field.append(label, select);
			}
			if (publisher) {
				const status = output.phase === "live" ? "Publisher connected" : active ? "Connecting…" : stream ? "Preview only" : "Share the scene tab with audio";
				setOutputStatus(status, output.phase === "live" ? "live" : "idle");
				meshcastMonitor.classList.remove("hidden");
				meshcastMonitor.dataset.state = output.phase === "live" ? "live" : "idle";
				meshcastMonitor.querySelector("span").textContent = tr(status);
				const node = info && info.servers.find(item => item.id === info.server_id);
				if (node) line("output-help", node.name + (stream ? " · " + tr("Tab audio captured") : ""));
			}
			if (active || !grant.canPublish) {
				for (const channel of output.channels()) {
					const row = line("meshcast-storage");
					const name = document.createElement("span");
					name.textContent = channel.name;
					const status = document.createElement("span");
					status.className = "status-pill";
					status.textContent = tr(channel.label);
					status.dataset.state = channel.label === "Forwarding" ? "live" : channel.label === "Failed" ? "error" : "warning";
					row.append(name, status);
					output.updateRetry(status, channel, tr);
				}
				if (active && !grant.canRead) line("output-help", tr("Destination status unavailable."));
			} else if (info) {
				heading(tr("Destinations"), publisher ? "" : "Manage", output.manage);
				const names = line("output-help");
				for (const channel of info.enabled_destinations) {
					const name = document.createElement("div");
					name.textContent = channel.name;
					names.appendChild(name);
				}
				if (!names.childNodes.length) names.textContent = tr("No destinations enabled.");
			}
			if ((info && info.reconnect_protection) || output.hold) {
				const notice = line("output-help", tr(output.hold ? "Channels may still be live." : "Reconnect protection is on.") + " ");
				const link = document.createElement("a");
				link.href = grant.dashboard;
				link.textContent = tr("End the broadcast in Meshcast");
				link.target = "_blank";
				link.rel = "noopener noreferrer";
				notice.appendChild(link);
			}
			const row = line("output-actions");
			if (active) {
				row.appendChild(button(output.phase === "live" ? "Stop publishing" : "Cancel", () => output.stop(), "Stop sending video to Meshcast. Reconnect protection can keep destinations live."));
			} else if (output.busy) {
				line("output-help", tr("Checking…"));
			} else if (info && !output.error) {
				const count = info.enabled_destinations.length;
				if (publisher) {
					if (stream) row.appendChild(button(count === 0 ? "Publish stream" : count === 1 ? "Go live on 1 channel" : "Go live on " + count + " channels", () => output.start(stream), "Send the program to Meshcast and any enabled destinations."));
					else row.appendChild(button("Show preview", () => publisher.focus()));
					row.appendChild(button("Cancel", () => output.stop()));
				} else {
					if (!count) row.appendChild(button("Add destination", output.manage));
					row.appendChild(button(count ? "Preview program" : "Stream only", preview, count ? "Share the scene tab with audio for a preview before going live." : "Preview the stream without forwarding it to other destinations."));
				}
			} else if (grant.canPublish) row.appendChild(button("Check stream", () => output.refresh()));
			if (publisher && (output.busy || (!active && output.error))) row.appendChild(button("Cancel", () => output.stop()));
			if (!publisher && !output.busy) row.appendChild(button("Disconnect", output.disconnect));
		}
		if (output.error) line("output-help multistream-error", tr(output.error));
	}
	meshcastMonitor.addEventListener("click", () => { if (publisher) publisher.focus(); });
	render();
}

function currentExtraParams(forDirector = false) {
	const extra = new URLSearchParams(window.location.search);
	["room", "r", "director", "dir", "password", "pass", "pw", "ver"].forEach(key => extra.delete(key));
	// Only the embedded director should receive the control key.
	if (!forDirector) {
		extra.delete("api");
		extra.delete("osc");
	}
	return extra;
}

function appendParams(url, extra) {
	for (const [key, value] of extra.entries()) {
		if (!url.searchParams.has(key)) {
			url.searchParams.set(key, value);
		}
	}
}

function setOutputPassword(url) {
	const password = state.password || url.searchParams.get("p");
	if (!password) return;
	// Leave sign-in redirects and pages that rewrite their address on the existing URL format.
	const keepQuery = ["auth", "requireauth", "authtoken", "universaltoken", "push", "id", "permaid", "history"].some(key => url.searchParams.has(key));
	if (keepQuery || ["false", "0", "off"].includes(password)) {
		if (state.password) url.searchParams.set("password", state.password);
		return;
	}
	url.searchParams.delete("p");
	// Meshcast may already have a publishing endpoint in the fragment.
	url.hash = (url.hash ? url.hash.slice(1) + "&" : "") + "p=" + encodeURIComponent(password);
}

function buildDirectorUrl() {
	const url = new URL("../index.html", window.location.href);
	const extra = currentExtraParams(true);
	url.searchParams.set("ltb", extra.has("ltb") ? extra.get("ltb") : "1500");
	url.searchParams.set("nocontrolbarspace", "");
	url.searchParams.set("transparent", "");
	url.searchParams.set("hideheader", "");
	url.searchParams.set("showlabels", "");
	url.searchParams.set("hidetranslate", "");
	url.searchParams.set("cleandirector", "");
	url.searchParams.set("chatbutton", "0");
	url.searchParams.set("director", state.room);
	url.searchParams.set("slotmode", "");
	appendParams(url, extra);
	setOutputPassword(url);
	// Keep the director's return feed out of scenes unless showdirector is requested.
	url.searchParams.delete("broadcast");
	url.searchParams.delete("bc");
	return url.href;
}

function buildInviteUrl(askForPassword) {
	const url = new URL("../index.html", window.location.href);
	const extra = currentExtraParams();
	url.searchParams.set("room", state.room);
	url.searchParams.set("webcam", "");
	url.searchParams.set("label", "");
	if (askForPassword || state.password) extra.delete("p");
	if (askForPassword) {
		if (state.inviteHash === null) return "";
		if (state.inviteHash) {
			url.searchParams.set("hash", state.inviteHash);
		} else {
			url.searchParams.set("password", "");
		}
	} else if (state.password) {
		url.searchParams.set("password", state.password);
	}
	appendParams(url, extra);
	if (audioInvite.checked) {
		url.searchParams.set("miconly", "1");
	} else {
		url.searchParams.delete("miconly");
	}
	if (!hidePreview.checked) {
		url.searchParams.delete("nopreview");
		url.searchParams.delete("np");
	} else if (!url.searchParams.has("np")) {
		url.searchParams.set("nopreview", "");
	}
	url.searchParams.delete("codirector");
	url.searchParams.delete("directorpassword");
	url.searchParams.delete("dirpass");
	url.searchParams.delete("dp");
	return url.href;
}

function getGuestPassword() {
	const password = state.password || params.get("p");
	if (!password || ["false", "0", "off"].includes(password)) return "";
	// Match the director's URL decoding before guests type the password.
	try {
		return decodeURIComponent(password).trim();
	} catch (error) {
		return password.trim();
	}
}

async function prepareInviteHash(director) {
	const password = getGuestPassword();
	if (!password) return;
	let hash = "";
	try {
		const salt = params.get("salt") || director.session.salt;
		hash = await director.generateHash(director.sanitizePassword(password) + salt, 4);
	} catch (error) {
		// Keep the password prompt if hashing is unavailable.
	}
	state.inviteHash = hash || "";
	renderLinks();
}

function buildSceneUrl(options = {}) {
	const url = new URL("../index.html", window.location.href);
	url.searchParams.set("scene", "0");
	url.searchParams.set("layout", "");
	url.searchParams.set("remote", "");
	url.searchParams.set("showlabels", "");
	url.searchParams.set("room", state.room);
	url.searchParams.set("locked", "1.7777777777");
	if (options.record) {
		url.searchParams.set("recordwindow", "");
		url.searchParams.set("chroma", "000");
	}
	if (options.whipEndpoint) {
		url.searchParams.set("cleanviewer", "");
		url.searchParams.set("chroma", "000");
		url.searchParams.set("nosettings", "");
		url.searchParams.set("prefercurrenttab", "");
		url.searchParams.set("selfbrowsersurface", "include");
		url.searchParams.set("displaysurface", "browser");
		url.searchParams.set("np", "");
		url.searchParams.set("nopush", "");
		url.searchParams.set("publish", "");
		url.searchParams.set("quality", "1");
		if (options.meshcast) {
			// The publisher reads fragment parameters locally. Keep the key out of the page request.
			url.hash = "whippush=" + encodeURIComponent(options.whipEndpoint);
		} else {
			url.searchParams.set("whippush", options.whipEndpoint);
		}
	}
	appendParams(url, currentExtraParams());
	setOutputPassword(url);
	if (state.sceneOptions.labels !== null) {
		["showlabels", "showlabel", "sl"].forEach(key => url.searchParams.delete(key));
		if (state.sceneOptions.labels) url.searchParams.set("showlabels", "");
	}
	if (state.sceneOptions.transparent !== null) {
		url.searchParams.delete("transparent");
		url.searchParams.delete("transparency");
		if (state.sceneOptions.transparent) url.searchParams.set("transparent", "");
	}
	url.searchParams.delete("broadcast");
	url.searchParams.delete("bc");
	if (state.sceneOptions.useBackground && !url.searchParams.has("transparent") && !url.searchParams.has("transparency")) {
		url.searchParams.set("chroma", state.brand.background.slice(1));
	}
	url.searchParams.delete("codirector");
	url.searchParams.delete("directorpassword");
	url.searchParams.delete("dirpass");
	url.searchParams.delete("dp");
	return url.href;
}

function framePost(message) {
	if (!directorFrame.contentWindow) {
		return;
	}
	directorFrame.contentWindow.postMessage(message, window.location.origin);
}

function frameRequest(message, responseKey, timeoutMs = REQUEST_TIMEOUT_MS) {
	return new Promise((resolve, reject) => {
		const cib = createId("studio");
		const timeout = setTimeout(() => {
			state.pendingRequests.delete(cib);
			reject(new Error(`Timed out waiting for ${responseKey}`));
		}, timeoutMs);
		state.pendingRequests.set(cib, { responseKey, resolve, reject, timeout });
		framePost({ ...message, cib });
	});
}

function handleFrameMessage(event) {
	if (event.source !== directorFrame.contentWindow || event.origin !== window.location.origin || !event.data || typeof event.data !== "object") {
		return;
	}
	const data = event.data;
	if (data.cib && state.pendingRequests.has(data.cib)) {
		const pending = state.pendingRequests.get(data.cib);
		if (pending.responseKey in data) {
			clearTimeout(pending.timeout);
			state.pendingRequests.delete(data.cib);
			pending.resolve(data[pending.responseKey]);
		}
	}
	if (data.detailedState && !data.cib) {
		applyDetailedState(data.detailedState);
	}
	if (data.action === "image-frame-capture" && data.value) {
		applyVideoFrame(data.value);
	}
	if (data.action === "loudness" && data.loudness) {
		applyLoudness(data.loudness);
	}
	if (data.action === "guest-connected" || data.action === "view-connection" || data.action === "slot-updated" || data.action === "director-share") {
		refreshState();
	}
	if (data.action === "scene-connected" && data.value == "0" && data.UUID) {
		framePost({ scene: "0", UUID: data.UUID, layout: buildLayoutPayload(getActiveScene()) });
	}
	if (data.action === "layout-updated") {
		setStatus("Updated", "live");
	}
}

async function refreshState() {
	refreshMeshcastPublisher();
	if (!state.iframeReady) {
		return;
	}
	// Let the embedded page receive clicks while an alert or prompt is open.
	const frameDocument = directorFrame.contentDocument;
	stage.dataset.dialogOpen = frameDocument && frameDocument.querySelector(".alertModal, .promptModal") ? "true" : "false";
	for (const request of state.pendingRequests.values()) {
		if (request.responseKey === "detailedState") {
			return;
		}
	}
	try {
		const detailedState = await frameRequest({ getDetailedState: true }, "detailedState");
		applyDetailedState(detailedState);
		const liveCount = getLiveSourceCount();
		setStatus(liveCount ? `${liveCount} ${tr(liveCount === 1 ? "source" : "sources")}` : "Ready", "live");
	} catch (error) {
		setStatus("Reconnecting", "idle");
	} finally {
		for (const source of state.sources.values()) {
			const card = getSourceCard(source.streamID);
			if (card) {
				updateSourceMeter(source, card.querySelector(".source-card__vu"));
			}
		}
	}
}

function getLiveSourceCount() {
	let count = 0;
	for (const source of state.sources.values()) {
		if (!source.disconnected) {
			count++;
		}
	}
	return count;
}

function applyDetailedState(detailedState) {
	// Slot numbers stay the same when guests join or leave. Compare their occupants.
	const scene = getActiveScene();
	const previousLayout = JSON.stringify(buildLayoutPayload(scene, true));
	const director = directorFrame.contentDocument && directorFrame.contentWindow.session;
	const nextSources = new Map();
	const joinedSources = [];
	const now = Date.now();
	Object.values(detailedState || {}).forEach(item => {
		if (!item || !item.streamID || item.localStream || item.localstream) {
			return;
		}
		if (item.director === true && !item.streamID.endsWith(":s")) {
			return;
		}
		const previous = state.sources.get(item.streamID);
		// A slot can be assigned before the guest's label and waiting-room state arrive.
		const peer = director && director.rpcs && director.rpcs[item.UUID];
		if (peer && (!previous || previous.disconnected) && !item.miscellaneous && !peer.videoElement && !peer.iframeEle) {
			if (!peer.receiveChannel || peer.receiveChannel.readyState !== "open") return;
		}
		const others = item.others || {};
		const source = {
			streamID: item.streamID,
			label: item.label ? guestLabelText(item.label) : item.streamID,
			slot: item.slot ? parseInt(item.slot, 10) : false,
			group: item.group || [],
			muted: Boolean(item.muted || others["mute-guest"] == 1),
			videoMuted: Boolean(item.videoMuted || others["mute-video-guest"] == 1),
			screenSharing: Boolean(item.screenSharing || item.streamID.endsWith(":s")),
			videoVisible: Boolean(item.videoVisible),
			featured: Boolean(item.featured),
			queued: Boolean(others["remove-queue"]),
			handRaised: Boolean(others["hand-raised"]),
			disconnected: false,
			disconnectedAt: 0,
			loudness: previous ? previous.loudness : 0,
			loudnessAt: previous ? previous.loudnessAt : 0,
			peak: previous ? previous.peak : 0,
			peakUntil: previous ? previous.peakUntil : 0,
			thumbnailUrl: previous ? previous.thumbnailUrl : "",
			thumbnailAt: previous ? previous.thumbnailAt : 0,
			devices: previous ? previous.devices : [],
			devicesLoaded: previous ? previous.devicesLoaded : false,
			devicesLoading: previous ? previous.devicesLoading : false,
			deviceError: previous ? previous.deviceError : "",
			currentVideoLabel: previous ? previous.currentVideoLabel : "",
			currentAudioLabel: previous ? previous.currentAudioLabel : "",
			currentSpeakerLabel: previous ? previous.currentSpeakerLabel : ""
		};
		nextSources.set(item.streamID, source);
		if (state.sourceSnapshotReady && (!previous || previous.disconnected) && !source.queued) {
			joinedSources.push(source);
		}
	});
	for (const [streamID, previous] of state.sources.entries()) {
		if (nextSources.has(streamID)) {
			continue;
		}
		const disconnectedAt = previous.disconnectedAt || now;
		if (now - disconnectedAt <= DISCONNECTED_SOURCE_RETENTION_MS) {
			nextSources.set(streamID, {
				...previous,
				disconnected: true,
				disconnectedAt,
				queued: false,
				loudness: 0
			});
			continue;
		}
		if (previous.thumbnailUrl) {
			URL.revokeObjectURL(previous.thumbnailUrl);
		}
	}
	const sourceListChanged = !sourceMapsHaveSameRenderableState(state.sources, nextSources);
	state.sources = nextSources;
	if (previousLayout !== JSON.stringify(buildLayoutPayload(scene, true))) {
		applySceneToFrame();
	}
	if (sourceListChanged) {
		updateStudioStatus();
		renderSources();
		renderLayout();
	}
	if (joinedSources.length) {
		playJoinSound();
	}
	state.sourceSnapshotReady = true;
	requestSourceThumbnails();
}

function sourceMapsHaveSameRenderableState(previousSources, nextSources) {
	if (previousSources.size !== nextSources.size) {
		return false;
	}
	for (const [streamID, next] of nextSources.entries()) {
		const previous = previousSources.get(streamID);
		if (!previous || sourceRenderSignature(previous) !== sourceRenderSignature(next)) {
			return false;
		}
	}
	return true;
}

function sourceRenderSignature(source) {
	return JSON.stringify({
		streamID: source.streamID,
		label: source.label,
		slot: source.slot || false,
		group: source.group || [],
		muted: Boolean(source.muted),
		videoMuted: Boolean(source.videoMuted),
		screenSharing: Boolean(source.screenSharing),
		videoVisible: Boolean(source.videoVisible),
		featured: Boolean(source.featured),
		queued: Boolean(source.queued),
		handRaised: Boolean(source.handRaised),
		disconnected: Boolean(source.disconnected),
		placeholder: Boolean(source.placeholder),
		sample: Boolean(source.sample),
		devicesLoaded: Boolean(source.devicesLoaded),
		devicesLoading: Boolean(source.devicesLoading),
		deviceError: source.deviceError || "",
		deviceCount: Array.isArray(source.devices) ? source.devices.length : 0,
		currentVideoLabel: source.currentVideoLabel || "",
		currentAudioLabel: source.currentAudioLabel || "",
		currentSpeakerLabel: source.currentSpeakerLabel || ""
	});
}

function getSourceCard(streamID) {
	if (!window.CSS || typeof CSS.escape !== "function") {
		return null;
	}
	return sourceList.querySelector(`[data-source-id="${CSS.escape(streamID)}"]`);
}

function applyVideoFrame(frame) {
	if (!frame || !frame.streamID || !state.sources.has(frame.streamID) || !frame.imageData) {
		return;
	}
	const source = state.sources.get(frame.streamID);
	if (source.thumbnailUrl) {
		URL.revokeObjectURL(source.thumbnailUrl);
	}
	source.thumbnailUrl = URL.createObjectURL(frame.imageData);
	source.thumbnailAt = Date.now();
	updateSourcePreview(source);
}

function updateSourcePreview(source) {
	const card = getSourceCard(source.streamID);
	const preview = card ? card.querySelector(".source-card__preview") : null;
	if (!preview || !source.thumbnailUrl) {
		renderSources();
		return;
	}
	preview.querySelectorAll("img, .source-card__sample, i").forEach(element => element.remove());
	const image = document.createElement("img");
	image.src = source.thumbnailUrl;
	image.alt = "";
	preview.insertBefore(image, preview.firstChild);
}

function applyLoudness(loudness) {
	Object.entries(loudness).forEach(([streamID, value]) => {
		const source = state.sources.get(streamID);
		if (!source) {
			return;
		}
		source.loudness = clamp(parseInt(value, 10) || 0, 0, 100);
		source.loudnessAt = Date.now();
		const card = getSourceCard(streamID);
		if (card) {
			updateSourceMeter(source, card.querySelector(".source-card__vu"));
		}
	});
}

function updateSourceMeter(source, meter) {
	if (!meter) {
		return;
	}
	const now = Date.now();
	const stale = !source.placeholder && (!source.loudnessAt || now - source.loudnessAt > 3000);
	let level = clamp(source.loudness || 0, 0, 100);
	let status = "";
	if (source.disconnected) {
		status = "Disconnected";
	} else if (source.queued) {
		status = "Waiting";
	} else if (source.muted) {
		status = "Muted";
	} else if (stale || (source.placeholder && !source.sample)) {
		status = "Waiting";
	}
	if (status) {
		status = tr(status);
		level = 0;
		source.peak = 0;
		source.peakUntil = 0;
	} else if (level >= (source.peak || 0) || now >= (source.peakUntil || 0)) {
		source.peak = level;
		source.peakUntil = now + 1000;
	}
	meter.querySelector(".source-card__meter-fill").style.clipPath = `inset(0 ${100 - level}% 0 0)`;
	const peak = meter.querySelector(".source-card__meter-peak");
	peak.style.left = `${source.peak || 0}%`;
	peak.hidden = !source.peak;
	meter.querySelector(".source-card__meter-value").textContent = status || `${Math.round(level)}`;
	meter.setAttribute("aria-valuenow", Math.round(level));
	meter.setAttribute("aria-valuetext", status || `${Math.round(level)} of 100; peak ${Math.round(source.peak || 0)}`);
}

function requestSourceThumbnails() {
	if (!state.iframeReady || !state.sources.size) {
		return;
	}
	const now = Date.now();
	for (const source of state.sources.values()) {
		if (source.disconnected || source.videoMuted || source.queued || now - (source.thumbnailAt || 0) < THUMBNAIL_REFRESH_MS) {
			continue;
		}
		framePost({ getVideoFrame: true, streamID: source.streamID });
	}
}

function sourceLabelForItem(item) {
	const source = sourceForLayoutItem(item);
	if (source) {
		return source.label || source.streamID;
	}
	return item.label || `${tr("Slot")} ${parseInt(item.slot, 10) + 1}`;
}

function findSourceBySlot(slotZeroBased) {
	const slot = parseInt(slotZeroBased, 10) + 1;
	for (const source of state.sources.values()) {
		if (source.slot === slot && !source.disconnected && !source.queued) {
			return source;
		}
	}
	for (const source of state.placeholders) {
		if (source.slot === slot) {
			return source;
		}
	}
	return null;
}

function isSourceOnStage(source) {
	const scene = getActiveScene();
	if (scene && scene.auto) {
		return !source.placeholder && !source.disconnected && !source.queued;
	}
	return Boolean(scene && scene.layout.some(item => sourceMatchesLayoutItem(source, item)));
}

function buildSourceList() {
	const liveSources = Array.from(state.sources.values()).sort((a, b) => {
		if (Boolean(a.disconnected) !== Boolean(b.disconnected)) {
			return a.disconnected ? 1 : -1;
		}
		const slotA = a.slot || 9999;
		const slotB = b.slot || 9999;
		if (slotA !== slotB) {
			return slotA - slotB;
		}
		return a.streamID.localeCompare(b.streamID);
	});
	return liveSources.concat(state.placeholders.filter(placeholder => !liveSources.some(source => !source.disconnected && !source.queued && source.slot === placeholder.slot)));
}

function normalizeGuestDevices(devices) {
	const counts = {
		audioinput: 0,
		audiooutput: 0,
		videoinput: 0
	};
	return (Array.isArray(devices) ? devices : [])
		.filter(device => device && (device.kind === "audioinput" || device.kind === "audiooutput" || device.kind === "videoinput") && device.deviceId)
		.map(device => {
			counts[device.kind] += 1;
			return {
				deviceId: String(device.deviceId),
				kind: String(device.kind),
				label: String(device.label || (device.kind === "videoinput" ? `Camera ${counts[device.kind]}` : device.kind === "audiooutput" ? `Speaker ${counts[device.kind]}` : `Microphone ${counts[device.kind]}`))
			};
		});
}

function getGuestDeviceList(source, kind) {
	const deviceKind = kind === "camera" ? "videoinput" : kind === "speaker" ? "audiooutput" : "audioinput";
	return (Array.isArray(source.devices) ? source.devices : []).filter(device => device.kind === deviceKind);
}

function currentGuestDeviceLabel(source, kind) {
	if (kind === "camera") {
		return source.currentVideoLabel || "";
	}
	if (kind === "speaker") {
		return source.currentSpeakerLabel || "";
	}
	return source.currentAudioLabel || "";
}

function renderGuestDeviceSelect(source, kind, labelText, placeholderText, emptyText) {
	const devices = getGuestDeviceList(source, kind);
	const row = document.createElement("label");
	row.className = "source-card__device-row";
	const label = document.createElement("span");
	label.textContent = labelText;
	const select = document.createElement("select");
	select.disabled = source.devicesLoading || !devices.length;
	const currentLabel = currentGuestDeviceLabel(source, kind);
	let matchedCurrent = false;
	const blank = document.createElement("option");
	blank.value = "";
	blank.textContent = devices.length ? (currentLabel ? `Current: ${currentLabel}` : placeholderText) : emptyText;
	select.append(blank);
	devices.forEach(device => {
		const option = document.createElement("option");
		option.value = device.deviceId;
		option.textContent = device.label;
		if (currentLabel && device.label === currentLabel) {
			option.selected = true;
			matchedCurrent = true;
		}
		select.append(option);
	});
	if (matchedCurrent) {
		blank.textContent = placeholderText;
	}
	select.addEventListener("change", () => {
		if (!select.value) {
			return;
		}
		changeSourceDevice(source.streamID, kind, select.value);
		select.value = "";
	});
	row.append(label, select);
	return row;
}

function renderSourceDeviceControls(source) {
	if (!source.devicesLoading && !source.devicesLoaded && !source.deviceError) {
		return null;
	}
	const panel = document.createElement("div");
	panel.className = "source-card__devices";
	if (source.devicesLoading) {
		const loading = document.createElement("div");
		loading.className = "source-card__device-note";
		loading.textContent = "Loading guest devices";
		panel.append(loading);
		return panel;
	}
	if (source.deviceError) {
		const error = document.createElement("div");
		error.className = "source-card__device-note source-card__device-note--error";
		error.textContent = source.deviceError;
		panel.append(error);
	}
	if (source.devicesLoaded) {
		panel.append(
			renderGuestDeviceSelect(source, "camera", "Camera", "Select camera", "No cameras"),
			renderGuestDeviceSelect(source, "microphone", "Mic", "Select microphone", "No microphones")
		);
		if (getGuestDeviceList(source, "speaker").length) {
			panel.append(renderGuestDeviceSelect(source, "speaker", "Speaker", "Select speaker", "No speakers"));
		}
	}
	return panel;
}

function samplePreview(source) {
	const preview = document.createElement("div");
	preview.className = "source-card__sample";
	preview.style.background = source.color || "#2457d6";
	preview.textContent = (source.label || "Sample")
		.split(/\s+/)
		.map(part => part.charAt(0))
		.join("")
		.slice(0, 3);
	return preview;
}

function renderSources() {
	const sources = buildSourceList();
	const hiddenByPreset = restoreGuests.checked && canRestoreLayout() ? previousPreset.before : [];
	sourceList.innerHTML = "";
	if (!sources.length) {
		const empty = document.createElement("div");
		empty.className = "source-empty";
		const text = document.createElement("div");
		text.textContent = tr("No guests connected");
		const action = document.createElement("button");
		action.type = "button";
		action.className = "button button--secondary source-empty__action";
		action.textContent = tr("Copy Invite");
		action.title = document.getElementById("copy-invite").title;
		action.disabled = document.getElementById("copy-invite").disabled;
		action.addEventListener("click", () => copyText(document.getElementById("invite-link").value, "Invite link"));
		empty.append(text, action);
		sourceList.append(empty);
		return;
	}
	sources.forEach((source, index) => {
		const isPlaceholder = Boolean(source.placeholder);
		const onStage = isSourceOnStage(source);
		const card = document.createElement("article");
		card.className = "source-card";
		card.draggable = !source.disconnected;
		card.dataset.sourceId = source.streamID;
		card.dataset.onStage = onStage ? "true" : "false";
		card.dataset.disconnected = source.disconnected ? "true" : "false";
		if (!source.disconnected) {
			card.addEventListener("dragstart", event => {
				event.dataTransfer.setData("application/x-studio-source", source.streamID);
				event.dataTransfer.effectAllowed = "copyMove";
				stage.dataset.dropActive = "true";
			});
			card.addEventListener("dragend", () => {
				delete stage.dataset.dropActive;
			});
		}

		const preview = document.createElement("div");
		preview.className = "source-card__preview";
		if (card.draggable) preview.title = tr("With guides visible, drag onto a scene box to replace or swap sources.");
		preview.setAttribute("aria-hidden", "true");
		if (source.thumbnailUrl) {
			const image = document.createElement("img");
			image.src = source.thumbnailUrl;
			image.alt = "";
			preview.append(image);
		} else if (source.sample) {
			preview.append(samplePreview(source));
		} else {
			const placeholderIcon = document.createElement("i");
			placeholderIcon.className = source.screenSharing ? "las la-desktop" : "las la-user";
			preview.append(placeholderIcon);
		}
		const meter = document.createElement("div");
		meter.className = "source-card__vu";
		meter.setAttribute("role", "meter");
		meter.setAttribute("aria-live", "off");
		meter.setAttribute("aria-label", `${source.label || source.streamID} VU level`);
		meter.setAttribute("aria-valuemin", "0");
		meter.setAttribute("aria-valuemax", "100");
		meter.title = tr("The marker holds the peak for one second. This relative level does not measure dB or clipping.");
		meter.innerHTML = '<div class="source-card__meter-heading"><span>VU <small>relative level</small></span><span class="source-card__meter-value"></span></div><div class="source-card__meter"><span class="source-card__meter-fill"></span><span class="source-card__meter-peak" hidden></span></div><div class="source-card__meter-scale" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>';
		meter.querySelector("small").textContent = tr("relative level");
		updateSourceMeter(source, meter);

		const header = document.createElement("div");
		header.className = "source-card__header";
		const name = document.createElement("div");
		name.className = "source-card__name";
		name.id = "source-name-" + index;
		name.textContent = source.label || source.streamID;
		card.setAttribute("aria-labelledby", name.id);
		const slot = document.createElement("span");
		slot.className = "source-card__slot";
		slot.textContent = source.slot ? `${tr("Slot")} ${source.slot}` : tr("Manual");
		header.append(name, slot);

		const meta = document.createElement("div");
		meta.className = "source-card__meta";
		meta.textContent = isPlaceholder ? tr(source.sample ? "Sample test asset" : "Reserved guest slot") : `${source.streamID}${source.disconnected ? " / disconnected" : source.videoMuted ? " / video muted" : ""}`;

		const sourceState = document.createElement("div");
		sourceState.className = "source-card__state";
		sourceState.id = "source-state-" + index;
		sourceState.textContent = tr(source.disconnected ? (onStage ? "Disconnected on stage" : "Disconnected") : source.queued ? "Waiting for activation" : isPlaceholder ? (source.sample ? (onStage ? "Sample on stage" : "Drag test asset") : onStage ? "Reserved on stage" : "Waiting for guest") : onStage ? "On stage" : "Backstage");
		if (!onStage && hiddenByPreset.includes(source.streamID)) sourceState.textContent = tr("Hidden by layout");

		const actions = document.createElement("div");
		actions.className = "source-card__actions";
		const stageButton = document.createElement("button");
		stageButton.type = "button";
		stageButton.className = "button button--secondary";
		stageButton.textContent = tr(source.disconnected && !onStage ? "Waiting to reconnect" : onStage ? "Remove from Scene" : "Add to Scene");
		stageButton.disabled = Boolean(source.disconnected && !onStage);
		if (onStage) stageButton.title = tr("Remove this source from the current scene only.");
		else if (!stageButton.disabled) stageButton.title = tr(isPlaceholder && !source.sample ? "Place this slot in the scene. The guest assigned to it will appear here." : "Show this source in the current scene.");
		stageButton.addEventListener("click", () => {
			if (onStage) {
				removeSourceFromStage(source.streamID);
			} else {
				addSourceToStage(source.streamID);
			}
		});
		actions.append(stageButton);
		if (isPlaceholder) {
			const removeButton = document.createElement("button");
			removeButton.type = "button";
			removeButton.className = "button button--danger";
			removeButton.textContent = tr(source.sample ? "Delete Sample" : "Delete Slot");
			removeButton.title = tr("Delete from all scenes");
			removeButton.addEventListener("click", () => {
				state.placeholders = state.placeholders.filter(item => item.streamID !== source.streamID);
				state.scenes.forEach(scene => {
					for (const item of scene.layout.slice()) {
						if (sourceMatchesLayoutItem(source, item)) removeLayoutBox(scene, item);
					}
					const saved = removedBoxes.get(scene.layout);
					if (saved) {
						saved.guests.delete(source.streamID);
						if (!saved.guests.size) removedBoxes.delete(scene.layout);
					}
				});
				finishLayoutEdit();
			});
			actions.append(removeButton);
		}
		if (!isPlaceholder && !source.disconnected && source.queued) {
			const activateButton = document.createElement("button");
			activateButton.type = "button";
			activateButton.className = "button button--primary";
			activateButton.textContent = tr("Activate Guest");
			activateButton.title = tr("Admit this guest from the waiting room.");
			activateButton.addEventListener("click", () => activateQueuedGuest(source.streamID));
			actions.append(activateButton);
		}
		if (!source.disconnected && !source.queued) {
			const spotlightButton = document.createElement("button");
			spotlightButton.type = "button";
			spotlightButton.className = "button button--secondary";
			spotlightButton.textContent = tr("Spotlight");
			spotlightButton.title = tr("Give this source the largest area in the current scene.");
			spotlightButton.addEventListener("click", () => spotlightSource(source.streamID));
			actions.append(spotlightButton);
		}
		if (!isPlaceholder && !source.disconnected) {
			const micButton = document.createElement("button");
			micButton.type = "button";
			micButton.className = "button button--secondary";
			micButton.textContent = tr(source.muted ? "Unmute Mic" : "Mute Mic");
			micButton.title = tr(source.muted ? "Request that the guest turn their microphone back on." : "Send a mute request to this guest.");
			micButton.addEventListener("click", () => toggleSourceControl(source.streamID, "mic"));
			actions.append(micButton);

			const videoButton = document.createElement("button");
			videoButton.type = "button";
			videoButton.className = "button button--secondary";
			videoButton.textContent = tr(source.videoMuted ? "Camera On" : "Camera Off");
			videoButton.title = tr(source.videoMuted ? "Request that the guest turn their camera back on." : "Request that the guest turn off their camera.");
			videoButton.addEventListener("click", () => toggleSourceControl(source.streamID, "video"));
			actions.append(videoButton);

			const devicesButton = document.createElement("button");
			devicesButton.type = "button";
			devicesButton.className = "button button--secondary";
			devicesButton.textContent = tr(source.devicesLoading ? "Loading Devices" : source.devicesLoaded ? "Refresh Devices" : "Devices");
			devicesButton.disabled = Boolean(source.devicesLoading);
			devicesButton.title = tr("Request the list of devices available to this guest.");
			devicesButton.addEventListener("click", () => loadSourceDevices(source.streamID));
			actions.append(devicesButton);

			const soloButton = document.createElement("button");
			soloButton.type = "button";
			soloButton.className = "button button--secondary";
			soloButton.textContent = tr("Solo");
			soloButton.title = tr("Show only this guest in the current scene.");
			soloButton.addEventListener("click", () => soloSource(source.streamID));
			actions.append(soloButton);
		}
		for (const button of actions.children) {
			button.setAttribute("aria-describedby", name.id + " " + sourceState.id);
		}
		card.append(preview, header, meta, sourceState, meter, actions);
		const deviceControls = renderSourceDeviceControls(source);
		if (deviceControls) {
			card.append(deviceControls);
		}
		sourceList.append(card);
	});
}

let studioStatus = null;

function registerStudioCommands(director) {
	if (!director.session || !director.session.api || !director.Commands) return;
	studioStatus = null;
	const commands = director.Commands;
	const getDetails = commands.getDetails;
	commands.getDetails = function (value, value2) {
		const details = getDetails(value, value2);
		const local = details[director.session.streamID];
		if (local) local.studio = studioStatus;
		return details;
	};
	commands.studioScene = function (value, target) {
		if (target != null) return false;
		if (value === "update") {
			applySceneToFrame();
			return true;
		}
		let index = state.scenes.indexOf(getActiveScene());
		const count = state.scenes.length;
		if (value === "next") index = (index + 1) % count;
		else if (value === "previous") index = (index + count - 1) % count;
		else if ((typeof value === "number" || typeof value === "string") && /^[1-9]\d*$/.test(value)) index = Number(value) - 1;
		else return false;
		if (!state.scenes[index]) return false;
		activateScene(state.scenes[index].id);
		return true;
	};
	commands.studioPreset = function (value, target) {
		if (target != null) return false;
		if (layoutPresets.includes(value)) {
			applyPreset(value);
		} else {
			const saved = state.customLayouts.find(layout => layout.id === value);
			if (!saved) return false;
			applyCustomLayout(saved);
		}
		return true;
	};
	function studioGuest(target) {
		if (target == null || target === "" || target === "*") return null;
		const uuid = director.resolveTargetGuestUUID(target);
		const peer = uuid && director.session.rpcs[uuid];
		const source = peer && state.sources.get(peer.streamID);
		if (!source || source.disconnected || source.queued) return null;
		return source;
	}
	commands.studioStage = function (value, target) {
		const source = studioGuest(target);
		if (!source) return false;
		const onStage = isSourceOnStage(source);
		if (value == null || value === "toggle") value = !onStage;
		if (typeof value !== "boolean") return false;
		if (value === onStage) return true;
		cancelBoxDrag();
		if (value) addSourceToStage(source.streamID);
		else removeSourceFromStage(source.streamID);
		return true;
	};
	commands.studioSpotlight = function (value, target) {
		const source = studioGuest(target);
		if (!source) return false;
		cancelBoxDrag();
		spotlightSource(source.streamID);
		return true;
	};
	// Older Stream Deck keys send Mixer layout numbers. Keep configured Mixer layouts intact.
	const mixerLayout = commands.layout;
	commands.layout = function (value, target) {
		if (!director.session.layouts && target == null && (typeof value === "number" || typeof value === "string") && /^\d$/.test(value)) {
			return commands.studioPreset(layoutPresets[value]);
		}
		return mixerLayout(value, target);
	};
	updateStudioStatus();
}

function updateStudioStatus(layoutsChanged = false) {
	if (!state.iframeReady || !directorFrame.contentDocument) return;
	const director = directorFrame.contentWindow;
	if (!director.Commands || !director.Commands.studioScene) return;
	const scene = getActiveScene();
	const active = state.scenes.indexOf(scene) + 1;
	const auto = !!scene.auto;
	const preset = auto ? "auto" : scene.preset || "";
	const scenes = state.scenes.map(item => item.name);
	const saved = !preset && matchingCustomLayout(scene);
	const activeLayout = saved ? saved.id : "";
	const stage = auto ? Array.from(state.sources.values()).filter(isSourceOnStage).map(source => source.streamID) : scene.layout.map(presetSourceId);
	if (!layoutsChanged && studioStatus && active === studioStatus.active && preset === studioStatus.preset && activeLayout === studioStatus.activeLayout && scenes.length === studioStatus.scenes.length) {
		if (stage.length === studioStatus.stage.length && stage.every((id, index) => id === studioStatus.stage[index]) &&
			scenes.every((name, index) => name === studioStatus.scenes[index])) return;
	}
	const layouts = state.customLayouts.map(({ id, name }) => ({ id, name }));
	// A poll can arrive after a newer scene change sent over the live connection.
	const revision = Math.max(Date.now(), studioStatus ? studioStatus.revision + 1 : 0);
	studioStatus = { active, scenes, auto, preset, layouts, activeLayout, stage, revision };
	director.pokeAPI("studio", studioStatus);
}

function revealActiveScene() {
	const selected = sceneList.querySelector('[aria-selected="true"]');
	if (!selected) return;
	// Only scroll the scene list. On phones the producer may be working further down the page.
	const list = sceneList.getBoundingClientRect();
	const card = selected.getBoundingClientRect();
	const bottom = list.top + sceneList.clientHeight;
	const right = list.left + sceneList.clientWidth;
	if (card.top < list.top) sceneList.scrollTop += card.top - list.top - 10;
	else if (card.bottom > bottom) sceneList.scrollTop += card.bottom - bottom + 10;
	if (card.left < list.left) sceneList.scrollLeft += card.left - list.left - 12;
	else if (card.right > right) sceneList.scrollLeft += card.right - right + 12;
}

function layoutThumbnail(scene) {
	const thumb = document.createElement("div");
	thumb.className = "scene-thumb";
	const boxes = scene.auto ? [{ x: 8, y: 10, w: 84, h: 80 }] : scene.layout.slice(0, 9);
	boxes.forEach(item => {
		const box = document.createElement("span");
		box.className = "scene-thumb__box";
		box.style.left = item.x + "%";
		box.style.top = item.y + "%";
		box.style.width = item.w + "%";
		box.style.height = item.h + "%";
		thumb.append(box);
	});
	return thumb;
}

function renderScenes(reveal = false) {
	updateStudioStatus();
	const focusedId = sceneList.contains(document.activeElement) ? document.activeElement.dataset.sceneId : "";
	sceneList.innerHTML = "";
	state.scenes.forEach(scene => {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "scene-card";
		button.title = scene.name + "\n" + tr("Switch the live output to this scene.");
		button.setAttribute("aria-selected", scene.id === state.activeSceneId ? "true" : "false");
		if (scene.id === state.activeSceneId) button.setAttribute("aria-current", "true");
		button.dataset.sceneId = scene.id;
		button.addEventListener("click", () => activateScene(scene.id));

		const text = document.createElement("div");
		const title = document.createElement("div");
		title.className = "scene-card__title";
		title.textContent = scene.name;
		const meta = document.createElement("div");
		meta.className = "scene-card__meta";
		meta.textContent = scene.auto ? tr("Auto layout") : `${scene.layout.length} ${tr(scene.layout.length === 1 ? "source" : "sources")}`;
		text.append(title, meta);
		button.append(layoutThumbnail(scene), text);
		if (scene.id === state.lastAppliedSceneId) {
			const badge = document.createElement("span");
			badge.className = "scene-card__badge";
			badge.textContent = tr("Applied");
			text.append(badge);
		}
		sceneList.append(button);
		if (focusedId === scene.id) button.focus({ preventScroll: true });
	});
	if (reveal) revealActiveScene();
}

function positionLayoutBox(box, item) {
	const drag = state.dragOperation;
	const rect = drag && drag.item === item ? drag.preview : item;
	box.style.left = `${rect.x}%`;
	box.style.top = `${rect.y}%`;
	box.style.width = `${rect.w}%`;
	box.style.height = `${rect.h}%`;
}

function renderLayout() {
	const scene = getActiveScene();
	if (document.activeElement !== activeSceneTitle || activeSceneTitle.dataset.sceneId !== state.activeSceneId) {
		activeSceneTitle.dataset.sceneId = state.activeSceneId;
		activeSceneTitle.value = scene ? scene.name : "Scene";
	}
	stageOverlay.innerHTML = "";
	stage.dataset.hasLayout = scene && (state.featuredChat || (scene.auto ? Array.from(state.sources.values()).some(source => !source.disconnected && !source.queued) : scene.layout.length > 0)) ? "true" : "false";
	stage.dataset.layoutMode = scene && scene.auto ? "auto" : "custom";
	if (!scene) {
		stageEmpty.textContent = "No scene selected";
	} else if (scene.auto) {
		stageEmpty.textContent = tr("Auto layout uses connected guests");
	} else if (scene.layout.length) {
		stageEmpty.textContent = "";
	} else if (buildSourceList().length) {
		stageEmpty.textContent = tr("Drag guests here or add a guest slot");
	} else {
		stageEmpty.textContent = tr("Invite guests or add guest slots");
	}
	// The transparent director sits above the stage color. Guides never paint over the picture.
	document.documentElement.style.setProperty("--stage-bg", state.brand.background);
	guidesButton.textContent = tr(stage.dataset.guides === "hidden" ? "Show guides" : "Hide guides");
	const frame = state.iframeReady && directorFrame.contentDocument;
	const session = frame && directorFrame.contentWindow.session;
	const customLabels = session && (session.showmeta || session.labelstyle || session.labelsize);
	if (frame) {
		frame.documentElement.dataset.studioEditorLabels = scene && !scene.auto && !isCleanPreview() && state.brand.labels && !customLabels ? "true" : "false";
	}
	document.documentElement.style.setProperty("--source-radius", `${state.brand.radius}px`);
	if (!scene || scene.auto || stage.dataset.guides === "hidden") {
		renderBoxInspector();
		return;
	}
	const showSamples = !state.featuredChat && !getLiveSourceCount();
	scene.layout
		.slice()
		.sort((a, b) => (a.z || 0) - (b.z || 0))
		.forEach(item => {
			const box = document.createElement("div");
			box.className = "layout-box";
			box.title = tr("Drag to move this source in the current scene.");
			box.dataset.boxId = item.id;
			box.dataset.testid = `layout-box-${item.id}`;
			box.dataset.selected = item.id === state.selectedBoxId ? "true" : "false";
			box.dataset.cover = item.cover !== false ? "true" : "false";
			positionLayoutBox(box, item);
			box.style.zIndex = `${10 + (item.z || 0)}`;
			box.addEventListener("pointerdown", event => beginBoxDrag(event, item.id, "move"));
			box.addEventListener("dragover", event => {
				if (!Array.from(event.dataTransfer.types || []).includes("application/x-studio-source")) {
					return;
				}
				event.preventDefault();
				event.stopPropagation();
				event.dataTransfer.dropEffect = "move";
				box.dataset.dropTarget = "true";
			});
			box.addEventListener("dragleave", event => {
				if (!event.currentTarget.contains(event.relatedTarget)) {
					delete box.dataset.dropTarget;
				}
			});
			box.addEventListener("drop", event => {
				event.preventDefault();
				event.stopPropagation();
				delete box.dataset.dropTarget;
				delete stage.dataset.dropActive;
				assignSourceToLayoutItem(event.dataTransfer.getData("application/x-studio-source"), item.id);
			});

			const source = sourceForLayoutItem(item);
			if (showSamples && source && source.sample) box.append(samplePreview(source));
			// Leave custom names and guest metadata to the embedded director.
			if (state.brand.labels && !(customLabels && source && !source.placeholder && !source.disconnected)) {
				const label = document.createElement("div");
				label.className = "layout-box__label";
				label.textContent = sourceLabelForItem(item);
				box.title = label.textContent + "\n" + box.title;
				box.append(label);
			}

			const handle = document.createElement("div");
			handle.className = "layout-box__handle";
			handle.title = tr("Drag to resize this source.");
			handle.addEventListener("pointerdown", event => beginBoxDrag(event, item.id, "resize"));
			box.append(handle);
			stageOverlay.append(box);
		});
	renderBoxInspector();
}

function renderLinks() {
	document.getElementById("room-copy").textContent = state.room ? `${tr("Room")}: ${state.room}` : "";
	const password = getGuestPassword();
	passwordPrompt.parentElement.classList.toggle("hidden", !password);
	document.getElementById("invite-password-included").classList.toggle("hidden", !password || passwordPrompt.checked);
	const invite = buildInviteUrl(password && passwordPrompt.checked);
	document.getElementById("invite-link").value = invite;
	document.getElementById("copy-invite").disabled = !invite;
	const copyInvite = sourceList.querySelector(".source-empty__action");
	if (copyInvite) copyInvite.disabled = !invite;
	renderSceneLink();
	document.getElementById("password-card").classList.toggle("hidden", !password);
	document.getElementById("room-password-display").value = password;
	document.getElementById("copy-password").disabled = !password;
}

function isCleanPreview() {
	return stage.dataset.guides === "hidden" && stage.dataset.layoutMode === "custom";
}

function syncPreviewGuides() {
	const doc = directorFrame.contentDocument;
	if (!state.iframeReady || !doc) return;
	doc.documentElement.dataset.studioHideMeter = String(isCleanPreview());
	doc.documentElement.dataset.studioHideLabels = String(!document.getElementById("scene-labels").checked);
}

function renderSceneLink() {
	document.getElementById("scene-link").value = buildSceneUrl();
	const sceneParams = new URL(document.getElementById("scene-link").value).searchParams;
	document.getElementById("scene-transition").value = state.sceneOptions.transition === null ? "" : state.sceneOptions.transition;
	document.getElementById("scene-labels").checked = sceneParams.has("showlabels") || sceneParams.has("showlabel") || sceneParams.has("sl");
	syncPreviewGuides();
	const transparent = sceneParams.has("transparent") || sceneParams.has("transparency");
	document.getElementById("scene-transparent").checked = transparent;
	stage.dataset.transparent = String(transparent);
	const chroma = sceneParams.has("chroma") ? sceneParams.get("chroma") || "0f0" : "";
	stage.style.setProperty("--scene-bg", /^([a-f\d]{3}|[a-f\d]{6})$/i.test(chroma) ? "#" + chroma : "#141926");
	const background = document.getElementById("scene-background");
	background.disabled = transparent;
	background.checked = !transparent && !!state.sceneOptions.useBackground;
	const colorHelp = tr(transparent
		? "Turn off Transparent background in Output to use this color."
		: background.checked ? "Reopen your output or recopy the scene link after changing the color."
		: "Only the preview uses this color.");
	document.getElementById("scene-background-help").textContent = colorHelp;
	document.getElementById("brand-background").title = colorHelp;
	background.parentElement.title = colorHelp;
}

function renderAll() {
	renderScenes();
	renderSources();
	renderLayout();
	renderLinks();
	updateBrandControls();
	setOutputStatus(state.output.status, state.output.mode);
	renderJoinSoundButton();
	syncSceneActionButtons();
	window.studioApp = {
		state,
		applyDetailedState,
		applyLoudness,
		activateScene,
		addSourceToStage,
		removeSourceFromStage,
		applyPreset,
		spotlightSource,
		refreshState,
		updateSelectedBox,
		removeSelectedBox,
		toggleSourceControl,
		loadSourceDevices,
		changeSourceDevice,
		activateQueuedGuest,
		moveActiveScene,
		deleteActiveScene,
		addSampleSources,
		toggleJoinSound
	};
}

function updateBrandControls() {
	document.getElementById("brand-background").value = state.brand.background;
	document.getElementById("brand-radius").value = state.brand.radius;
	document.getElementById("brand-radius-value").textContent = state.brand.radius + " px";
	document.getElementById("brand-radius").setAttribute("aria-valuetext", state.brand.radius + " px");
	document.getElementById("brand-labels").checked = state.brand.labels;
}

function getSelectedLayoutItem() {
	const scene = getActiveScene();
	if (!scene || scene.auto || !state.selectedBoxId || stage.dataset.guides === "hidden") {
		return null;
	}
	return scene.layout.find(item => item.id === state.selectedBoxId) || null;
}

function renderBoxSlot(scene, item) {
	const director = directorFrame.contentDocument && directorFrame.contentWindow.session;
	const limit = (director && director.maxAvailableSlots) || 20;
	const slots = new Set();
	for (let i = 1; i <= limit; i++) slots.add(i);
	// Imported layouts and guest slots can extend beyond the director's picker.
	for (const box of scene.layout) {
		if (!box.streamID) slots.add(box.slot + 1);
	}
	for (const source of buildSourceList()) {
		if (source.slot) slots.add(source.slot);
	}
	boxSlot.innerHTML = "";
	const current = sourceForLayoutItem(item);
	if (item.streamID || (current && !current.placeholder)) {
		boxSlot.add(new Option(tr("Pinned") + (current && current.slot ? " (" + current.slot + ")" : ""), ""));
	}
	for (const number of Array.from(slots).sort((a, b) => a - b)) {
		const source = findSourceBySlot(number - 1);
		const label = source && (!source.placeholder || source.sample) ? " - " + source.label : "";
		boxSlot.add(new Option(number + label, number));
	}
	boxSlot.value = item.streamID ? "" : String(item.slot + 1);
}

function renderBoxInspector() {
	const scene = getActiveScene();
	const preset = scene && (scene.auto ? "auto" : scene.preset);
	presetButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.preset === preset)));
	syncCustomLayouts(scene);
	if (previousPreset && !canRestoreLayout()) previousPreset = null;
	restoreButton.classList.toggle("hidden", !previousPreset);
	boxInspector.dataset.canRestore = String(!!previousPreset);
	if (previousPreset) {
		restoreButton.textContent = tr("Restore layout") + " (" + previousPreset.layout.length + ")";
		restoreButton.title = tr("Restore the previous arrangement and its sources.") + "\n" + previousPreset.layout.map(sourceLabelForItem).join(", ");
	}
	const item = getSelectedLayoutItem();
	if (!item) {
		boxInspector.dataset.empty = "true";
		boxInspectorTitle.removeAttribute("title");
		boxInspectorTitle.textContent = tr(stage.dataset.guides === "hidden" ? "Clean preview" : "Select a source to edit");
		return;
	}
	boxInspector.dataset.empty = "false";
	boxInspectorTitle.textContent = sourceLabelForItem(item);
	boxInspectorTitle.title = boxInspectorTitle.textContent;
	renderBoxSlot(scene, item);
	const fitButton = document.getElementById("box-fit-toggle");
	fitButton.textContent = tr(item.cover === false ? "Fill" : "Fit");
	fitButton.title = tr(item.cover === false ? "Fill the box by cropping the video edges." : "Show the whole video without cropping.");
	document.getElementById("box-x").value = round(item.x);
	document.getElementById("box-y").value = round(item.y);
	document.getElementById("box-w").value = round(item.w);
	document.getElementById("box-h").value = round(item.h);
}

function finishLayoutEdit() {
	renderAll();
	applySceneToFrame();
}

function updateSelectedBox(values) {
	const item = getSelectedLayoutItem();
	if (!item) {
		return;
	}
	cancelBoxDrag();
	getActiveScene().preset = "";
	if ("w" in values) {
		item.w = clamp(parseFloat(values.w) || item.w, 7, 100 - item.x);
	}
	if ("h" in values) {
		item.h = clamp(parseFloat(values.h) || item.h, 8, 100 - item.y);
	}
	if ("x" in values) {
		item.x = clamp(parseFloat(values.x) || 0, 0, 100 - item.w);
	}
	if ("y" in values) {
		item.y = clamp(parseFloat(values.y) || 0, 0, 100 - item.h);
	}
	finishLayoutEdit();
}

function removeSelectedBox() {
	const scene = getActiveScene();
	const item = getSelectedLayoutItem();
	if (!scene || !item) {
		return;
	}
	removeLayoutBox(scene, item, sourceForLayoutItem(item));
	state.selectedBoxId = null;
	finishLayoutEdit();
}

function normalizeSceneZ(scene) {
	scene.layout
		.slice()
		.sort((a, b) => (a.z || 0) - (b.z || 0))
		.forEach((item, index) => {
			item.z = index + 1;
		});
}

function moveSelectedBoxLayer(direction) {
	const scene = getActiveScene();
	const item = getSelectedLayoutItem();
	if (!scene || !item || scene.layout.length < 2) {
		return;
	}
	normalizeSceneZ(scene);
	const ordered = scene.layout.slice().sort((a, b) => (a.z || 0) - (b.z || 0));
	const index = ordered.findIndex(box => box.id === item.id);
	const targetIndex = clamp(index + direction, 0, ordered.length - 1);
	if (targetIndex === index) {
		return;
	}
	const target = ordered[targetIndex];
	const z = item.z;
	item.z = target.z;
	target.z = z;
	scene.preset = "";
	finishLayoutEdit();
}

function toggleSelectedBoxFit() {
	const item = getSelectedLayoutItem();
	if (!item) {
		return;
	}
	item.cover = item.cover === false;
	finishLayoutEdit();
}

function resetSelectedBox() {
	const item = getSelectedLayoutItem();
	if (!item) {
		return;
	}
	getActiveScene().preset = "";
	item.x = 2;
	item.y = 2;
	item.w = 96;
	item.h = 96;
	finishLayoutEdit();
}

function renameActiveScene(event) {
	const scene = getActiveScene();
	if (!scene) {
		return;
	}
	const nextName = activeSceneTitle.value.trim().slice(0, 48);
	if (!nextName) {
		if (event.type === "change") activeSceneTitle.value = scene.name;
		return;
	}
	if (scene.name === nextName) return;
	scene.name = nextName;
	renderScenes(true);
	saveSession();
}

function activateScene(sceneId) {
	if (!state.scenes.some(scene => scene.id === sceneId)) {
		return;
	}
	cancelBoxDrag();
	if (state.activeSceneId !== sceneId && document.activeElement === activeSceneTitle) {
		activeSceneTitle.blur();
	}
	if (state.pendingDeleteSceneId && state.pendingDeleteSceneId !== sceneId) {
		clearPendingSceneDelete(false);
	}
	state.activeSceneId = sceneId;
	state.selectedBoxId = null;
	renderAll();
	applySceneToFrame();
}

function duplicateActiveScene() {
	const scene = getActiveScene();
	if (!scene) {
		return;
	}
	clearPendingSceneDelete(false);
	const copy = clone(scene);
	copy.id = createId("scene");
	copy.name = `Scene ${state.scenes.length + 1}`;
	copy.layout = (copy.layout || []).map(item => ({ ...item, id: createId("box") }));
	const index = state.scenes.findIndex(item => item.id === scene.id);
	state.scenes.splice(index + 1, 0, copy);
	activateScene(copy.id);
}

function syncSceneActionButtons() {
	const scene = getActiveScene();
	const deleteButton = document.getElementById("delete-scene");
	const moveUpButton = document.getElementById("move-scene-up");
	const moveDownButton = document.getElementById("move-scene-down");
	if (deleteButton) {
		const pending = scene && state.pendingDeleteSceneId === scene.id;
		deleteButton.textContent = tr(pending ? "Confirm Delete" : "Delete");
		deleteButton.classList.toggle("button--danger", Boolean(pending));
		deleteButton.classList.toggle("button--secondary", !pending);
	}
	if (moveUpButton && moveDownButton) {
		const index = scene ? state.scenes.findIndex(item => item.id === scene.id) : -1;
		moveUpButton.disabled = index <= 0;
		moveDownButton.disabled = index < 0 || index >= state.scenes.length - 1;
	}
}

function clearPendingSceneDelete(sync = true) {
	clearTimeout(state.pendingDeleteTimer);
	state.pendingDeleteTimer = null;
	state.pendingDeleteSceneId = null;
	if (sync) {
		syncSceneActionButtons();
	}
}

function deleteActiveScene() {
	const scene = getActiveScene();
	if (!scene || state.scenes.length <= 1) {
		showToast("Keep at least one scene");
		return;
	}
	if (state.pendingDeleteSceneId !== scene.id) {
		clearTimeout(state.pendingDeleteTimer);
		state.pendingDeleteSceneId = scene.id;
		state.pendingDeleteTimer = setTimeout(() => clearPendingSceneDelete(), 4500);
		syncSceneActionButtons();
		showToast(`Click Confirm Delete to remove ${scene.name}`);
		return;
	}
	clearPendingSceneDelete(false);
	const index = state.scenes.findIndex(item => item.id === scene.id);
	state.scenes.splice(index, 1);
	state.activeSceneId = state.scenes[Math.max(0, index - 1)].id;
	renderAll();
	applySceneToFrame();
}

function moveActiveScene(direction) {
	const scene = getActiveScene();
	const index = scene ? state.scenes.findIndex(item => item.id === scene.id) : -1;
	const nextIndex = index + direction;
	if (index < 0 || nextIndex < 0 || nextIndex >= state.scenes.length) {
		showToast(direction < 0 ? "Scene is already first" : "Scene is already last");
		return;
	}
	clearPendingSceneDelete(false);
	const [moved] = state.scenes.splice(index, 1);
	state.scenes.splice(nextIndex, 0, moved);
	renderScenes(true);
	syncSceneActionButtons();
	saveSession();
}

function addScene() {
	clearPendingSceneDelete(false);
	const active = getActiveScene();
	const scene = active
		? {
				...clone(active),
				id: createId("scene"),
				name: `Scene ${state.scenes.length + 1}`,
				layout: (active.layout || []).map(item => ({ ...item, id: createId("box") }))
			}
		: {
				id: createId("scene"),
				name: `Scene ${state.scenes.length + 1}`,
				auto: true,
				layout: []
			};
	state.scenes.push(scene);
	activateScene(scene.id);
}

function ensureEditableScene(forPreset = false) {
	let scene = getActiveScene();
	if (!scene.auto) {
		return scene;
	}
	scene.auto = false;
	const sources = Array.from(state.sources.values()).filter(source => !source.disconnected && !source.queued);
	// In an offline rehearsal, remember the sample panel before Solo limits it.
	if (forPreset && restoreGuests.checked && !getLiveSourceCount()) {
		sources.push(...state.placeholders.slice(0, 9));
	}
	const rects = getGridRects(sources.length);
	scene.layout = sources.map((source, index) => ({ ...layoutItemFromSource(source, index), ...rects[index] }));
	return scene;
}

function getSourceById(sourceId) {
	return state.sources.get(sourceId) || state.placeholders.find(source => source.streamID === sourceId) || null;
}

function sourceMatchesLayoutItem(source, item) {
	if (!source || !item) {
		return false;
	}
	if (item.streamID) {
		return item.streamID === source.streamID;
	}
	if (!source.slot || parseInt(item.slot, 10) + 1 !== source.slot) return false;
	if (source.disconnected) {
		// A retained guest card must not remove the new occupant of its former slot.
		const occupant = findSourceBySlot(item.slot);
		if (occupant && !occupant.placeholder) return false;
	}
	return true;
}

function layoutItemFromSource(source, index) {
	return {
		id: createId("box"),
		streamID: source.placeholder ? "" : source.streamID,
		slot: source.slot ? source.slot - 1 : index,
		label: source.label,
		cover: true,
		z: index + 1
	};
}

function sourceIdentityForLayout(source, index) {
	return {
		streamID: source.placeholder ? "" : source.streamID,
		slot: source.slot ? source.slot - 1 : index,
		label: source.label || ""
	};
}

function layoutItemIdentity(item) {
	return {
		streamID: item.streamID || "",
		slot: Number.isFinite(parseInt(item.slot, 10)) ? parseInt(item.slot, 10) : false,
		label: item.label || ""
	};
}

function setLayoutItemIdentity(item, identity) {
	item.streamID = identity.streamID || "";
	item.slot = identity.slot === false ? false : identity.slot;
	item.label = identity.label || "";
}

function nextZ(scene) {
	return scene.layout.reduce((max, item) => Math.max(max, item.z || 0), 0) + 1;
}

function boxesOverlap(a, b) {
	return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function removeLayoutBox(scene, item, source) {
	const layout = scene.layout;
	if (!scene.preset && source) {
		if (!removedBoxes.has(layout)) removedBoxes.set(layout, { order: layout.slice(), guests: new Map() });
		const saved = removedBoxes.get(layout);
		// Preserve intentional overlaps, such as picture-in-picture, in either return order.
		const overlaps = saved.order.filter(box => boxesOverlap(item, box));
		saved.guests.set(source.streamID, { item, overlaps });
	}
	layout.splice(layout.indexOf(item), 1);
}

function restoreLayoutBox(layout, source, position) {
	const saved = removedBoxes.get(layout);
	if (!saved || !saved.guests.has(source.streamID)) return false;
	const { item, overlaps } = saved.guests.get(source.streamID);
	saved.guests.delete(source.streamID);
	if (!saved.guests.size) removedBoxes.delete(layout);
	if (position || layout.some(box => boxesOverlap(item, box) && !overlaps.includes(box))) return false;

	// Keep edits to other layers, including boxes added while the guest was backstage.
	if (layout.some(box => box.z === item.z)) {
		for (const box of layout) {
			if (box.z >= item.z) box.z++;
		}
	}
	let index = 0;
	for (const box of saved.order) {
		if (box === item) break;
		if (layout.includes(box)) index++;
	}
	// The guest may have changed slots while backstage. Never bring back a different occupant.
	if (!sourceMatchesLayoutItem(source, item)) setLayoutItemIdentity(item, sourceIdentityForLayout(source, index));
	layout.splice(index, 0, item);
	state.selectedBoxId = item.id;
	return true;
}

function addSourceToStage(sourceId, position = null) {
	const source = getSourceById(sourceId);
	if (!source) {
		return;
	}
	const wasAuto = getActiveScene().auto;
	const scene = ensureEditableScene();
	const existing = scene.layout.find(item => sourceMatchesLayoutItem(source, item));
	if (existing) {
		state.selectedBoxId = existing.id;
		if (wasAuto) {
			if (position) {
				existing.x = position.x;
				existing.y = position.y;
				existing.w = position.w;
				existing.h = position.h;
			}
			finishLayoutEdit();
		} else {
			renderAll();
		}
		return;
	}
	if (!scene.preset && restoreLayoutBox(scene.layout, source, position)) {
		finishLayoutEdit();
		return;
	}
	const count = scene.layout.length;
	const item = layoutItemFromSource(source, count);
	state.selectedBoxId = item.id;
	if (!position && scene.preset && count < getPresetLimit(scene.preset)) {
		cancelBoxDrag();
		scene.layout.push(item);
		arrangePreset(scene, scene.preset, scene.layout);
	} else {
		// A deliberate drop or an extra source beyond the preset makes a custom layout.
		scene.preset = "";
		const rect = position || {
			x: Math.min(56, 4 + count * 6),
			y: Math.min(46, 5 + count * 5),
			w: 40,
			h: 36
		};
		Object.assign(item, { x: rect.x, y: rect.y, w: rect.w, h: rect.h, z: nextZ(scene) });
		scene.layout.push(item);
		const saved = removedBoxes.get(scene.layout);
		if (saved) saved.order.push(item);
	}
	finishLayoutEdit();
}

function removeSourceFromStage(sourceId) {
	const source = getSourceById(sourceId);
	if (!source) {
		return;
	}
	const wasAuto = getActiveScene().auto;
	const scene = ensureEditableScene();
	// Auto becomes an editable grid. Keep its preset so returning guests fit the grid.
	if (wasAuto && scene.layout.length <= getPresetLimit("grid")) scene.preset = "grid";
	for (const item of scene.layout.slice()) {
		if (sourceMatchesLayoutItem(source, item)) removeLayoutBox(scene, item, source);
	}
	if (!scene.layout.some(item => item.id === state.selectedBoxId)) {
		state.selectedBoxId = null;
	}
	renderAll();
	applySceneToFrame();
}

function assignSourceToLayoutItem(sourceId, targetBoxId) {
	const source = getSourceById(sourceId);
	const scene = getActiveScene();
	if (!source || !scene || scene.auto) {
		return;
	}
	const target = scene.layout.find(item => item.id === targetBoxId);
	if (!target) {
		return;
	}
	const targetIndex = scene.layout.findIndex(item => item.id === target.id);
	const existing = scene.layout.find(item => sourceMatchesLayoutItem(source, item));
	if (existing && existing.id === target.id) {
		state.selectedBoxId = target.id;
		renderLayout();
		return;
	}
	assignLayoutSource(target, sourceIdentityForLayout(source, targetIndex), existing);
}

function changeBoxSlot() {
	const target = getSelectedLayoutItem();
	if (!target || boxSlot.value === (target.streamID ? "" : String(target.slot + 1))) return;
	cancelBoxDrag();
	if (!boxSlot.value) {
		const source = sourceForLayoutItem(target);
		if (source && !source.placeholder) assignLayoutSource(target, sourceIdentityForLayout(source, target.slot));
		return;
	}
	// A numbered box follows the slot, even when a live guest currently fills it.
	const slot = Number(boxSlot.value) - 1;
	const source = findSourceBySlot(slot);
	const existing = getActiveScene().layout.find(item => item !== target && (item.streamID ? sourceMatchesLayoutItem(source, item) : item.slot === slot));
	assignLayoutSource(target, { slot }, existing);
}

function assignLayoutSource(target, identity, existing) {
	if (existing) {
		setLayoutItemIdentity(existing, layoutItemIdentity(target));
		setStatus("Swapped sources", "live");
	} else {
		setStatus("Source replaced", "live");
	}
	setLayoutItemIdentity(target, identity);
	state.selectedBoxId = target.id;
	finishLayoutEdit();
}

// Keep the previous arrangement out of saved shows and links.
function presetSourceId(item) {
	const source = sourceForLayoutItem(item);
	if (!source || source.disconnected || source.queued) return "";
	return source.streamID;
}

function setPresetLayout(scene, layout, name) {
	const after = layout.map(presetSourceId);
	const switchingSpeaker = name && scene.layout.length === 1;
	if (
		(switchingSpeaker || restoreGuests.checked) &&
		canRestoreLayout() &&
		layout.length < previousPreset.layout.length &&
		after.every(id => previousPreset.before.includes(id))
	) {
		// Keep the full panel through successive smaller presets and speaker changes.
		if (name) {
			if (scene.name !== previousPreset.soloName) previousPreset.name = scene.name;
			previousPreset.soloName = name;
		}
		previousPreset.after = after;
	} else if (layout.length < scene.layout.length) {
		previousPreset = {
			scene,
			layout: scene.layout,
			preset: scene.preset,
			before: scene.layout.map(presetSourceId),
			after,
			name: scene.name,
			soloName: name
		};
	}
	scene.layout = layout;
	if (name) scene.name = name;
}

function canRestoreLayout() {
	const scene = getActiveScene();
	if (!previousPreset || previousPreset.scene !== scene || scene.auto) return false;
	function sameSources(layout, ids) {
		if (layout.length !== ids.length) return false;
		for (let i = 0; i < layout.length; i++) {
			if (!ids[i] || presetSourceId(layout[i]) !== ids[i]) return false;
		}
		return true;
	}
	return sameSources(previousPreset.layout, previousPreset.before) && sameSources(scene.layout, previousPreset.after);
}

function restoreLayout() {
	if (!canRestoreLayout()) return;
	const scene = getActiveScene();
	scene.layout = previousPreset.layout;
	scene.preset = previousPreset.preset;
	if (scene.name === previousPreset.soloName) scene.name = previousPreset.name;
	previousPreset = null;
	state.selectedBoxId = null;
	finishLayoutEdit();
}

function soloSource(sourceId) {
	const source = getSourceById(sourceId);
	if (!source) {
		return;
	}
	const scene = ensureEditableScene();
	const name = source.label ? `Solo: ${source.label}` : "Solo";
	const layout = [
		{
			id: createId("box"),
			streamID: source.placeholder ? "" : source.streamID,
			slot: source.slot ? source.slot - 1 : 0,
			label: source.label,
			x: 2,
			y: 2,
			w: 96,
			h: 96,
			z: 1,
			cover: true
		}
	];
	setPresetLayout(scene, layout, name);
	scene.preset = "solo";
	state.selectedBoxId = null;
	finishLayoutEdit();
}

function spotlightSource(sourceId) {
	const source = getSourceById(sourceId);
	if (!source || source.disconnected || source.queued) {
		return;
	}
	const scene = ensureEditableScene();
	let items = currentLayoutItemsForPreset(scene, Math.max(9, scene.layout.length));
	let featured = items.find(item => sourceMatchesLayoutItem(source, item));
	if (!featured) {
		featured = layoutItemFromSource(source, items.length);
	}
	items = [featured].concat(items.filter(item => item !== featured && !sourceMatchesLayoutItem(source, item))).slice(0, 9);
	scene.name = source.label ? `Spotlight: ${source.label}` : "Spotlight";
	arrangePreset(scene, "spotlight", items, true);
	state.selectedBoxId = scene.layout.length ? scene.layout[0].id : null;
	renderAll();
	applySceneToFrame();
}

function toggleSourceControl(streamID, control) {
	const source = state.sources.get(streamID);
	if (!source || source.disconnected || source.queued) {
		return;
	}
	const action = control === "video" ? "video" : "mic";
	framePost({ target: streamID, action });
	if (control === "video") {
		source.videoMuted = !source.videoMuted;
		setStatus(source.videoMuted ? "Camera off request sent" : "Camera on request sent", "live");
	} else {
		source.muted = !source.muted;
		setStatus(source.muted ? "Mute request sent" : "Unmute request sent", "live");
	}
	renderSources();
	setTimeout(refreshState, 900);
}

async function loadSourceDevices(streamID, options = {}) {
	const source = state.sources.get(streamID);
	if (!source || source.placeholder || source.disconnected) {
		return;
	}
	source.devicesLoading = true;
	source.deviceError = "";
	renderSources();
	try {
		const response = await frameRequest({ function: "getGuestMediaDevices", target: streamID }, "guestMediaDevices", 6500);
		const liveSource = state.sources.get(streamID);
		if (!liveSource) {
			return;
		}
		liveSource.devicesLoading = false;
		if (!response || response.ok === false) {
			liveSource.devicesLoaded = false;
			liveSource.devices = [];
			liveSource.deviceError = (response && response.error) || "Unable to load devices";
		} else {
			liveSource.devices = normalizeGuestDevices(response.devices);
			liveSource.devicesLoaded = true;
			liveSource.deviceError = liveSource.devices.length ? "" : "No switchable devices returned";
			liveSource.currentVideoLabel = response.currentVideoLabel || "";
			liveSource.currentAudioLabel = response.currentAudioLabel || "";
			liveSource.currentSpeakerLabel = response.currentSpeakerLabel || "";
		}
		renderSources();
		if (!options.silent) {
			showToast(liveSource.deviceError || "Guest devices loaded");
		}
	} catch (error) {
		const liveSource = state.sources.get(streamID);
		if (liveSource) {
			liveSource.devicesLoading = false;
			liveSource.devicesLoaded = false;
			liveSource.deviceError = "Unable to load devices";
			renderSources();
		}
		if (!options.silent) {
			showToast("Unable to load devices");
		}
	}
}

async function changeSourceDevice(streamID, kind, deviceId) {
	const source = state.sources.get(streamID);
	if (!source || source.placeholder || source.disconnected || !deviceId) {
		return;
	}
	const label = kind === "camera" ? "Camera" : kind === "speaker" ? "Speaker" : "Microphone";
	setStatus(`${label} change requested`, "live");
	try {
		const response = await frameRequest({ function: "setGuestMediaDevice", target: streamID, kind, deviceId }, "guestMediaDeviceChange", 9500);
		if (!response || response.ok === false) {
			throw new Error((response && response.error) || "Unable to change device");
		}
		showToast(`${label} changed`);
		setTimeout(() => loadSourceDevices(streamID, { silent: true }), 900);
		setTimeout(refreshState, 900);
	} catch (error) {
		setStatus(`${label} change failed`, "idle");
		showToast(error.message || `${label} change failed`);
	}
}

async function activateQueuedGuest(streamID) {
	const source = state.sources.get(streamID);
	if (!source || !source.queued) {
		return;
	}
	setStatus("Activating guest", "live");
	try {
		const response = await frameRequest({ function: "activateQueuedGuest", target: streamID }, "queuedGuestActivation", 4500);
		if (!response || response.ok !== true) {
			throw new Error("Unable to activate guest");
		}
		showToast("Activation sent");
		refreshState();
	} catch (error) {
		setStatus("Reconnecting", "idle");
		showToast("Unable to activate guest");
	}
}

function currentLayoutItemsForPreset(scene, limit) {
	if (!scene.layout.length && (!restoreGuests.checked || !getLiveSourceCount())) {
		return buildSourceList()
			.filter(source => !source.disconnected && !source.queued)
			.slice(0, limit)
			.map(layoutItemFromSource);
	}
	const items = scene.layout.slice(0, limit);
	if (restoreGuests.checked && items.length < limit && canRestoreLayout()) {
		// Keep the current speaker first. Never fill spare places from backstage.
		for (const item of previousPreset.layout) {
			if (items.length === limit) break;
			if (!previousPreset.after.includes(presetSourceId(item))) items.push(item);
		}
		if (scene.name === previousPreset.soloName) scene.name = previousPreset.name;
	}
	return items.map((item, index) => ({ ...item, z: index + 1 }));
}

function sourceForLayoutItem(item) {
	if (item.streamID) {
		return state.sources.get(item.streamID) || null;
	}
	return findSourceBySlot(item.slot);
}

function prioritizePresetItems(items, name) {
	if (name !== "screen") {
		return items;
	}
	return items.slice().sort((a, b) => {
		const sourceA = sourceForLayoutItem(a);
		const sourceB = sourceForLayoutItem(b);
		const screenA = Boolean(sourceA && sourceA.screenSharing);
		const screenB = Boolean(sourceB && sourceB.screenSharing);
		if (screenA !== screenB) {
			return screenA ? -1 : 1;
		}
		return (a.z || 0) - (b.z || 0);
	});
}

// Keep saved arrangements separate from editable scenes. Box IDs belong to the editor.
function layoutSnapshot(scene) {
	return scene.layout.map(({ id, ...item }) => item);
}

function sameLayout(a, b) {
	return a.length === b.length && a.every((box, i) => {
		const other = b[i];
		return box.slot === other.slot && box.streamID === other.streamID && box.cover === other.cover &&
			box.x === other.x && box.y === other.y && box.w === other.w && box.h === other.h && box.z === other.z;
	});
}

function availableLayoutName(layouts, original, layout) {
	let name = original.slice(0, 48);
	let number = 2;
	let match = layouts.find(saved => saved.name === name);
	while (match) {
		if (layout && sameLayout(match.layout, layout)) return "";
		const suffix = " (" + number++ + ")";
		name = original.slice(0, 48 - suffix.length) + suffix;
		match = layouts.find(saved => saved.name === name);
	}
	return name;
}

function addCustomLayout(layouts, scene, id) {
	const name = availableLayoutName(layouts, scene.name, scene.layout);
	if (!name) return;
	// Stream Deck keys follow a saved layout across renames and template imports.
	if (typeof id !== "string" || !/^layout_[a-z0-9]{1,12}_[a-z0-9]{1,6}$/.test(id) || layouts.some(saved => saved.id === id)) {
		id = createId("layout");
	}
	layouts.push({ id, name, layout: layoutSnapshot(scene) });
}

function readCustomLayouts(payload, scenes, onDamaged) {
	const layouts = [];
	// Older shows kept Mixer imports only as fixed scenes. An explicit empty list stays empty.
	if (payload.customLayouts === undefined) {
		for (const scene of scenes) {
			if (!scene.auto && !scene.preset && scene.layout.length) addCustomLayout(layouts, scene);
		}
		return layouts;
	}
	if (!Array.isArray(payload.customLayouts)) {
		if (!onDamaged) throw new Error("Invalid custom layouts");
		onDamaged();
		return layouts;
	}
	payload.customLayouts.forEach((item, index) => {
		try {
			const saved = normalizeTemplateScene(item, index);
			if (!saved.layout.length) throw new Error("Empty custom layout");
			addCustomLayout(layouts, saved, item.id);
		} catch (error) {
			if (!onDamaged) throw error;
			onDamaged();
		}
	});
	return layouts;
}

function applyCustomLayout(saved) {
	cancelBoxDrag();
	const scene = getActiveScene();
	if (canRestoreLayout() && scene.name === previousPreset.soloName) scene.name = previousPreset.name;
	scene.auto = false;
	setPresetLayout(scene, saved.layout.map(item => ({ ...item, id: createId("box") })));
	scene.preset = "";
	selectedCustomLayout = saved;
	state.selectedBoxId = null;
	finishLayoutEdit();
}

function matchingCustomLayout(scene) {
	if (!scene || scene.auto) return null;
	if (state.customLayouts.includes(selectedCustomLayout) && sameLayout(selectedCustomLayout.layout, scene.layout)) return selectedCustomLayout;
	return scene.preset ? null : state.customLayouts.find(saved => sameLayout(saved.layout, scene.layout));
}

function syncCustomLayouts(scene) {
	saveLayoutButton.disabled = !scene || scene.auto || !scene.layout.length;
	selectedCustomLayout = matchingCustomLayout(scene);
	state.customLayouts.forEach((saved, index) => {
		const button = customLayoutList.children[index];
		// Saving a built-in preset keeps that preset active but selects the new copy in Manage.
		const active = saved === selectedCustomLayout && !scene.preset;
		if (active && button.getAttribute("aria-pressed") !== "true") revealCustomLayout(button);
		button.setAttribute("aria-pressed", String(active));
		button.title = saved.name + " — " + saved.layout.map(sourceLabelForItem).join(", ");
		button.title += "\n" + tr("Apply these saved positions and guest assignments to the current scene.");
	});
}

function revealCustomLayout(button) {
	const list = customLayoutList.getBoundingClientRect();
	const card = button.getBoundingClientRect();
	if (card.left < list.left) customLayoutList.scrollLeft += card.left - list.left - 2;
	else if (card.right > list.right) customLayoutList.scrollLeft += card.right - list.right + 2;
}

function updateLayoutScrollButtons() {
	scrollBack.disabled = customLayoutList.scrollLeft <= 1;
	scrollForward.disabled = customLayoutList.scrollLeft + customLayoutList.clientWidth >= customLayoutList.scrollWidth - 1;
}

function resizeCustomLayouts() {
	// Measure against the space available without the arrows, even when they're visible.
	const gap = parseFloat(getComputedStyle(customLayoutList.parentElement).columnGap);
	const controls = layoutScroll.offsetWidth ? layoutScroll.offsetWidth + gap : 0;
	layoutScroll.classList.toggle("hidden", customLayoutList.scrollWidth <= customLayoutList.clientWidth + controls);
	const active = customLayoutList.querySelector('[aria-pressed="true"]');
	if (active) revealCustomLayout(active);
	updateLayoutScrollButtons();
}

function renderCustomLayouts() {
	const scroll = customLayoutList.scrollLeft;
	document.getElementById("custom-layouts").classList.toggle("hidden", !state.customLayouts.length);
	customLayoutList.innerHTML = "";
	for (const saved of state.customLayouts) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "custom-layout";
		const name = document.createElement("span");
		name.textContent = saved.name;
		button.append(layoutThumbnail(saved), name);
		button.addEventListener("click", () => applyCustomLayout(saved));
		customLayoutList.append(button);
	}
	customLayoutList.scrollLeft = scroll;
	resizeCustomLayouts();
	syncCustomLayouts(getActiveScene());
	updateStudioStatus(true);
}

function resetLayoutForm() {
	layoutName.setCustomValidity("");
	deleteLayoutButton.textContent = tr("Delete layout");
	deleteLayoutButton.dataset.confirm = "false";
}

function selectSavedLayout() {
	layoutName.value = savedLayout.selectedIndex < 0
		? availableLayoutName(state.customLayouts, getActiveScene().name)
		: state.customLayouts[savedLayout.selectedIndex].name;
	resetLayoutForm();
}

function openLayoutDialog(manage) {
	layoutToSave = manage ? null : layoutSnapshot(getActiveScene());
	if (!manage && !layoutToSave.length) return;
	document.getElementById("layout-dialog-title").textContent = tr(manage ? "Manage layouts" : "Save layout");
	document.getElementById("saved-layout-field").classList.toggle("hidden", !manage);
	deleteLayoutButton.classList.toggle("hidden", !manage);
	savedLayout.innerHTML = "";
	if (manage) {
		for (const saved of state.customLayouts) savedLayout.add(new Option(saved.name));
		if (selectedCustomLayout) savedLayout.selectedIndex = state.customLayouts.indexOf(selectedCustomLayout);
	}
	selectSavedLayout();
	layoutDialog.showModal();
	layoutName.select();
}

function saveCustomLayout(event) {
	event.preventDefault();
	const index = savedLayout.selectedIndex;
	const name = layoutName.value.trim();
	if (!name || state.customLayouts.some((saved, i) => i !== index && saved.name === name)) {
		layoutName.setCustomValidity(tr(name ? "Choose a different name" : "Enter a layout name"));
		layoutName.reportValidity();
		return;
	}
	if (index < 0) {
		selectedCustomLayout = { id: createId("layout"), name, layout: layoutToSave };
		state.customLayouts.push(selectedCustomLayout);
	} else {
		state.customLayouts[index].name = name;
	}
	layoutDialog.close();
	renderCustomLayouts();
	if (index < 0) customLayoutList.scrollLeft = customLayoutList.scrollWidth;
	showToast(saveSession() ? "Layout saved" : STORAGE_WARNING);
}

function deleteCustomLayout() {
	if (deleteLayoutButton.dataset.confirm !== "true") {
		deleteLayoutButton.textContent = tr("Confirm Delete");
		deleteLayoutButton.dataset.confirm = "true";
		return;
	}
	state.customLayouts.splice(savedLayout.selectedIndex, 1);
	layoutDialog.close();
	renderCustomLayouts();
	showToast(saveSession() ? "Layout deleted" : STORAGE_WARNING);
}

function applyPreset(name) {
	cancelBoxDrag();
	if (name === "auto") {
		const scene = getActiveScene();
		scene.auto = true;
		scene.preset = "";
		scene.layout = [];
		state.selectedBoxId = null;
		finishLayoutEdit();
		return;
	}
	const scene = ensureEditableScene(true);
	arrangePreset(scene, name, currentLayoutItemsForPreset(scene, getPresetLimit(name)), true);
	finishLayoutEdit();
}

function arrangePreset(scene, name, items, resetFit = false) {
	setPresetLayout(scene, prioritizePresetItems(items, name));
	scene.preset = name;
	const rects = getPresetRects(name, Math.max(1, items.length));
	scene.layout.forEach((item, index) => {
		Object.assign(item, rects[index]);
		item.z = index + 1;
		if (resetFit) item.cover = true;
	});
}

function getPresetLimit(name) {
	if (name === "solo") {
		return 1;
	}
	if (name === "duo" || name === "pip" || name === "vertical") {
		return 2;
	}
	return 9;
}

function getPresetRects(name, count) {
	if (name === "solo" || count === 1) {
		return [{ x: 2, y: 2, w: 96, h: 96 }];
	}
	if (name === "pip") {
		return [
			{ x: 2, y: 2, w: 96, h: 96 },
			{ x: 69, y: 65, w: 27, h: 29 }
		];
	}
	if (name === "vertical") {
		return [
			{ x: 18, y: 2, w: 30, h: 96 },
			{ x: 52, y: 2, w: 30, h: 96 }
		];
	}
	if (name === "screen") {
		return getScreenRects(count);
	}
	if (name === "spotlight") {
		return getSpotlightRects(count);
	}
	if (name === "grid" || name === "nine") {
		return getGridRects(count);
	}
	if (name === "rows") {
		return getRowRects(count);
	}
	return [
		{ x: 2, y: 2, w: 47, h: 96 },
		{ x: 51, y: 2, w: 47, h: 96 }
	];
}

function getGridRects(count) {
	const cols = count <= 2 ? count : count <= 4 ? 2 : 3;
	const rows = Math.ceil(count / cols);
	const gap = 2;
	const cellW = (96 - gap * (cols - 1)) / cols;
	const cellH = (96 - gap * (rows - 1)) / rows;
	return Array.from({ length: count }, (_, index) => ({
		x: 2 + (index % cols) * (cellW + gap),
		y: 2 + Math.floor(index / cols) * (cellH + gap),
		w: cellW,
		h: cellH
	}));
}

function getSpotlightRects(count) {
	if (count <= 1) {
		return [{ x: 2, y: 2, w: 96, h: 96 }];
	}
	const sideCount = count - 1;
	const many = sideCount > 4;
	const main = { x: 2, y: 2, w: many ? 60 : 68, h: 96 };
	const railX = many ? 64 : 72;
	const railW = many ? 34 : 26;
	const cols = many ? 2 : 1;
	const rows = Math.ceil(sideCount / cols);
	const gap = 2;
	const cellW = (railW - gap * (cols - 1)) / cols;
	const cellH = (96 - gap * (rows - 1)) / rows;
	const side = Array.from({ length: sideCount }, (_, index) => ({
		x: railX + (index % cols) * (cellW + gap),
		y: 2 + Math.floor(index / cols) * (cellH + gap),
		w: cellW,
		h: cellH
	}));
	return [main].concat(side);
}

function getScreenRects(count) {
	if (count <= 1) {
		return [{ x: 2, y: 2, w: 96, h: 96 }];
	}
	const main = { x: 2, y: 2, w: 72, h: 96 };
	const railCount = count - 1;
	const gap = 2;
	const cellH = (96 - gap * (railCount - 1)) / railCount;
	const rail = Array.from({ length: railCount }, (_, index) => ({
		x: 76,
		y: 2 + index * (cellH + gap),
		w: 22,
		h: cellH
	}));
	return [main].concat(rail);
}

function getRowRects(count) {
	const rows = Math.min(count, 3);
	const cols = Math.ceil(count / rows);
	const gap = 2;
	const cellW = (96 - gap * (cols - 1)) / cols;
	const cellH = (96 - gap * (rows - 1)) / rows;
	return Array.from({ length: count }, (_, index) => ({
		x: 2 + Math.floor(index / rows) * (cellW + gap),
		y: 2 + (index % rows) * (cellH + gap),
		w: cellW,
		h: cellH
	}));
}

function exportLayoutItem(item) {
	const output = {
		x: round(item.x),
		y: round(item.y),
		w: round(item.w),
		h: round(item.h),
		z: item.z || 0,
		cover: item.cover !== false,
		rounded: state.brand.radius,
		margin: 0
	};
	if (state.sceneOptions.transition !== null) {
		output.animated = state.sceneOptions.transition;
	}
	if (Number.isFinite(parseInt(item.slot, 10))) {
		output.slot = parseInt(item.slot, 10);
	}
	return output;
}

function buildLayoutPayload(scene, resolveSlots = false) {
	if (!scene || (scene.auto && !state.featuredChat)) {
		return false;
	}
	let items = scene.layout;
	if (scene.auto) {
		const sources = Array.from(state.sources.values()).filter(source => !source.disconnected && !source.queued);
		const rects = getGridRects(sources.length);
		items = sources.map((source, index) => ({ ...layoutItemFromSource(source, index), ...rects[index] }));
	}
	const overlay = state.featuredChat ? {
		x: 5, y: 73, w: 90, h: 25, z: 1000000,
		text: state.featuredChat, textColor: "#ffffff", textBackground: "#101722",
		fontSize: "2.4vh", textPosition: "50%"
	} : null;
	if (!resolveSlots && !items.some(item => item.streamID)) {
		const layout = items.map(exportLayoutItem);
		if (overlay) layout.push(overlay);
		return layout;
	}
	const combined = {};
	items.forEach(item => {
		const output = exportLayoutItem(item);
		if (item.streamID) {
			combined[item.streamID] = output;
			return;
		}
		const source = findSourceBySlot(item.slot);
		if (source && !source.placeholder) {
			combined[source.streamID] = output;
			return;
		}
		if (!combined[""]) {
			combined[""] = [];
		}
		combined[""].push(output);
	});
	if (overlay) {
		if (!combined[""]) combined[""] = [];
		combined[""].push(overlay);
	}
	return combined;
}

function applySceneToFrame() {
	const scene = getActiveScene();
	if (state.iframeReady && scene) {
		const layout = buildLayoutPayload(scene);
		framePost({ scene: "0", layout });
		const changed = state.lastAppliedSceneId !== scene.id;
		state.lastAppliedSceneId = scene.id;
		renderScenes(changed);
		setStatus(scene.auto ? "Auto layout" : "Updated", "live");
	}
	return saveSession();
}

function round(value) {
	return Math.round(parseFloat(value) * 1000) / 1000;
}

function beginBoxDrag(event, boxId, mode) {
	if (event.button !== 0 || state.dragOperation || event.isPrimary === false) {
		return;
	}
	event.preventDefault();
	event.stopPropagation();
	stageOverlay.focus({ preventScroll: true });
	const scene = getActiveScene();
	if (!scene || scene.auto) {
		return;
	}
	const item = scene.layout.find(box => box.id === boxId);
	if (!item) {
		return;
	}
	state.selectedBoxId = boxId;
	const rect = stageOverlay.getBoundingClientRect();
	// Guest changes and Reapply Scene can resend the layout before pointerup.
	state.dragOperation = {
		mode,
		item,
		pointerId: event.pointerId,
		startX: event.clientX,
		startY: event.clientY,
		stageWidth: rect.width,
		stageHeight: rect.height,
		preview: { x: item.x, y: item.y, w: item.w, h: item.h }
	};
	stageOverlay.dataset.dragging = "true";
	window.addEventListener("pointermove", handleBoxDrag);
	window.addEventListener("pointerup", endBoxDrag);
	window.addEventListener("pointercancel", cancelBoxDrag);
	renderLayout();
}

function handleBoxDrag(event) {
	const drag = state.dragOperation;
	if (!drag || event.pointerId !== drag.pointerId) {
		return;
	}
	const item = drag.item;
	if (!drag.moved && Math.abs(event.clientX - drag.startX) < 3 && Math.abs(event.clientY - drag.startY) < 3) return;
	drag.moved = true;
	const deltaX = ((event.clientX - drag.startX) / drag.stageWidth) * 100;
	const deltaY = ((event.clientY - drag.startY) / drag.stageHeight) * 100;
	if (drag.mode === "resize") {
		drag.preview.w = clamp(item.w + deltaX, 7, 100 - item.x);
		drag.preview.h = clamp(item.h + deltaY, 8, 100 - item.y);
	} else {
		drag.preview.x = clamp(item.x + deltaX, 0, 100 - item.w);
		drag.preview.y = clamp(item.y + deltaY, 0, 100 - item.h);
	}
	const box = stageOverlay.querySelector(`[data-box-id="${item.id}"]`);
	if (box) positionLayoutBox(box, item);
}

function clearBoxDrag() {
	window.removeEventListener("pointermove", handleBoxDrag);
	window.removeEventListener("pointerup", endBoxDrag);
	window.removeEventListener("pointercancel", cancelBoxDrag);
	delete stageOverlay.dataset.dragging;
	state.dragOperation = null;
}

function cancelBoxDrag(event) {
	// A Stream Deck key can switch scenes or replace a layout before pointerup.
	const drag = state.dragOperation;
	if (!drag || (event && event.pointerId !== drag.pointerId)) return;
	clearBoxDrag();
	if (event) renderLayout();
}

function endBoxDrag(event) {
	const drag = state.dragOperation;
	if (!drag || event.pointerId !== drag.pointerId) return;
	clearBoxDrag();
	if (!getActiveScene().layout.includes(drag.item)) return;
	if (!Object.keys(drag.preview).some(key => drag.item[key] !== drag.preview[key])) return;
	getActiveScene().preset = "";
	Object.assign(drag.item, drag.preview);
	applySceneToFrame();
	renderBoxInspector();
}

function renderJoinSoundButton() {
	if (!joinSoundButton) {
		return;
	}
	joinSoundButton.textContent = tr(state.joinSound ? "Sound On" : "Sound Off");
	joinSoundButton.setAttribute("aria-pressed", state.joinSound ? "true" : "false");
	joinSoundButton.title = tr(state.joinSound ? "Turn off the guest join sound." : "Play a sound when a guest joins.");
}

function ensureAudioContext() {
	const AudioContext = window.AudioContext || window.webkitAudioContext;
	if (!AudioContext) {
		return null;
	}
	if (!state.audioContext) {
		state.audioContext = new AudioContext();
	}
	if (state.audioContext.state === "suspended") {
		state.audioContext.resume().catch(() => {});
	}
	return state.audioContext;
}

function playJoinSound() {
	if (!state.joinSound) {
		return;
	}
	const audioContext = ensureAudioContext();
	if (!audioContext) {
		return;
	}
	const now = audioContext.currentTime;
	const oscillator = audioContext.createOscillator();
	const gain = audioContext.createGain();
	oscillator.type = "sine";
	oscillator.frequency.setValueAtTime(880, now);
	oscillator.frequency.setValueAtTime(1175, now + 0.11);
	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
	oscillator.connect(gain);
	gain.connect(audioContext.destination);
	oscillator.start(now);
	oscillator.stop(now + 0.25);
}

function toggleJoinSound() {
	state.joinSound = !state.joinSound;
	try {
		localStorage.setItem(JOIN_SOUND_STORAGE_KEY, state.joinSound ? "1" : "0");
	} catch (error) {
		console.warn("Unable to persist join sound preference", error);
	}
	if (state.joinSound) {
		ensureAudioContext();
	}
	renderJoinSoundButton();
	showToast(state.joinSound ? "Join sound enabled" : "Join sound disabled");
}

function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}

function addPlaceholder() {
	const nextSlot = getNextSlot();
	const placeholder = {
		streamID: createId("placeholder"),
		label: `Guest Slot ${nextSlot}`,
		slot: nextSlot,
		placeholder: true
	};
	state.placeholders.push(placeholder);
	renderSources();
	showToast(saveSession() ? tr("Guest Slot {slot} added at the bottom of the list.").replace("{slot}", nextSlot) : STORAGE_WARNING);
}

function getNextSlot() {
	return Math.max(0, ...state.placeholders.map(item => item.slot || 0), ...Array.from(state.sources.values()).map(item => item.slot || 0)) + 1;
}

function addSampleSources() {
	const existing = new Set(state.placeholders.filter(item => item.sample).map(item => item.label));
	let nextSlot = getNextSlot();
	let added = 0;
	SAMPLE_SOURCES.forEach(sample => {
		if (existing.has(sample.label)) {
			return;
		}
		state.placeholders.push({
			streamID: createId("sample"),
			label: sample.label,
			slot: nextSlot++,
			placeholder: true,
			sample: true,
			color: sample.color,
			screenSharing: Boolean(sample.screenSharing),
			loudness: sample.loudness || 0
		});
		added++;
	});
	renderSources();
	saveSession();
	showToast(added ? "Sample sources added" : "Sample sources already added");
}

function updateActiveBrand(event) {
	const control = event.target;
	if (control.id === "brand-background") {
		// Older color inputs can fall back to text while the user is typing.
		if (!/^#[0-9a-f]{6}$/i.test(control.value)) {
			if (event.type === "change") {
				control.value = state.brand.background;
				showToast("Enter a hex color such as #05070d.");
			}
			return;
		}
		if (control.value === state.brand.background) return;
		state.brand.background = control.value;
		document.documentElement.style.setProperty("--stage-bg", state.brand.background);
		if (state.sceneOptions.useBackground) renderSceneLink();
	} else if (control.id === "brand-labels") {
		if (control.checked === state.brand.labels) return;
		state.brand.labels = control.checked;
		renderLayout();
	} else {
		const radius = parseInt(control.value, 10) || 0;
		if (radius === state.brand.radius) return;
		state.brand.radius = radius;
		updateBrandControls();
		renderLayout();
		applySceneToFrame();
		return;
	}
	saveSession();
}

async function copyText(value, label) {
	try {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			await navigator.clipboard.writeText(value);
			showToast(`${label} copied`);
			return;
		}
	} catch (error) {}
	const input = document.createElement("textarea");
	const focused = document.activeElement;
	input.value = value;
	input.style.cssText = "position:fixed;left:-9999px;top:0;";
	document.body.append(input);
	input.select();
	try {
		if (!document.execCommand("copy")) {
			throw new Error("Copy failed");
		}
		showToast(`${label} copied`);
	} catch (error) {
		showToast(`Unable to copy ${label.toLowerCase()}`);
	} finally {
		input.remove();
		if (focused) {
			focused.focus();
		}
	}
}

function openUrl(url, statusText = "Output window opened") {
	const win = window.open(url, "_blank", "toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes,width=1280,height=720");
	if (win && typeof win.focus === "function") {
		win.focus();
	}
	setOutputStatus(win ? statusText : "Popup blocked", win ? "active" : "idle");
	if (!win) {
		showToast("Popup blocked");
	}
	return win;
}

async function startStudio() {
	state.room = sanitizeRoomName(roomNameInput.value || state.room);
	state.password = roomPasswordInput.value || "";
	state.inviteHash = null;
	state.sourceSnapshotReady = false;
	if (!state.room) {
		roomNameInput.focus();
		return;
	}
	loadSession();
	renderCustomLayouts();
	root.dataset.state = "studio";
	renderAll();
	setStatus("Loading", "idle");
	const url = buildDirectorUrl();
	directorFrame.src = url;
	const current = new URL(window.location.href);
	current.searchParams.set("room", state.room);
	if (state.password) {
		current.searchParams.set("password", state.password);
		current.searchParams.delete("pass");
		current.searchParams.delete("pw");
	} else {
		current.searchParams.delete("password");
		current.searchParams.delete("pass");
		current.searchParams.delete("pw");
	}
	history.replaceState(null, "", current.href);
}

function bindEvents() {
	const directorButton = document.getElementById("toggle-director");
	let directorTitle = directorButton.title;
	directorButton.addEventListener("click", function () {
		const open = directorButton.getAttribute("aria-pressed") !== "true";
		directorButton.setAttribute("aria-pressed", open ? "true" : "false");
		directorButton.title = open ? tr("Return to the program preview.") : directorTitle;
		stage.dataset.directorOpen = open ? "true" : "false";
		directorFrame.contentDocument.documentElement.dataset.studioDirector = open ? "true" : "false";
		framePost({ previewMode: !open });
		if (!open) {
			framePost({ toggleSettings: false });
		}
	});
	const directorReturn = document.getElementById("director-return");
	audioInvite.checked = params.has("miconly");
	audioInvite.addEventListener("change", renderLinks);
	hidePreview.checked = params.has("nopreview") || params.has("np");
	hidePreview.addEventListener("change", renderLinks);
	passwordPrompt.addEventListener("change", renderLinks);
	const initialBroadcast = params.get("broadcast") || params.get("bc") || "";
	directorReturn.checked = (params.has("broadcast") || params.has("bc")) && ["false", "0", "no", "off"].indexOf(initialBroadcast) === -1;
	directorReturn.addEventListener("change", function () {
		const current = new URL(window.location.href);
		current.searchParams.delete("broadcast");
		current.searchParams.delete("bc");
		if (directorReturn.checked) {
			current.searchParams.set("broadcast", "");
		}
		history.replaceState(null, "", current.href);
		renderLinks();
	});
	roomForm.addEventListener("submit", event => {
		event.preventDefault();
		startStudio();
	});
	randomRoomButton.addEventListener("click", () => {
		roomNameInput.value = randomRoomName();
		roomNameInput.focus();
	});
	directorFrame.addEventListener("load", () => {
		if (!directorFrame.getAttribute("src")) {
			return;
		}
		const frameDocument = directorFrame.contentDocument;
		state.iframeReady = !!frameDocument;
		if (!frameDocument) return;
		const style = frameDocument.createElement("style");
		style.textContent = "html:not([data-studio-director='true']) #controlButtons, html:not([data-studio-director='true']) #miniPerformer, html:not([data-studio-director='true']) #popupSelector { display: none !important; }";
		style.textContent += "html[data-studio-editor-labels='true']:not([data-studio-director='true']) #gridlayout .video-label { display: none !important; }";
		style.textContent += "html[data-studio-hide-meter='true']:not([data-studio-director='true']) .signal-meter, html[data-studio-hide-labels='true']:not([data-studio-director='true']) .video-label { display: none !important; }";
		frameDocument.head.appendChild(style);
		syncPreviewGuides();
		directorButton.disabled = false;
		directorButton.title = directorTitle;
		directorButton.setAttribute("aria-pressed", "false");
		stage.dataset.directorOpen = "false";
		const director = directorFrame.contentWindow;
		prepareInviteHash(director);
		registerStudioCommands(director);
		renderLayout();
		if (typeof director.miniTranslate === "function") {
			Promise.resolve(director.session && director.session.languageRequest).then(() => {
				if (!director.translation || !director.translation.innerHTML) return;
				studioText = director.translation.innerHTML;
				document.documentElement.lang = frameDocument.documentElement.lang || "en";
				director.miniTranslate(document.querySelector(".studio-workspace"));
				directorTitle = directorButton.title;
				document.querySelectorAll(".meshcast-output button[title]").forEach(button => {
					button.title = tr(button.title);
				});
				document.getElementById("add-placeholder").setAttribute("aria-label", tr("Add guest slot"));
				document.querySelectorAll("#sources-panel .icon-button[title]").forEach(button => {
					button.setAttribute("aria-label", button.title);
				});
				const storage = document.getElementById("meshcast-storage-status");
				storage.textContent = tr(storage.textContent);
				renderAll();
			});
		}
		setStatus("Connected", "live");
		framePost({ previewMode: true, layout: buildLayoutPayload(getActiveScene()), target: "*" });
		applySceneToFrame();
		refreshState();
		framePost({ getLoudness: true });
		clearInterval(state.pollTimer);
		state.pollTimer = setInterval(refreshState, DEFAULT_POLL_MS);
		clearInterval(state.thumbnailTimer);
		state.thumbnailTimer = setInterval(requestSourceThumbnails, THUMBNAIL_REFRESH_MS);
	});
	window.addEventListener("message", handleFrameMessage);
	window.addEventListener("pagehide", saveSession);
	window.addEventListener("beforeunload", () => {
		saveSession();
		clearInterval(state.pollTimer);
		clearInterval(state.thumbnailTimer);
		for (const source of state.sources.values()) {
			if (source.thumbnailUrl) {
				URL.revokeObjectURL(source.thumbnailUrl);
			}
		}
	});
	window.addEventListener("keydown", event => {
		const target = event.target;
		if (layoutDialog.open) return;
		if (stage.dataset.directorOpen === "true" || stage.dataset.dialogOpen === "true" || state.dragOperation) return;
		if (target && target.closest('[data-panel="chat"]')) return;
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) {
			return;
		}
		if (event.key === "Delete" || event.key === "Backspace") {
			if (getSelectedLayoutItem()) {
				event.preventDefault();
				removeSelectedBox();
			}
		} else if (event.key === "Escape") {
			cancelBoxDrag();
			state.selectedBoxId = null;
			renderLayout();
		} else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
			const item = getSelectedLayoutItem();
			if (!item) {
				return;
			}
			event.preventDefault();
			const step = event.shiftKey ? 5 : 1;
			updateSelectedBox({
				x: item.x + (event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0),
				y: item.y + (event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0)
			});
		}
	});

	document.getElementById("refresh-state").addEventListener("click", refreshState);
	document.getElementById("add-scene").addEventListener("click", addScene);
	document.getElementById("export-template").addEventListener("click", exportTemplate);
	document.getElementById("obs-export-copy").addEventListener("click", () => copyText(document.getElementById("obs-export-json").value, "Template"));
	document.getElementById("obs-export-close").addEventListener("click", () => {
		document.getElementById("obs-export").classList.add("hidden");
		document.getElementById("obs-export-json").value = "";
		document.getElementById("export-template").focus();
	});
	document.getElementById("import-template").addEventListener("click", () => document.getElementById("template-file").click());
	document.getElementById("template-file").addEventListener("change", event => importTemplateFile(event.target.files[0]));
	document.getElementById("duplicate-scene").addEventListener("click", duplicateActiveScene);
	document.getElementById("delete-scene").addEventListener("click", deleteActiveScene);
	document.getElementById("move-scene-up").addEventListener("click", () => moveActiveScene(-1));
	document.getElementById("move-scene-down").addEventListener("click", () => moveActiveScene(1));
	document.getElementById("go-live").addEventListener("click", applySceneToFrame);
	document.getElementById("add-placeholder").addEventListener("click", addPlaceholder);
	document.getElementById("add-samples").addEventListener("click", addSampleSources);
	if (joinSoundButton) {
		joinSoundButton.addEventListener("click", toggleJoinSound);
	}
	activeSceneTitle.addEventListener("input", renameActiveScene);
	activeSceneTitle.addEventListener("change", renameActiveScene);
	activeSceneTitle.addEventListener("keydown", event => {
		if (event.key === "Enter") {
			event.preventDefault();
			activeSceneTitle.blur();
		}
	});
	document.getElementById("box-remove").addEventListener("click", removeSelectedBox);
	document.getElementById("box-backward").addEventListener("click", () => moveSelectedBoxLayer(-1));
	document.getElementById("box-forward").addEventListener("click", () => moveSelectedBoxLayer(1));
	document.getElementById("box-fit-toggle").addEventListener("click", toggleSelectedBoxFit);
	document.getElementById("box-reset").addEventListener("click", resetSelectedBox);
	// A closed select can fire change on every arrow press. Only swap the final choice.
	let browsingSlots = false;
	boxSlot.addEventListener("keydown", event => {
		if (event.key === "Escape" && browsingSlots) {
			renderBoxInspector();
		} else if (event.key === "Enter" && browsingSlots) {
			event.preventDefault();
			changeBoxSlot();
		}
		browsingSlots = !event.altKey && (event.key.startsWith("Arrow") || ["Home", "End", "PageDown", "PageUp"].includes(event.key) || (event.key.length === 1 && event.key !== " "));
	});
	boxSlot.addEventListener("pointerdown", () => { browsingSlots = false; });
	boxSlot.addEventListener("change", () => {
		if (!browsingSlots) changeBoxSlot();
	});
	boxSlot.addEventListener("blur", () => {
		browsingSlots = false;
		changeBoxSlot();
	});
	["box-x", "box-y", "box-w", "box-h"].forEach(id => {
		const updateBoxField = () => {
			const values = {};
			values[id.slice(4)] = document.getElementById(id).value;
			updateSelectedBox(values);
		};
		document.getElementById(id).addEventListener("change", updateBoxField);
	});

	saveLayoutButton.addEventListener("click", () => openLayoutDialog(false));
	customLayoutList.addEventListener("scroll", updateLayoutScrollButtons);
	scrollBack.addEventListener("click", () => { customLayoutList.scrollLeft -= customLayoutList.clientWidth; });
	scrollForward.addEventListener("click", () => { customLayoutList.scrollLeft += customLayoutList.clientWidth; });
	document.getElementById("manage-layouts").addEventListener("click", () => openLayoutDialog(true));
	layoutDialog.addEventListener("close", () => { layoutToSave = null; });
	savedLayout.addEventListener("change", selectSavedLayout);
	layoutName.addEventListener("input", resetLayoutForm);
	document.getElementById("layout-form").addEventListener("submit", saveCustomLayout);
	document.getElementById("layout-cancel").addEventListener("click", () => layoutDialog.close());
	deleteLayoutButton.addEventListener("click", deleteCustomLayout);

	presetButtons.forEach(button => {
		button.addEventListener("click", () => applyPreset(button.dataset.preset));
	});

	document.querySelectorAll(".tab-button").forEach(button => {
		button.addEventListener("click", () => {
			document.querySelectorAll(".tab-button").forEach(tab => tab.setAttribute("aria-pressed", tab === button ? "true" : "false"));
			document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.toggle("hidden", panel.dataset.panel !== button.dataset.tab));
		});
	});

	restoreButton.addEventListener("click", restoreLayout);
	restoreGuests.addEventListener("change", () => {
		renderSources();
		saveSession();
	});
	guidesButton.addEventListener("click", () => {
		if (state.dragOperation) return;
		stage.dataset.guides = stage.dataset.guides === "hidden" ? "visible" : "hidden";
		guidesButton.setAttribute("aria-expanded", String(stage.dataset.guides !== "hidden"));
		syncPreviewGuides();
		renderLayout();
	});
	document.getElementById("scene-background").addEventListener("change", event => {
		state.sceneOptions.useBackground = event.target.checked;
		renderSceneLink();
		saveSession();
	});
	["brand-background", "brand-radius", "brand-labels"].forEach(id => {
		document.getElementById(id).addEventListener("input", updateActiveBrand);
		document.getElementById(id).addEventListener("change", updateActiveBrand);
	});

	stage.addEventListener("dragover", event => {
		event.preventDefault();
		event.dataTransfer.dropEffect = isCleanPreview() ? "none" : "copy";
	});
	stage.addEventListener("drop", event => {
		event.preventDefault();
		delete stage.dataset.dropActive;
		if (isCleanPreview()) return;
		const sourceId = event.dataTransfer.getData("application/x-studio-source");
		if (!sourceId) {
			return;
		}
		const rect = stage.getBoundingClientRect();
		const x = clamp(((event.clientX - rect.left) / rect.width) * 100 - 20, 0, 60);
		const y = clamp(((event.clientY - rect.top) / rect.height) * 100 - 18, 0, 64);
		addSourceToStage(sourceId, { x, y, w: 40, h: 36 });
	});

	stageOverlay.addEventListener("pointerdown", event => {
		if (event.target === stageOverlay && stage.dataset.guides !== "hidden") {
			state.selectedBoxId = null;
			renderLayout();
		}
	});

	document.getElementById("room-copy").addEventListener("click", () => copyText(state.room, "Room name"));
	document.getElementById("copy-invite").addEventListener("click", () => copyText(document.getElementById("invite-link").value, "Invite link"));
	document.getElementById("copy-password").addEventListener("click", () => {
		copyText(document.getElementById("room-password-display").value, "Room password");
	});
	document.getElementById("copy-scene").addEventListener("click", () => copyText(document.getElementById("scene-link").value, "Scene link"));
	document.getElementById("scene-settings-toggle").addEventListener("click", () => {
		const hidden = document.getElementById("scene-settings").classList.toggle("hidden");
		document.getElementById("scene-settings-toggle").setAttribute("aria-expanded", String(!hidden));
	});
	["scene-transition", "scene-labels", "scene-transparent"].forEach(id => {
		document.getElementById(id).addEventListener("change", event => {
			if (id === "scene-transition") {
				state.sceneOptions.transition = event.target.value === "" ? null : Number(event.target.value);
			} else if (id === "scene-labels") {
				state.sceneOptions.labels = event.target.checked;
			} else {
				state.sceneOptions.transparent = event.target.checked;
			}
			state.sceneOptions = normalizeSceneOptions(state.sceneOptions);
			renderLinks();
			if (id === "scene-transition") applySceneToFrame();
			else saveSession();
		});
	});
	document.getElementById("open-scene").addEventListener("click", () => openUrl(buildSceneUrl(), "Scene link opened"));
	document.getElementById("record-scene").addEventListener("click", () => openUrl(buildSceneUrl({ record: true }), "Recorder opened"));
	document.getElementById("meshcast-settings-toggle").addEventListener("click", () => {
		showMeshcastSettings(document.getElementById("meshcast-settings").hidden);
	});
	document.getElementById("open-meshcast").addEventListener("click", function () {
		window.open("https://app.meshcast.io/dashboard#stream-links", "_blank", "noopener,noreferrer");
	});
	if (window.RTCRtpSender && RTCRtpSender.getCapabilities) {
		try {
			var video = RTCRtpSender.getCapabilities("video");
			if (video && video.codecs.length && !video.codecs.some(codec => codec.mimeType.toLowerCase() === "video/h264")) {
				document.getElementById("meshcast-codec-warning").classList.remove("hidden");
			}
		} catch (error) {
			// Capabilities are optional. The publisher still negotiates the codec.
		}
	}
	meshcastMonitor.addEventListener("click", function () {
		refreshMeshcastPublisher();
		if (meshcastPublisher) meshcastPublisher.focus();
	});
	document.getElementById("remember-meshcast").addEventListener("change", saveMeshcastEndpoint);
	document.getElementById("meshcast-endpoint").addEventListener("change", saveMeshcastEndpoint);
	document.getElementById("meshcast-endpoint").addEventListener("input", function () {
		document.getElementById("meshcast-saved").hidden = true;
		document.getElementById("meshcast-storage-status").textContent = tr("Keep this publishing URL private.");
	});
	document.getElementById("forget-meshcast").addEventListener("click", function () {
		try {
			localStorage.removeItem(MESHCAST_STORAGE_KEY);
		} catch (error) {
			document.getElementById("meshcast-storage-status").textContent = "Could not forget the saved URL. Allow browser storage and try again, or clear it in browser site settings.";
			return;
		}
		document.getElementById("meshcast-endpoint").value = "";
		document.getElementById("remember-meshcast").checked = false;
		document.getElementById("meshcast-saved").hidden = true;
		document.getElementById("meshcast-storage-status").textContent = tr("WHIP URL forgotten. An already open publisher is unaffected.");
	});
	document.getElementById("publish-meshcast").addEventListener("click", function () {
		var endpoint = readMeshcastEndpoint();
		if (!endpoint) {
			showMeshcastSettings(true);
			document.getElementById("meshcast-endpoint").focus();
			return;
		}
		saveMeshcastEndpoint();
		var url = new URL(buildSceneUrl({ whipEndpoint: endpoint, meshcast: true }));
		// Meshcast RTMP destinations need H.264; keep custom WHIP codec choices unchanged.
		["mccodec", "meshcastcodec", "mcscreensharecodec", "mcsscodec"].forEach(function (key) {
			url.searchParams.delete(key);
		});
		url.searchParams.set("whipoutcodec", "h264");
		url.searchParams.set("whipoutscreensharecodec", "h264");
		var publisher = openUrl(url.href, "Meshcast publisher opened");
		if (publisher) {
			meshcastPublisher = publisher;
			delete meshcastMonitor.dataset.message;
			refreshMeshcastPublisher();
		}
	});
	document.getElementById("publish-whip").addEventListener("click", () => {
		const endpoint = document.getElementById("whip-endpoint").value.trim();
		if (!endpoint) {
			showToast("Enter a WHIP endpoint");
			return;
		}
		try {
			const url = new URL(endpoint);
			if (!["http:", "https:"].includes(url.protocol)) {
				throw new Error("Unsupported WHIP endpoint protocol");
			}
		} catch (error) {
			showToast("Enter a valid WHIP endpoint");
			return;
		}
		openUrl(buildSceneUrl({ whipEndpoint: endpoint }), "WHIP publisher opened");
	});
}

bindEvents();
window.addEventListener("resize", resizeStage);
window.addEventListener("resize", resizeCustomLayouts);
window.addEventListener("resize", revealActiveScene);
if (typeof ResizeObserver !== "undefined") {
	const stageResizeObserver = new ResizeObserver(resizeStage);
	stageResizeObserver.observe(stage.parentElement);
	stageResizeObserver.observe(boxInspector);
	new ResizeObserver(resizeCustomLayouts).observe(customLayoutList.parentElement);
}
loadMeshcastEndpoint();
setupMultistream();
initChat(function (text) {
	state.featuredChat = text;
	renderLayout();
	applySceneToFrame();
}, tr);

if (state.room) {
	roomNameInput.value = state.room;
	roomPasswordInput.value = state.password;
	startStudio();
} else {
	roomNameInput.value = "";
	translateRoomGate();
}
