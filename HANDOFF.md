# Session Handoff
- **Current branch:** feat/deploy-site (PR to main pending)
- **Last AI used:** Claude Code (Opus 5.5), 2026-12-03
- **Completed & verified:**
  - Site import merged to main (PR #1); secrets in gitignored `.env` via `lib/env.php`; legacy files parked on NAS in `appdata/rmdonesa_web_legacy/`
  - nginx `deny` rules block auth.json, master_keys.json, config2.js, .env, .git, movies/*.php (backups in `nginx/site-confs-backup/`)
  - NAS live folder is now a git checkout of main (ee53fb3): read-only deploy key `/boot/config/ssh/root/rmdonesa_deploy_ed25519`, SSH alias `github-rmdonesa`
  - `.env` + `tmdb-config.js` copied to NAS; switch verified: both domains 200, wrong-password auth.php -> `{"success":false}`, movies app loads TMDB (80 posters)
  - Backup before switch: `/mnt/cache_drive/backups/rmdonesa_web-20261203.tar.gz`
  - New `/deploy-site` skill (`.agents/skills/deploy-site`, linked in `.claude/skills`); AGENTS.md Deploy section updated
- **Not verified:** `/deploy-site` not yet run end to end (first real deploy will be its test)
- **Open cleanups (user; agent can't edit .env*):**
  - remove `CHR_*`, `LAZY_ROUTER_*`, `ROUTER_API_*`, `PORTAL_ADMIN_PASS`, `TELEGRAM_*` from `.env` (local + NAS) and `.env.example`
  - delete local `html/RMP/lazy/config2.js`; orphan `RMP/ovpn_form.html`; legacy `RMP/voucher` viewer has no auth.json
  - decide fate of movies auth set (master_keys.json + PHP; inert, movies has no PHP)
- **Exact next step:**
  1. Merge feat/deploy-site PR, then run `/deploy-site` once (pulls only .agents/AGENTS/HANDOFF changes: safe first test)
  2. Then /grill-me
