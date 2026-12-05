#!/usr/bin/env python3
"""Build the on-site search index (assets/search-index.json) from a built copy
of the site, so the index always uses the real page URLs.

Re-run after changing any page:
    bundle exec jekyll build
    python3 assets/make_search_index.py _site

The index is plain text split by section heading. Nothing is sent anywhere:
the visitor's browser downloads the file once and searches it locally.
"""
import json, re, sys, pathlib
from html.parser import HTMLParser

SKIP = {"404.html", "experiences/TEMPLATE.html"}
root = pathlib.Path(__file__).resolve().parent.parent
site = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / "_site")
# Jekyll puts the site at the root of _site; some local builds nest it under the baseurl.
if (site / "road-to-kaust").is_dir():
    site = site / "road-to-kaust"

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = "en"; self.in_main = 0; self.skip = 0
        self.title = ""; self.in_h1 = False
        self.sections = []; self.head = ""; self.buf = []; self.in_h = False; self.hbuf = []
        self.p_first = False; self.in_q = False
    def flush(self):
        text = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        text = re.sub(r"\s+([,.;:!?)])", r"\1", text)
        if len(text) >= 20:
            self.sections.append((self.head or self.title, text))
        self.buf = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html": self.lang = a.get("lang", "en")
        if tag == "main" and a.get("id") == "content": self.in_main = 1; return
        if not self.in_main: return
        if tag in ("script", "style", "svg", "nav"): self.skip += 1
        if tag == "h1": self.in_h1 = True
        if tag in ("h2", "h3"):
            self.flush(); self.in_h = True; self.hbuf = []
        if tag == "p": self.p_first = True
        elif tag == "strong" and self.p_first and not self.in_h:
            self.in_q = True; self.hbuf = []          # FAQ questions are bold first words of a paragraph
        elif tag not in ("strong", "em", "a", "code", "span"): self.buf.append(" ")
        if tag != "p": self.p_first = False if tag != "strong" else self.p_first
    def handle_endtag(self, tag):
        if not self.in_main: return
        if tag == "main": self.in_main = 0; self.flush(); return
        if tag in ("script", "style", "svg", "nav") and self.skip: self.skip -= 1
        if tag == "h1": self.in_h1 = False
        if tag == "strong" and self.in_q:
            self.in_q = False
            q = re.sub(r"\s+", " ", "".join(self.hbuf)).strip()
            if q.endswith(("?", "\u061f")):
                self.flush(); self.head = q
            else:
                self.buf.append(q)
        if tag in ("p", "li", "tr", "td", "th", "div", "br", "ul", "ol", "table", "blockquote"): self.buf.append(" ")
        if tag in ("h2", "h3") and self.in_h:
            self.in_h = False
            self.head = re.sub(r"\s+", " ", "".join(self.hbuf)).strip()
    def handle_data(self, d):
        if not self.in_main or self.skip: return
        if self.in_h1: self.title += d
        if self.in_q: self.hbuf.append(d)
        elif self.in_h: self.hbuf.append(d)
        else: self.buf.append(d)
        if d.strip(): self.p_first = False

entries = []
for f in sorted(site.rglob("*.html")):
    rel = f.relative_to(site).as_posix()
    if rel in SKIP or rel.startswith("google"): continue
    p = Page(); p.feed(f.read_text(encoding="utf-8")); p.title = re.sub(r"\s+", " ", p.title).strip()
    url = "/" + rel
    url = re.sub(r"index\.html$", "", url)
    for head, text in p.sections:
        entries.append({"l": p.lang, "t": p.title, "h": head if head != p.title else "", "u": url, "x": text})

out = root / "assets" / "search-index.json"
out.write_text(json.dumps(entries, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(entries)} sections from {len({e['u'] for e in entries})} pages -> {out.relative_to(root)} ({out.stat().st_size//1024} KB)")
