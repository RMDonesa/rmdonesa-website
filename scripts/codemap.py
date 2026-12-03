#!/usr/bin/env python3
"""Generate docs/CODEMAP.generated.md: an exact line index of the codebase.

Run from the repo root:  python3 scripts/codemap.py
Re-run after any change that adds, moves or renames routes, functions, tabs or sections.
AI agents: grep this file for a keyword, then read only the line range it points to.
"""
import os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "CODEMAP.generated.md")
SKIP_DIRS = {".git", ".agents", ".claude", "node_modules", "__pycache__", ".venv", "venv",
             "docs", "backup", "templates/backup", "templates/original", ".duckversions",
             "host_wiringpi.egg", "config", "tuya", "mikrotik", "solar", "data", "logs", "timelapse", "audio"}
MIN_JS = re.compile(r"\.min\.(js|css)$|routeros_api\.class\.php$")

def rel(p): return os.path.relpath(p, ROOT)

def files(exts):
    for d, dirs, fs in os.walk(ROOT):
        r = rel(d)
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS and os.path.join(r, x).lstrip("./") not in SKIP_DIRS)
        for f in sorted(fs):
            if f.endswith(exts) and not MIN_JS.search(f):
                yield os.path.join(d, f)

def read(p):
    with open(p, encoding="utf-8", errors="replace") as fh:
        return fh.read().split("\n")

def py_index(p, out):
    L = read(p); n = len(L)
    out.append(f"\n## {rel(p)} ({n} lines)\n")
    # numbered section banners:  # ====\n# 7. TITLE\n# ====
    secs = []
    for i, line in enumerate(L):
        if re.match(r"^# ?={5,}", line) and i + 1 < n:
            t = L[i + 1].strip()
            if t.startswith("#") and not re.match(r"^# ?={5,}", t) and len(t) > 3:
                secs.append((i + 2, t.lstrip("# ").strip()))
    if secs:
        out.append("**Sections**\n\n| Lines | Section |\n| --- | --- |")
        for k, (ln, t) in enumerate(secs):
            end = secs[k + 1][0] - 2 if k + 1 < len(secs) else n
            out.append(f"| {ln}-{end} | {t} |")
        out.append("")
    routes = []
    for i, line in enumerate(L):
        m = re.match(r"^@app\.route\(\s*['\"]([^'\"]+)['\"](.*)\)", line)
        if m:
            meth = re.findall(r"['\"](GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)['\"]", m.group(2)) or ["GET"]
            fn = ""
            for j in range(i + 1, min(i + 6, n)):
                d = re.match(r"^\s*(?:async\s+)?def\s+(\w+)", L[j])
                if d: fn = d.group(1); break
            routes.append((i + 1, m.group(1), ",".join(meth), fn))
    if routes:
        out.append("**Routes**\n\n| Line | Path | Methods | Function |\n| --- | --- | --- | --- |")
        out += [f"| {a} | `{b}` | {c} | `{d}` |" for a, b, c, d in routes]
        out.append("")
    defs = [(i + 1, m.group(1)) for i, line in enumerate(L)
            for m in [re.match(r"^(?:async\s+)?def\s+(\w+)", line)] if m]
    routed = {r[3] for r in routes}
    other = [(a, b) for a, b in defs if b not in routed]
    if other:
        out.append("**Other top-level functions**\n")
        out += [f"- {a} `{b}()`" for a, b in other]
        out.append("")
    th = [(i + 1, m.group(1)) for i, line in enumerate(L)
          for m in [re.search(r"Thread\(target=(\w+)", line)] if m]
    if th:
        out.append("**Background threads started**\n")
        out += [f"- {a} thread `{b}`" for a, b in th]
        out.append("")
    dup = [k for k, v in Counter(b for _, b in defs).items() if v > 1]
    if dup:
        out.append(f"**Warning, defined more than once (the last one wins):** {', '.join('`'+d+'`' for d in dup)}\n")

def html_index(p, out):
    L = read(p); n = len(L)
    if n < 40: return
    out.append(f"\n## {rel(p)} ({n} lines)\n")
    tabs = [(i + 1, m.group(1)) for i, line in enumerate(L)
            for m in [re.search(r'id="([\w-]+-tab)"', line)] if m]
    if tabs:
        out.append("**Tabs** (start line of each `<div id=\"...-tab\">`; it ends just before the next one)\n\n| Line | Tab id |\n| --- | --- |")
        out += [f"| {a} | `{b}` |" for a, b in tabs]
        out.append("")
    marks = [(i + 1, m.group(1).strip()) for i, line in enumerate(L)
             for m in [re.search(r"<!--\s*(.+?)\s*-->", line)] if m and len(m.group(1).strip()) > 3]
    if marks:
        out.append("**Landmark comments**\n")
        out += [f"- {a} <!-- {b[:70]} -->" for a, b in marks]
        out.append("")
    modals = [(i + 1, m.group(1)) for i, line in enumerate(L)
              for m in [re.search(r'id="([\w-]*(?:modal|Modal)[\w-]*)"', line)] if m]
    if modals:
        out.append("**Modals**\n")
        out += [f"- {a} modal `{b}`" for a, b in modals]
        out.append("")

def js_index(p, out):
    L = read(p); n = len(L)
    out.append(f"\n## {rel(p)} ({n} lines)\n")
    fns = [(i + 1, m.group(1)) for i, line in enumerate(L)
           for m in [re.match(r"^\s*(?:async\s+)?function\s+(\w+)\s*\(", line)
                     or re.match(r"^\s*(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>)", line)] if m]
    secs = []
    for i, line in enumerate(L):
        if re.match(r"^\s*// ?={5,}", line) and i + 1 < n:
            t = L[i + 1].strip()
            if t.startswith("//") and not re.match(r"^// ?={5,}", t) and len(t) > 4:
                secs.append((i + 2, t.lstrip("/ ").strip()))
    if secs:
        out.append("**Sections**\n")
        out += [f"- {a} section: {b[:70]}" for a, b in secs]
        out.append("")
    if fns:
        out.append("**Functions**\n")
        out += [f"- {a} `{b}()`" for a, b in fns]
        out.append("")
    dup = [k for k, v in Counter(b for _, b in fns).items() if v > 1]
    if dup:
        out.append(f"**Warning, defined more than once (the last one wins):** {', '.join('`'+d+'`' for d in dup)}\n")

def php_index(p, out):
    L = read(p); n = len(L)
    fns = [(i + 1, m.group(1)) for i, line in enumerate(L)
           for m in [re.match(r"^\s*(?:public |private |protected |static )*function\s+(\w+)\s*\(", line)] if m]
    acts = [(i + 1, m.group(1)) for i, line in enumerate(L)
            for m in [re.search(r"case\s+['\"]([\w-]+)['\"]\s*:", line)] if m]
    if not fns and not acts: return
    out.append(f"\n## {rel(p)} ({n} lines)\n")
    if fns:
        out.append("**Functions**\n")
        out += [f"- {a} `{b}()`" for a, b in fns]
        out.append("")
    if acts:
        out.append("**Actions / switch cases**\n")
        out += [f"- {a} case `{b}`" for a, b in acts]
        out.append("")

def inventory(out):
    rows = []
    for p in files((".py", ".php", ".html", ".js", ".css", ".sh")):
        if rel(p).startswith("scripts/"): continue
        L = read(p)
        title = ""
        for line in L[:60]:
            m = re.search(r"<title>(.*?)</title>", line, re.I)
            if m: title = m.group(1).strip(); break
        rows.append((rel(p), len(L), title))
    out.append("\n## File inventory\n")
    out.append("| File | Lines | Page title |\n| --- | --- | --- |")
    out += [f"| `{a}` | {b} | {c[:60]} |" for a, b, c in rows]
    out.append("")

def main():
    out = ["# Code index (generated, do not edit by hand)",
           "",
           "Made by `python3 scripts/codemap.py`. Line numbers are exact as of the last run.",
           "Use it with grep: `grep -n solar docs/CODEMAP.generated.md`, then read only that line range in the source.",
           "Feature-level map: `docs/CODEMAP.md`."]
    for p in files((".py",)):
        if rel(p).startswith("scripts/"): continue
        py_index(p, out)
    inventory(out)
    for p in files((".php",)): php_index(p, out)
    for p in files((".html",)): html_index(p, out)
    for p in files((".js",)):
        if rel(p).endswith("sw.js"): continue
        js_index(p, out)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh: fh.write("\n".join(out) + "\n")
    print(f"wrote {rel(OUT)} ({len(out)} lines)")

if __name__ == "__main__":
    sys.exit(main())
