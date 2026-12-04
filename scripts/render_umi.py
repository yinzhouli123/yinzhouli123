"""Render the UMI note inside its existing offline HTML layout (Mistune 3)."""
from html import escape
from pathlib import Path
import re

import mistune

ARTICLE = Path(__file__).resolve().parents[1] / "docs/articles/umi.md"


def render():
    source = ARTICLE.read_text()
    intro, *sections = re.split(r"^## ", source, flags=re.M)
    title, summary = intro.strip().split("\n\n", 1)
    title = escape(title.removeprefix("# "))
    page = ARTICLE.with_suffix(".html")
    layout = page.read_text()
    nav, body = [], []
    for number, section in enumerate(sections, 1):
        heading, text = section.split("\n", 1)
        anchor = "references" if heading == "参考资料" else f"section-{number}"
        nav.append(f'<a href="#{anchor}">{escape(heading)}</a>')
        rendered = mistune.html(text.strip())
        def figure(match):
            path, caption = match.groups()
            svg = (ARTICLE.parent / path).read_text().strip()
            return f'<figure data-image="{path}" style="max-width:44rem;margin:1.4rem auto">{svg}<figcaption>{caption}</figcaption></figure>'
        rendered = re.sub(r'<p><img src="(figures/[\w-]+\.svg)" alt="([^"]*)"\s*/></p>', figure, rendered)
        body.append(f'<h2 id="{anchor}">{escape(heading)}</h2>\n{rendered}')
    for pattern, replacement in [
        (r"(<head>.*?)<title>.*?</title>", None),
        (r"<h1>.*?</h1>", f"<h1>{title}</h1>"),
        (r'<span class="here">.*?</span>', f'<span class="here">{title}</span>'),
        (r'<p class="hero-desc">.*?</p>', f'<p class="hero-desc">{escape(summary)}</p>'),
        (r'<meta name="description" content="[^"]*"\s*/?>', f'<meta name="description" content="{escape(summary)}"/>'),
        (r"<aside>.*?</article>", "<aside>" + "".join(nav) + "</aside>\n<article>" + "".join(body) + "</article>"),
    ]:
        layout, count = re.subn(pattern, lambda match: replacement if replacement is not None else match[1] + f"<title>{title}</title>", layout, flags=re.S)
        if count != 1:
            raise ValueError(f"Unexpected HTML layout for {pattern}")
    page.write_text(layout)


if __name__ == "__main__":
    render()
