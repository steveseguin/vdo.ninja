"""Build rawdoc.md from a GitBook checkout with links that also work outside GitBook.

Usage: python .github/export-rawdoc.py path/to/vdo.ninja-gitbook path/to/rawdoc.md
"""

import argparse
import html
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
PUNCTUATION = str.maketrans({"\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2014": "-"})


def github_slug(title):
    title = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", title)
    return re.sub(r"[^\w -]", "", title.strip().lower()).replace(" ", "-")


def github_fragment(fragment, markdown):
    # GitBook and GitHub give headings like "H265 / HEVC" different anchors.
    key = re.sub(r"[^\w]", "", unquote(fragment).lower())
    matches = set()
    for title in re.findall(r"^#{1,6}\s+(.+)$", markdown, re.M):
        slug = github_slug(title)
        if slug == fragment:
            return fragment
        if re.sub(r"[^\w]", "", slug) == key:
            matches.add(slug)
    return matches.pop() if len(matches) == 1 else fragment


def resolve_url(url, page, files, revision, pages, anchors=None):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not url or url.startswith("//"):
        return url
    path = unquote(re.sub(r"\\([^\w\s]|_)", r"\1", parts.path))
    target = posixpath.normpath(posixpath.join(posixpath.dirname(page), path)).lstrip("/") if path else page
    if target == ".":
        target = ""
    for candidate in (target, posixpath.join(target, "README.md"), target + ".md"):
        if candidate in files:
            if anchors and candidate in anchors and not parts.query and not parts.fragment:
                return anchors[candidate]
            base = GITHUB if candidate.endswith(".md") else RAW
            fragment = parts.fragment
            if fragment and candidate in pages:
                fragment = github_fragment(fragment, pages[candidate])
            return base + revision + "/" + urlunsplit(("", "", quote(candidate), parts.query, fragment))
    raise ValueError(f"{page}: missing link target {url}")


def rebase_page(markdown, resolve, format_line=None):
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
            if format_line:
                line = format_line(line)
        lines.append(line)
    return "".join(lines)


def inline_markdown(text):
    # GitBook emits HTML inside table cells and figure captions.
    text = re.sub(r'<a href="([^"]+)"[^>]*>(.*?)</a>', r"[\2](\1)", text)
    text = re.sub(r"</?code>", "`", text)
    text = re.sub(r"</?strong>", "**", text)
    text = re.sub(r"</?em>", "*", text)
    text = re.sub(r"</?p>|<br>", " ", text)
    return html.unescape(text.strip())


def manual_line(line, labels):
    line = line.rstrip()
    if not line:
        return "\n"
    if line.startswith("<table>") and line.endswith("</table>"):
        rows = []
        for row in re.findall(r"<tr>(.*?)</tr>", line):
            cells = re.findall(r"<t[hd]\b[^>]*>(.*?)</t[hd]>", row)
            rows.append("| " + " | ".join(inline_markdown(cell).replace("|", r"\|") for cell in cells) + " |")
            if len(rows) == 1:
                rows.append("|" + " --- |" * len(cells))
        if rows:
            return "\n".join(rows) + "\n"
    if line.startswith("|") and line.endswith("|"):
        line = re.sub(r" {2,}\|", " |", line)
        line = re.sub(r"(?<=\|) *(:?)-{3,}(:?) *(?=\|)", r" \1---\2 ", line)
    if line.startswith("{%"):
        hint = re.fullmatch(r'{% hint style="(\w+)" %}', line)
        if hint:
            return "**" + hint[1].capitalize() + "**\n\n"
        media = re.fullmatch(r'{% (embed|file) (?:url|src)="([^"]+)" %}', line)
        if media:
            return f"[{media[1].capitalize()}]({media[2]})\n"
        if line.startswith(("{% content-ref ", "{% endcontent-ref ", "{% endhint ", "{% endembed ", "{% endfile ")):
            return ""
    if line.startswith("##"):
        line = "#" + line
    line = re.sub(r'^<div align="[^"]+"[^>]*>|</div>$', "", line)
    line = re.sub(r'<img src="([^"]+)" alt="([^"]*)"[^>]*>', r"![\2](\1)", line)
    figure = re.fullmatch(r'\s*<figure>(.*?)<figcaption>(.*?)</figcaption></figure>', line)
    if figure:
        caption = inline_markdown(figure[2])
        return figure[1] + (f"\n\n{caption}" if caption else "") + "\n"
    # Use the actual page name for GitBook's filename-only cross-references.
    line = re.sub(
        r'\[([\w.-]+)\]\((#[\w-]+)( "mention")?\)',
        lambda m: f"[{labels[m[2]]}]({m[2]})" if m[2] in labels and (m[3] or m[1].endswith(".md")) else m[0],
        line,
    )
    return line.replace(r"\&", "&").rstrip() + "\n"


def manual_pages(pages):
    # Follow the book's navigation, skipping duplicate listings and old redirect pages.
    listed = re.findall(r"^ *\* \[.+?\]\(([^)]+\.md)\)", pages["SUMMARY.md"], re.M)
    order = list(dict.fromkeys(page for page in listed if not urlsplit(page).scheme))
    # The command reference is linked separately from the GitBook navigation.
    extra = ("getting-started/4k.md", "getting-started/high-def-camera.md")
    order += sorted(page for page in pages.keys() - set(order) if page.startswith("guides/api-commands/") or page in extra)
    order.sort(key=lambda page: (page.startswith(("releases/", "updates/")), page.startswith("steves-helper-apps/")))
    articles = {}
    for page in order:
        text = pages[page].replace("\r\n", "\n").replace("&#x20;", " ").translate(PUNCTUATION)
        text = re.sub(r"[ \t]+$", "", text, flags=re.M)
        description = ""
        if text.startswith("---\n"):
            metadata, text = text[4:].split("\n---\n", 1)
            match = re.search(r"^description: (.+(?:\n +.+)*)", metadata, re.M)
            if match:
                description = " ".join(match[1].split()).lstrip(">- ").replace(r"\&", "&")
            if description[:1] in ("'", '"') and description.endswith(description[0]):
                description = description[1:-1]
            if description.endswith(("including behavior examples and related options.", "with likely causes and practical fixes.")):
                description = ""
        heading, body = text.lstrip().split("\n", 1)
        title = heading.lstrip("# ").replace(r"\&", "&")
        if title.startswith("&"):
            # Keep parameter names visible when a reader retrieves just one subsection.
            name = title.split()[0]
            body = re.sub(r"^## (Aliases|Options|Details)$", lambda m: f"## {name} {m[1].lower()}", body, flags=re.M)
            body = re.sub(r"^## Related$", f"## Related to {name}", body, flags=re.M)
        if page.startswith("guides/api-commands/"):
            title = "Iframe API commands" if page.endswith("/README.md") else title + " (iframe API)"
        if title == "Documentation":
            title = page.split("/")[-2].replace("-", " ").title() + " documentation"
        if page.startswith("releases/") and re.fullmatch(r"v\d+ [^\w]+", title):
            title = title.split()[0]
        articles[page] = (title, description, body.strip())
    return articles


def manual_anchors(articles):
    # GitHub numbers duplicate headings across the entire document, including
    # subsections. For example, "Director" and "&director" share a slug.
    anchors = {}
    counts = {}
    for page, (title, _, body) in articles.items():
        for heading in [title] + re.findall(r"^#{2,6} +(.+)$", body, re.M):
            slug = github_slug(heading)
            index = counts.get(slug, 0)
            counts[slug] = index + 1
            if page not in anchors:
                anchors[page] = "#" + slug + (f"-{index}" if index else "")
    return anchors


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

    articles = manual_pages(pages)
    # Use short in-document links for pages. Keep deep links and assets
    # pinned to the original source so their paths and fragments still work.
    anchors = manual_anchors(articles)
    labels = {anchor: articles[page][0] for page, anchor in anchors.items()}

    intro = f"""# VDO.Ninja manual

Open [VDO.Ninja](https://vdo.ninja/) on the sending device, choose **Add your Camera to OBS** and click **Start**. Copy the viewer link into an OBS **Browser Source**. Keep the sending page open.

For reusable links, pair `?push=STREAM_ID` on the publisher with `?view=STREAM_ID` in OBS. For a group, give guests `?room=ROOM_NAME` and keep `?director=ROOM_NAME` private. Use `?room=ROOM_NAME&scene` for everyone or `?room=ROOM_NAME&scene=1` for guests the director adds to Scene 1. Replace the placeholders and keep any password consistent.

## Find a topic

- [First camera](getting-started/vdo.ninja-basics.md) | [Rooms](getting-started/rooms/README.md) | [Permanent links](guides/how-to-get-permanent-links.md)
- [URL parameters](advanced-settings.md) | [Common options](advanced-settings/cheat-sheet-of-basic-parameters/README.md) | [Scenes](advanced-settings/view-parameters/scene.md)
- [Direct video bitrate](guides/video-bitrate-for-push-view-links.md) | [Room bitrate](guides/video-bitrate-in-rooms.md) | [Audio](advanced-settings/audio-parameters/README.md)
- [Guides](guides/README.md) | [Recording](guides/options-to-record-streams.md) | [Transcripts](source-settings/transcribe.md)
- [Troubleshooting](common-errors-and-known-issues/README.md) | [Stats](guides/stats-menu/README.md) | [Mobile apps](steves-helper-apps/native-mobile-app.md)
- [Iframe API commands](guides/api-commands/README.md) | [Remote control API](general-settings/api.md) | [Helper apps](steves-helper-apps/README.md)

Each topic starts at a level-two heading and links to its source. Search for `## &push` or another parameter by name. Check the role, aliases and accepted values in that entry. Use [releases](releases/README.md) and [updates](updates/README.md) for version history.

[Topic index](https://vdo.ninja/llms.txt) | [Live parameter index](https://docs.vdo.ninja/advanced-settings/llms.txt) | [GitBook revision {revision[:8]}](https://github.com/steveseguin/vdo.ninja/tree/{revision})"""
    sections = [rebase_page(intro, lambda url: resolve_url(url, "README.md", files, revision, pages, anchors))]
    for page, (title, description, body) in articles.items():
        text = rebase_page(
            body,
            lambda url: resolve_url(url, page, files, revision, pages, anchors),
            lambda line: manual_line(line, labels),
        )
        source = f"[Source]({RAW}{revision}/{quote(page)})"
        sections.append("\n\n".join(part for part in (f"## {title}", source, description, text.rstrip()) if part))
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
