"""Generate GitHub reading editions. Requires beautifulsoup4."""
from pathlib import Path
import re
from urllib.parse import urlsplit

from bs4 import BeautifulSoup, NavigableString

BOOKS = Path(__file__).resolve().parents[1] / "docs" / "handbooks"


def load(path):
    return BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")


def rewrite_target(href):
    url = urlsplit(href)
    if url.scheme or url.netloc or not url.path.endswith(".html"):
        return href
    path = "README.md" if url.path == "index.html" else url.path[:-5] + ".md"
    return url._replace(path=path).geturl()


def render(block):
    if isinstance(block, NavigableString):
        return str(block).strip()
    if block.name in {"section", "div", "article", "nav"}:
        return "\n\n".join(filter(None, map(render, block.children)))
    if block.name in {"h2", "h3"}:
        anchor = f'<a name="{block["id"]}"></a>\n\n' if block.has_attr("id") else ""
        return anchor + "#" * int(block.name[1]) + " " + block.get_text(" ", strip=True)
    if block.name == "figure" and block.has_attr("data-image"):
        return f'![{block.svg["aria-label"]}]({block["data-image"]})'
    if block.name == "pre":
        code = block.get_text().rstrip("\n")
        runs = re.findall(r"`+", code)
        fence = "`" * max(3, 1 + max(map(len, runs), default=0))
        classes = block.code.get("class", []) if block.code else []
        lang = next((c[9:] for c in classes if c.startswith("language-")), "")
        return f"{fence}{lang}\n{code}\n{fence}"
    if block.name == "details":
        return "<details>\n\n" + "\n\n".join(filter(None, map(render, block.children))) + "\n\n</details>"
    # Tables, inline markup and lists are supported by GitHub's Markdown
    # renderer. Keep their structure, including multiline cells and nested lists.
    return re.sub(r"\n[ \t]*\n+", "\n", str(block)).strip()


def main():
    shelf = load(BOOKS / "index.html")
    index = ["# 工程速查手册", "点击书名可在 GitHub 阅读。下载仓库后，打开同目录的 `index.html` 可使用原版书架、检索和打印排版。"]
    for section in shelf.select("section"):
        index.append("## " + section.h2.get_text(strip=True))
        index.append("\n".join(f'- [{a.strong.get_text(strip=True)}]({rewrite_target(a["href"])})' for a in section.select("a.card")))
    (BOOKS / "README.md").write_text("\n\n".join(index) + "\n")
    for path in sorted(BOOKS.glob("*.html")):
        if path.name == "index.html":
            continue
        book = load(path)
        if book.article is None:  # Legacy chapter bookmarks have no reading edition.
            continue
        for link in book.article.select("a[href]"):
            link["href"] = rewrite_target(link["href"])
        for nav in book.article.select("nav"):
            nav.decompose()  # Replaced with the complete chapter list below.
        toc = "\n".join(f'- [{a.get_text(strip=True)}]({a["href"]})' for a in book.aside.select("a[href]"))
        page = [
            "# " + book.h1.get_text(strip=True),
            "[手册目录](README.md) · [离线 HTML 文件](" + path.name + ")",
            book.select_one(".hero-desc").get_text(strip=True),
            "<details>\n<summary>章节导航</summary>\n\n" + toc + "\n\n</details>",
            render(book.article),
        ]
        path.with_suffix(".md").write_text("\n\n".join(page) + "\n")


if __name__ == "__main__":
    main()
