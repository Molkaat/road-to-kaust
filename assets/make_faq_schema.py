#!/usr/bin/env python3
"""Generate FAQPage structured data from FAQ.md so search engines can show
the questions directly. Re-run after editing FAQ.md:
    python3 assets/make_faq_schema.py
"""
import json, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
md = (root / "FAQ.md").read_text()
qas, q, buf = [], None, []
for line in md.split("\n"):
    m = re.fullmatch(r"\*\*(.+\?)\*\*", line.strip())
    if m:
        if q and buf: qas.append((q, " ".join(buf).strip()))
        q, buf = m.group(1), []
    elif line.strip() in ("", "---"):
        if q and buf: qas.append((q, " ".join(buf).strip())); q, buf = None, []
    elif q is not None:
        t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)        # drop link syntax
        t = re.sub(r"\*\*|`|^Source:.*$", "", t).strip()
        if t: buf.append(t)
if q and buf: qas.append((q, " ".join(buf).strip()))
data = {"@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": a,
                        "acceptedAnswer": {"@type": "Answer", "text": b}} for a, b in qas]}
out = root / "_includes" / "faq-schema.html"
out.write_text('<script type="application/ld+json">\n%s\n</script>\n' % json.dumps(data, indent=1, ensure_ascii=False))
print("wrote %s with %d questions" % (out.relative_to(root), len(qas)))
