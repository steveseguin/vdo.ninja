const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../check.html"), "utf8");
const first = html.indexOf("function loadIframe2(");
const last = html.indexOf("var bitrate =", first);
assert.ok(first >= 0 && last > first);

function fixture(params = "", failure = "") {
    const nodes = [];
    function element(tag) {
        const node = {
            tag, children: [], textContent: "", style: {},
            classList: { remove() {} }, contentWindow: { postMessage() {} },
            setAttribute() {}, appendChild(child) { this.children.push(child); },
            insertBefore(child) { this.children.push(child); },
            remove() { this.removed = true; },
        };
        nodes.push(node);
        return node;
    }
    const byId = Object.fromEntries(["container", "graphs", "feeds"].map(id => [id, element("div")]));
    const document = { createElement: element, getElementById: id => byId[id] || null };
    const requests = [];
    const stopped = [];
    class Request {
        constructor() { requests.push(this); }
        open(method, url) {
            if (failure === "open" && requests.length === 1) throw Error("open failed");
            this.method = method;
            this.url = url;
        }
        send(payload) {
            if (failure === "send" && requests.length === 1) throw Error("send failed");
            this.payload = payload;
        }
        respond(code) { this.status = code; this.onload(); }
    }
    const logged = [{ bitrate: 1000 }];
    const context = vm.createContext({
        document, button: element("button"), buttonContainer: element("div"), iframe1: element("iframe"),
        urlParams: new URLSearchParams(params), streamID: "fixture", recordResults: false,
        checkFinished: false, finishCheck: null, timer: 50, checkDeadline: 20, publisherStatsInterval: 21,
        setInterval: () => 22, clearInterval: id => stopped.push(id), clearTimeout: id => stopped.push(id),
        logged, statsSent: { packets: 15 }, logData: v => logged.push(v), XMLHttpRequest: Request,
    });
    vm.runInContext(html.slice(first, last) + "\nloadIframe2();", context);
    return {
        context, requests, stopped, logged, byId, nodes,
        find: text => nodes.find(n => n.textContent === text),
        links: () => nodes.filter(n => n.tag === "a"),
    };
}

test("ordinary result is shareable only after acknowledgement", () => {
    const f = fixture();
    f.context.finishCheck(false);
    assert.equal(f.requests.length, 1);
    assert.equal(f.requests[0].method, "POST");
    assert.equal(f.requests[0].timeout, 15000);
    assert.equal(f.links().length, 0);
    assert.ok(f.find("Saving test results…"));
    assert.equal(f.context.iframe1.removed, true);
    assert.deepEqual([...f.stopped].sort(), [20, 21, 22]);
    f.requests[0].respond(200);
    assert.ok(f.find("Test results saved."));
    assert.equal(f.links()[0].href, "https://vdo.ninja/results?id=results_fixture");
});

for (const key of ["id", "session"]) {
    test(key + " keeps the receipt without publishing a new guest link", () => {
        const f = fixture(key + "=room%20test");
        f.context.finishCheck(false);
        assert.equal(new URL(f.requests[0].url).searchParams.get("name"), "room test");
        assert.ok(f.find("Saving test results…"));
        f.requests[0].respond(204);
        assert.ok(f.find("Test results saved."));
        assert.equal(f.links().length, 0);
    });
}

for (const [name, trigger] of [
    ["503", r => r.respond(503)], ["offline", r => r.onerror()], ["timeout", r => r.ontimeout()],
    ["aborted upload", r => r.onabort()], ["open", () => {}], ["send", () => {}],
]) {
    test(name + " exposes retry and retains a single measurement snapshot", () => {
        const f = fixture("", name);
        f.context.finishCheck(false);
        const retry = f.find("Retry saving results");
        const firstPayload = f.requests[0].payload;
        trigger(f.requests[0]);
        assert.equal(f.links().length, 0);
        assert.equal(retry.hidden, false);
        f.logged.push({ shouldNotSave: true });
        retry.onclick();
        retry.onclick();
        assert.equal(f.requests.length, 2);
        if (firstPayload) assert.equal(f.requests[1].payload, firstPayload);
        assert.equal(JSON.parse(f.requests[1].payload).length, 2);
        if (f.requests[0].onerror) f.requests[0].onerror(); // An old event must not end a newer attempt.
        f.requests[1].respond(200);
        assert.equal(f.links().length, 1);
        assert.equal(retry.hidden, true);
    });
}

test("user abort marks partial and makes a late deadline harmless", () => {
    const f = fixture();
    f.context.button.onclick();
    f.context.finishCheck(false);
    assert.equal(f.requests.length, 1);
    assert.equal(JSON.parse(f.requests[0].payload).at(-1).partial, true);
    assert.ok(f.find("Test stopped early. Results are partial."));
    assert.equal(f.context.iframe1.removed, true);
    assert.equal(f.byId.feeds.style.display, "none");
    assert.match(html, /checkDeadline = setTimeout\(function\(\)\{\s*finishCheck\(false\)/);
    assert.match(html, /&noaudio&/);
});
