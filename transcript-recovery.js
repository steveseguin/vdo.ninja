function openTranscriptDatabase() {
	return new Promise(function (resolve, reject) {
		var blocked = false;
		var request = indexedDB.open("vdo-room-transcripts", 1);
		request.onupgradeneeded = function () {
			var runs = request.result.createObjectStore("runs", { keyPath: "id" });
			runs.createIndex("scopeTime", ["scope", "updated"]);
			runs.createIndex("updated", "updated");
			request.result.createObjectStore("lines", { keyPath: ["run", "sequence"] });
		};
		request.onsuccess = function () {
			var db = request.result;
			if (blocked) { db.close(); return; }
			db.onversionchange = function () { db.close(); };
			resolve(db);
		};
		request.onerror = function () { reject(request.error); };
		request.onblocked = function () {
			blocked = true;
			reject(new Error("Transcript database is busy"));
		};
	});
}

function transcriptTransaction(db, mode, work) {
	return new Promise(function (resolve, reject) {
		var tx = db.transaction(["runs", "lines"], mode);
		var request;
		try {
			request = work(tx.objectStore("runs"), tx.objectStore("lines"));
		} catch (e) {
			tx.abort();
			reject(e);
			return;
		}
		tx.oncomplete = function () { resolve(request && request.result); };
		tx.onabort = tx.onerror = function () { reject(tx.error || new Error("Transcript storage transaction failed")); };
	});
}

function transcriptLineRange(id) {
	return IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]);
}

// IndexedDB has no expiry timer. Remove expired rows on startup or when opening a transcript.
async function pruneDirectorTranscripts(connection) {
	var db = connection || await openTranscriptDatabase();
	try {
		var nextExpiry = 0;
		await transcriptTransaction(db, "readwrite", function (runs, lines) {
			var request = runs.index("updated").openCursor();
			request.onsuccess = function () {
				var cursor = request.result;
				if (!cursor) return;
				if (cursor.key + transcriptRetention > Date.now()) {
					nextExpiry = cursor.key + transcriptRetention;
					return;
				}
				lines.delete(transcriptLineRange(cursor.primaryKey));
				cursor.delete();
				cursor.continue();
			};
		});
		try {
			if (nextExpiry) localStorage.setItem("vdoTranscriptCleanup", nextExpiry);
			else localStorage.removeItem("vdoTranscriptCleanup");
		} catch (e) { }
	} finally {
		if (!connection) db.close();
	}
}

async function holdTranscriptWriter(state, id) {
	if (!navigator.locks) return false;
	return new Promise(function (resolve, reject) {
		navigator.locks.request("vdo-transcript-" + id, { ifAvailable: true }, function (lock) {
			if (!lock || directorTranscript !== state) { resolve(false); return; }
			return new Promise(function (release) {
				state.release = release;
				resolve(true);
			});
		}).catch(reject);
	});
}

function storeTranscriptLines(state, entries, first) {
	if (!state.db || !entries.length || state.failed) return;
	var updated = entries[entries.length - 1].at;
	transcriptTransaction(state.db, "readwrite", function (runs, lines) {
		var request = runs.get(state.id);
		request.onsuccess = function () {
			var count = request.result ? request.result.count : 0;
			// A queued write after a quota failure must not leave a gap in the recovered transcript.
			if (count !== first) {
				runs.transaction.abort();
				return;
			}
			runs.put({ id: state.id, scope: state.key, started: state.started, updated: updated, count: first + entries.length, finished: false });
			entries.forEach(function (entry, i) {
				lines.add({ run: state.id, sequence: first + i, at: entry.at, source: entry.source, content: entry.content });
			});
		};
	}).then(function () {
		try {
			var cleanup = Number(localStorage.getItem("vdoTranscriptCleanup"));
			if (!cleanup || updated + transcriptRetention < cleanup) localStorage.setItem("vdoTranscriptCleanup", updated + transcriptRetention);
		} catch (e) { }
	}).catch(function (err) {
		state.failed = true;
		warnlog(err);
	});
}

async function restoreDirectorTranscript(state) {
	var key = await generateHash(state.scope);
	if (!key || directorTranscript !== state) return;
	var hint = JSON.parse(sessionStorage.getItem("vdoTranscriptRun") || "null");
	var db = await openTranscriptDatabase();
	try {
		await pruneDirectorTranscripts(db);
		var prior;
		var resume = false;
		var fork = false;
		if (hint && hint.key === key) {
			prior = await transcriptTransaction(db, "readonly", function (runs) { return runs.get(hint.id); });
			if (prior && !prior.finished && prior.scope === key && prior.updated > Date.now() - transcriptRetention) {
				if (navigator.locks) {
					resume = await holdTranscriptWriter(state, prior.id);
				} else {
					// pagehide hands only the navigating tab its snapshot. Fork it so two writers can never share an ID.
					fork = hint.restore === true;
				}
			}
			if (!resume && !fork) prior = null;
		}
		if (!prior && session.authUser && session.authUser.userId) {
			// A fresh signed-in tab may download its last inactive meeting until the first new caption.
			var range = IDBKeyRange.bound([key, Date.now() - transcriptRetention], [key, Number.MAX_SAFE_INTEGER], true);
			var match = await transcriptTransaction(db, "readonly", function (runs) { return runs.index("scopeTime").openCursor(range, "prev"); });
			if (match) prior = match.value;
		}
		if (directorTranscript !== state) return;
		var saved = [];
		if (prior) {
			var readSaved = function () {
				return transcriptTransaction(db, "readonly", function (runs, lines) { return lines.getAll(transcriptLineRange(prior.id)); });
			};
			if (resume || fork || prior.finished) {
				saved = await readSaved();
			} else if (navigator.locks) {
				saved = await navigator.locks.request("vdo-transcript-" + prior.id, { ifAvailable: true }, function (lock) {
					return lock ? readSaved() : [];
				});
			}
		}
		state.id = resume ? prior.id : generateRandomString(32);
		if (navigator.locks && !resume && !await holdTranscriptWriter(state, state.id)) return;
		if (directorTranscript !== state || directorTranscriptScope() !== state.scope) return;
		state.key = key;
		if (saved.length && prior.updated > Date.now() - transcriptRetention && (resume || fork || !state.lines.length)) {
			state.saved = saved;
			state.preview = !resume && !fork;
			state.started = prior.started;
			state.updated = Math.max(prior.updated, state.updated);
		}
		sessionStorage.setItem("vdoTranscriptRun", JSON.stringify({ key: key, id: state.id }));
		if (!navigator.locks) {
			state.pagehide = function (event) {
				if (!event.persisted && directorTranscript === state) {
					sessionStorage.setItem("vdoTranscriptRun", JSON.stringify({ key: key, id: state.id, restore: true }));
				}
			};
			window.addEventListener("pagehide", state.pagehide);
		}
		state.db = db;
		if (fork) storeTranscriptLines(state, state.saved, 0);
		storeTranscriptLines(state, state.lines.slice(), state.saved.length);
		setTranscriptExpiry(state);
		showDirectorTranscriptButton();
	} finally {
		if (!state.db) {
			db.close();
			if (state.release) state.release();
		}
	}
}

function finishTranscriptRecovery(state) {
	if (!state.preview && (state.lines.length || state.saved.length)) {
		transcriptTransaction(state.db, "readwrite", function (runs) {
			var request = runs.get(state.id);
			request.onsuccess = function () {
				if (request.result) {
					request.result.finished = true;
					runs.put(request.result);
				}
			};
		}).catch(warnlog);
	}
	state.db.close();
}
