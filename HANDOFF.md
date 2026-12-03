# Session Handoff
- **Current branch:** main (after chore/remove-movies-auth merges)
- **Last AI used:** Claude Code (Opus 5.5), 2026-12-03
- **Completed & verified:**
  - Site import (PR #1) and `/deploy-site` (PR #2) merged; NAS live folder is a git checkout of main, deployed with `/deploy-site`
  - Secrets in gitignored `.env` via `lib/env.php`; TMDB token in gitignored `movies/movie/js/tmdb-config.js` (both copied to NAS)
  - nginx `deny` rules block auth.json, master_keys.json, config2.js, .env, .git, movies/*.php (backups in `nginx/site-confs-backup/`)
  - Legacy + movies login files (validate_auth/redirect/admin_generate_link.php, master_keys.json) parked in NAS `appdata/rmdonesa_web_legacy/`
  - Full pre-git backup: `/mnt/cache_drive/backups/rmdonesa_web-20261203.tar.gz`
- **Kept (live):** `html/redtop/viewer/auth.json` (voucher viewer login)
- **Open (user; agent is blocked from editing .env*):** delete unused keys from `.env` (local + NAS) and `.env.example`:
  `CHR_*`, `LAZY_ROUTER_*`, `ROUTER_API_*`, `PORTAL_ADMIN_PASS`, `TELEGRAM_*`, `MOVIES_SECRET_KEY`, `MOVIES_MASTER_KEYS`
- **Known orphans:** `RMP/ovpn_form.html` (posts to removed submit_ovpn.php); legacy `RMP/voucher` viewer has no auth.json
- **Exact next step:** /grill-me
