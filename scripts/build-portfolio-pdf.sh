#!/usr/bin/env bash
# Renders html/portfolio/index.html to html/portfolio/rmdonesa-portfolio.pdf.
# Needs a Chromium: set CHROME=/path/to/chrome, otherwise Playwright's cached build or Google Chrome is used.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-8765}"
CHROME="${CHROME:-$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/* 2>/dev/null | head -1)}"
[ -x "${CHROME:-}" ] || CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
[ -x "$CHROME" ] || { echo "No Chromium found; set CHROME=" >&2; exit 1; }

python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT/html" >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV' EXIT
sleep 1
"$CHROME" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf="$ROOT/html/portfolio/rmdonesa-portfolio.pdf" "http://127.0.0.1:$PORT/portfolio/" 2>/dev/null
ls -lh "$ROOT/html/portfolio/rmdonesa-portfolio.pdf"
