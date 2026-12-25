#!/usr/bin/env bash
# Shows the questions the AI chat could not answer in the last 30 days (newest last).
set -euo pipefail
ssh nas 'cat /mnt/cache_drive/appdata/rmdonesa_web/data/chat/unanswered.jsonl 2>/dev/null || echo "No unanswered questions yet."'
