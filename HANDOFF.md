# Session Handoff
- **Current branch:** import/site (pushed; not merged to main)
- **Last AI used:** Claude Code (Opus 5.5), 2026-12-03
- **Completed & verified:**
  - Site imported from NAS `/mnt/cache_drive/appdata/rmdonesa_web` (html/ + movies/), media/logs/backups/runtime data excluded
  - Secrets moved to `.env` (repo root, gitignored) via `lib/env.php`; TMDB token -> gitignored `movies/movie/js/tmdb-config.js`
  - AGENTS.md rewritten for the website; secret re-scan of tracked files is clean
  - nginx `deny` rules on NAS (`site-confs/default.conf`, `movies.conf`; backups in `nginx/site-confs-backup/`) block auth.json, master_keys.json, config2.js, .env, .git, movies/*.php -> 404
  - Access logs (Aug 27-Dec 3): no one fetched the real secret files before the block
  - Legacy removed (user-approved): RMP/voucher/{auth.json,test.php}, RMP/submit_ovpn.php, RMP/lazy/config2.js, api/senduser.php
    -> NAS copies moved to `/mnt/cache_drive/appdata/rmdonesa_web_legacy/` (not served); removed from git
- **Kept (live):** html/redtop/viewer/auth.json; movies master_keys.json + its PHP (blocked; movies has no PHP so this auth is inert)
- **Not verified:** PHP changes untested (no php locally); NAS still runs the old files
- **Open cleanups (agent can't edit .env*, user to do):**
  - remove `CHR_*`, `LAZY_ROUTER_*`, `ROUTER_API_*`, `PORTAL_ADMIN_PASS`, `TELEGRAM_*` from `.env` and `.env.example`
  - local `html/RMP/lazy/config2.js` (gitignored, has Telegram token) can be deleted
  - orphans: `RMP/ovpn_form.html` posts to removed submit_ovpn.php; `RMP/voucher/auth.php` + viewer pages now have no auth.json
- **Exact next step:**
  1. Optional: rotate router passwords if reused elsewhere; decide fate of movies auth set
  2. Approve deploy plan: `git init` on NAS repo root tracking origin, place `.env` + `tmdb-config.js`; then build `/deploy-site` skill modeled on `/deploy-opi`
  3. Merge import/site -> main, then /grill-me
