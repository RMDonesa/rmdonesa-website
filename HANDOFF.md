# Session Handoff
- **Current branch:** feat/voucher-login (PR to main, then /deploy-site)
- **Last AI used:** Claude Code (Opus 5.5), 2026-12-03
- **Completed & verified:**
  - Site import, `/deploy-site` and cleanups merged (PRs #1-#4); NAS live folder is a git checkout of main
  - Secrets in gitignored `.env` via `lib/env.php` (2 keys left: VOUCHER_VIEWER_PASSWORD, TMDB_TOKEN); TMDB token in gitignored `movies/movie/js/tmdb-config.js`
  - nginx `deny` rules block auth.json, master_keys.json, config2.js, .env, .git, movies/*.php (backups in `nginx/site-confs-backup/`)
  - Legacy + movies login files parked in NAS `appdata/rmdonesa_web_legacy/`; full pre-git backup `/mnt/cache_drive/backups/rmdonesa_web-20261203.tar.gz`
- **This branch (voucher login):** server-side session (`lib/voucher_auth.php`); all redtop PHP need login except
  `manage_vouchers.php?action=consume` (Redtop MikroTik, unchanged); voucher lists via `viewer/vouchers.php`;
  generator/template/audit pages load `redtop/auth-gate.js`; browser no longer stores the password
- **After deploy:** add nginx deny for `/redtop/**/(Refund)Vouchers.json` + `generator/voucherprint/` on NAS (not in repo)
- **Not verified yet:** end-to-end login in a browser; router consume after the change
- **Known orphans:** `RMP/ovpn_form.html` (posts to removed submit_ovpn.php); legacy `RMP/voucher` viewer has no auth.json
- **Later (ask first, touches router):** secret key on the router's consume URL
- **Exact next step:** /grill-me
