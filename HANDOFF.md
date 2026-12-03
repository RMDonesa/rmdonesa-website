# Session Handoff
- **Current branch:** import/site (pushed; not merged to main)
- **Last AI used:** Claude Code (Opus 5.5), 2026-12-03
- **Completed & verified:**
  - Site imported from NAS `/mnt/cache_drive/appdata/rmdonesa_web` (html/ + movies/), media/logs/backups/runtime data excluded
  - Secrets moved to `.env` (repo root, gitignored) via `lib/env.php`; `.env.example` lists 15 keys
  - TMDB token -> gitignored `movies/movie/js/tmdb-config.js`; portal/Telegram -> gitignored `html/RMP/lazy/config2.js` (both have `*.example.js`)
  - AGENTS.md rewritten for the website; secret re-scan of tracked files is clean
- **Not verified:** PHP changes untested (no php locally); NAS still runs the old files
- **Files modified:** html/api/senduser.php, html/RMP/submit_ovpn.php, html/RMP/voucher/{test,auth}.php, html/redtop/viewer/auth.php, movies/{validate_auth,admin_generate_link,redirect}.php, movies/index.html, movies/movie/js/*.js, lib/env.php, .gitignore, AGENTS.md
- **Current bug / blocker (SECURITY):** live site publicly serves secrets:
  - movies.rmdonesa.com/master_keys.json and /validate_auth.php (no PHP in movies.conf -> source downloadable)
  - rmdonesa.com/redtop/viewer/auth.json, /RMP/voucher/auth.json
  - html/RMP/lazy/config2.js (Telegram bot token)
  - -> rotate router/CHR passwords, Telegram token, voucher password, movie keys
- **Exact next step:**
  1. User decides: stopgap on NAS (delete/deny those files) + rotate secrets
  2. Approve deploy plan: `git init` on NAS repo root tracking origin, place `.env` + `tmdb-config.js` + `config2.js`, add nginx `deny` for `.git`/`.env`/`lib`; then build `/deploy-site` skill modeled on `/deploy-opi`
  3. Merge import/site -> main, then /grill-me
