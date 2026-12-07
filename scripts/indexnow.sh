#!/usr/bin/env bash
# Ping IndexNow (Bing, Yandex, Seznam, Naver) after a deploy so changed pages are recrawled fast.
# Usage: scripts/indexnow.sh                 -> submits every <loc> in html/sitemap.xml
#        scripts/indexnow.sh /automation/    -> submits only the given paths
# The key is public by design: IndexNow verifies it at https://rmdonesa.com/<key>.txt
set -euo pipefail
cd "$(dirname "$0")/.."
HOST=rmdonesa.com
KEY_FILE=$(ls html/ | grep -E '^[0-9a-f]{32}\.txt$' | head -1)
KEY=${KEY_FILE%.txt}
[ -n "$KEY" ] || { echo "No IndexNow key file in html/"; exit 1; }
if [ $# -gt 0 ]; then
  URLS=$(for p in "$@"; do printf 'https://%s%s\n' "$HOST" "$p"; done)
else
  URLS=$(grep -oE '<loc>[^<]+</loc>' html/sitemap.xml | sed -E 's#</?loc>##g')
fi
LIST=$(printf '%s\n' "$URLS" | sed 's/.*/"&"/' | paste -sd, -)
BODY="{\"host\":\"$HOST\",\"key\":\"$KEY\",\"keyLocation\":\"https://$HOST/$KEY.txt\",\"urlList\":[$LIST]}"
curl -s -o /dev/null -w "IndexNow HTTP %{http_code} (200/202 = accepted)\n" \
  -H 'Content-Type: application/json; charset=utf-8' -d "$BODY" https://api.indexnow.org/indexnow
