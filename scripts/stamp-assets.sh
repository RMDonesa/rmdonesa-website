#!/usr/bin/env bash
# Stamp shared assets with a content hash (?v=xxxxxxxx) on every page that loads them,
# so browsers fetch the new file right after a deploy instead of a cached copy (4 h).
# Usage: scripts/stamp-assets.sh          rewrite the tags
#        scripts/stamp-assets.sh --check  exit 1 if any tag is out of date (no changes)
set -euo pipefail
cd "$(dirname "$0")/.."

# Files under html/ to stamp. Add a path here when another shared asset needs it.
ASSETS=(
  assets/portfolio/studio.css
  assets/portfolio/nav-menu.js
  assets/portfolio/chat-kb.js
  assets/portfolio/chat-match.js
  assets/portfolio/chat-ai.js
  assets/portfolio/chat-widget.js
  assets/portfolio/chat-widget.css
  assets/portfolio/demo-motion.js
  assets/portfolio/demo-motion.css
  assets/portfolio/solar-demo-model.js
  assets/portfolio/solar-demo-charts.js
  assets/portfolio/solar-demo-alerts.js
  assets/portfolio/solar-demo-flow.js
  assets/portfolio/solar-demo.js
  assets/portfolio/solar-demo.css
  assets/portfolio/hotspot-demo-model.js
  assets/portfolio/hotspot-demo-bloat.js
  assets/portfolio/hotspot-demo.js
  assets/portfolio/hotspot-demo.css
  assets/portfolio/demos.js
  assets/portfolio/demos.css
  automation/js/failover-sim.js
  automation/js/thermal.js
  automation/js/siren.js
  assets/portfolio/solar-replay.js
  quote/quote.js
)

check=0
[[ "${1:-}" == "--check" ]] && check=1
stale=0

for asset in "${ASSETS[@]}"; do
  hash=$(shasum -a 256 "html/$asset" | cut -c1-8)
  name=$(basename "$asset")
  # Pages that reference the asset (with or without an existing ?v= tag).
  pages=$(grep -rlF "$asset" html --include='*.html' --include='*.php' || true)
  for page in $pages; do
    if grep -F "$asset" "$page" | grep -vqF "$asset?v=$hash\""; then
      stale=1
      if (( check )); then
        echo "stale: $page ($name)"
      else
        NAME="$name" HASH="$hash" perl -pi -e \
          's/\Q$ENV{NAME}\E(\?v=[0-9a-f]*)?"/$ENV{NAME}?v=$ENV{HASH}"/g' "$page"
        echo "stamped: $page ($name ?v=$hash)"
      fi
    fi
  done
done

if (( check && stale )); then
  echo "Run scripts/stamp-assets.sh and commit the result." >&2
  exit 1
fi
(( check )) && echo "All asset tags are current."
exit 0
