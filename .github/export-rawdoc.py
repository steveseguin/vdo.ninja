"""Build rawdoc.md from a GitBook checkout with links that also work outside GitBook.

Usage: python .github/export-rawdoc.py path/to/vdo.ninja-gitbook path/to/rawdoc.md
"""

import argparse
import io
import posixpath
import re
import subprocess
import tarfile
import tempfile
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit, urlunsplit


# Match destinations separately from labels and leave inline code examples alone.
INLINE = re.compile(
    r"(?P<ticks>\x60+)(?!\x60).*?(?<!\x60)(?P=ticks)(?!\x60)"
    r"|(?P<prefix>\]\([ \t]*|^ {0,3}\[[^\]\n]+\]:[ \t]*)"
    r"(?:<(?P<angle>[^>\n]+)>|(?P<bare>(?:\\.|[^\s()\\]|\((?:\\.|[^()\\]|\([^()]*\))*\))+))"
    r"|(?P<tag><[a-zA-Z][^>]*>|\{%\s*(?:content-ref|file|embed)\b.*?%\})"
)
ATTR = re.compile(r"""(?P<key>\s(?:src|href|url|path)\s*=\s*)(?P<quote>["'])(?P<url>.*?)(?P=quote)""", re.I)
FENCE = re.compile(r"^\s*(\x60{3,}|~{3,})")
GITHUB = "https://github.com/steveseguin/vdo.ninja/blob/"
RAW = "https://raw.githubusercontent.com/steveseguin/vdo.ninja/"


def github_fragment(fragment, markdown):
    # GitBook and GitHub give headings like "H265 / HEVC" different anchors.
    key = re.sub(r"[^\w]", "", unquote(fragment).lower())
    matches = set()
    for title in re.findall(r"^#{1,6}\s+(.+)$", markdown, re.M):
        title = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", title)
        slug = re.sub(r"[^\w -]", "", title.strip().lower()).replace(" ", "-")
        if slug == fragment:
            return fragment
        if re.sub(r"[^\w]", "", slug) == key:
            matches.add(slug)
    return matches.pop() if len(matches) == 1 else fragment


def resolve_url(url, page, files, revision, pages):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not url or url.startswith("//"):
        return url
    path = unquote(re.sub(r"\\([^\w\s]|_)", r"\1", parts.path))
    target = posixpath.normpath(posixpath.join(posixpath.dirname(page), path)).lstrip("/") if path else page
    if target == ".":
        target = ""
    for candidate in (target, posixpath.join(target, "README.md"), target + ".md"):
        if candidate in files:
            base = GITHUB if candidate.endswith(".md") else RAW
            fragment = parts.fragment
            if fragment and candidate in pages:
                fragment = github_fragment(fragment, pages[candidate])
            return base + revision + "/" + urlunsplit(("", "", quote(candidate), parts.query, fragment))
    raise ValueError(f"{page}: missing link target {url}")


def rebase_page(markdown, resolve):
    def replace(match):
        if match["ticks"]:
            return match[0]
        if match["tag"]:
            return ATTR.sub(lambda a: a["key"] + a["quote"] + resolve(a["url"]) + a["quote"], match[0])
        if match["angle"] is not None:
            return match["prefix"] + "<" + resolve(match["angle"]) + ">"
        return match["prefix"] + resolve(match["bare"])

    lines = []
    fence = ""
    for line in markdown.splitlines(keepends=True):
        marker = FENCE.match(line)
        if marker and not fence:
            fence = marker[1]
        elif fence:
            if marker and marker[1].startswith(fence) and not line[marker.end():].strip():
                fence = ""
        else:
            line = INLINE.sub(replace, line)
        lines.append(line)
    return "".join(lines)


def export(book, output):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(book), *args])

    revision = git("rev-parse", "HEAD").decode().strip()
    files = set(git("ls-tree", "-rz", "--name-only", revision).decode().rstrip("\0").split("\0"))
    archive = git("archive", "--format=tar", revision, "--", "*.md")
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        pages = {entry.name: tar.extractfile(entry).read().decode("utf-8-sig") for entry in tar if entry.isfile()}

    # The release guide documents repeated &turn parameters for this version.
    turn_page = "general-settings/turn.md"
    if not re.search(r"[?&]turn=[^\s`]+&turn=", pages[turn_page]):
        guide = (Path(__file__).resolve().parents[1] / "turnserver.md").read_text(encoding="utf-8")
        section = re.search(r"^### Multiple TURN servers\n.+?(?=^#{1,3} |\Z)", guide, re.M | re.S)
        if not section:
            raise ValueError("Missing 'Multiple TURN servers' section in turnserver.md")
        pages[turn_page] = pages[turn_page].rstrip() + "\n\n" + section[0].rstrip()

    order = ["README.md", "SUMMARY.md"] + sorted(pages.keys() - {"README.md", "SUMMARY.md"})
    sections = []
    for page in order:
        sections.append(rebase_page(pages[page], lambda url: resolve_url(url, page, files, revision, pages)).rstrip("\r\n"))
    with tempfile.TemporaryDirectory(dir=output.parent) as directory:
        draft = Path(directory) / output.name
        draft.write_bytes(("\n\n".join(sections) + "\n").encode("utf-8"))
        draft.replace(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("book", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.book, args.output)
