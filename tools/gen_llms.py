#!/usr/bin/env python3
"""Generate llms-full.txt: the main text of every indexable page, for AI systems."""
import glob, html, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
BASE = "https://rewinddynamics.com/"
out = ["# Rewind Dynamics — full site text",
       "# Autonomous unmanned aerial systems, precision guidance and tactical platforms for governments and armed forces.",
       "# Source: " + BASE, ""]
files = ["index.html"] + [f for f in sorted(glob.glob("*.html")) if f != "index.html"]
n = 0
for f in files:
    s = open(f, encoding="utf-8").read()
    if 'content="noindex' in s or f in ("search.html", "site-map.html"): continue
    title = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1))
    m = re.search(r"<main.*?</main>", s, re.S).group(0)
    m = re.sub(r"<(script|style|svg|form)\b.*?</\1>", " ", m, flags=re.S)
    m = re.sub(r"</?(p|h[1-6]|li|div|section|article|br|tr|blockquote|a class=\"card)[^>]*>", "\n", m)
    m = re.sub(r"</t[hd]>", " | ", m)
    m = html.unescape(re.sub(r"<[^>]+>", "", m))
    lines = [re.sub(r"\s+", " ", l).strip() for l in re.sub(r"[ \t]*\n[ \t]*(?=[a-z(])", " ", m).split("\n")]
    out += ["=" * 70, "URL: " + BASE + ("" if f == "index.html" else f[:-5]), "=" * 70, title, "",
            "\n".join(l for l in lines if l), ""]
    n += 1
open("llms-full.txt", "w", encoding="utf-8").write("\n".join(out))
print("llms-full.txt:", n, "pages")
