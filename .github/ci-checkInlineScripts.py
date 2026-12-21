"""Syntax-check the executable inline scripts in the main VDO.Ninja page."""

import argparse
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import sys


CLASSIC_TYPES = {"", "text/javascript", "application/javascript",
                 "text/ecmascript", "application/ecmascript"}


class InlineScripts(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag != "script":
            return
        # For duplicate attributes the first occurrence is the browser's value.
        attrs = dict(reversed(attrs))
        kind = (attrs.get("type") or "").strip().lower()
        if "src" in attrs or (kind not in CLASSIC_TYPES and kind != "module"):
            return
        line = self.getpos()[0] + self.get_starttag_text().count("\n")
        self.current = (line, kind, [])

    def handle_data(self, data):
        if self.current is not None:
            self.current[2].append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.current is not None:
            self.scripts.append(self.current)
            self.current = None


def check(path):
    page = InlineScripts()
    page.feed(path.read_text(encoding="utf-8"))
    page.close()
    if not page.scripts:
        print(f"{path}: no executable inline scripts found", file=sys.stderr)
        return False

    passed = True
    for line, kind, chunks in page.scripts:
        # Match the HTML line numbers without executing any page JavaScript.
        source = "\n" * (line - 1) + "".join(chunks)
        if kind == "module":
            cmd = ["node", "--input-type=module", "--check", "-"]
        else:
            # Node's CommonJS wrapper would accept a top-level return.
            cmd = ["node", "-e", "new (require('node:vm').Script)"
                   "(require('node:fs').readFileSync(0, 'utf8'), {filename: '[stdin]'})"]
        result = subprocess.run(cmd, input=source, text=True, capture_output=True)
        if result.returncode:
            print(result.stderr.replace("[stdin]", str(path), 1), file=sys.stderr, end="")
            passed = False
    if passed:
        print(f"{path}: checked {len(page.scripts)} inline scripts")
    return passed


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("page", type=Path, nargs="?", default=Path("index.html"))
    raise SystemExit(0 if check(parser.parse_args().page) else 1)
