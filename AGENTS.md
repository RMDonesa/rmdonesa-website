# rmdonesa.com — Project Rules & Stack
- **Stack:** static HTML/CSS/JS + plain PHP, served by the `nginx` container (linuxserver/nginx, PHP-FPM) on the Unraid NAS (`ssh nas` = root@10.0.100.5).
- **Request path:** Cloudflare Tunnel → Nginx Proxy Manager (`rmdonesa.com` → `10.0.100.5:8085`) → `nginx` container. `movies.rmdonesa.com` hits the same container via `movies.conf` (static only, **no PHP**).
- **NAS paths:** repo root = `/mnt/cache_drive/appdata/rmdonesa_web` (= `/config/www` in the container). Site configs: `/mnt/cache_drive/appdata/nginx/nginx/site-confs/` (`default.conf`, `movies.conf`).
- **Never touch:** other containers' ports or configs (`go2rtc`, NPM, Cloudflared, n8n) unless asked.

## Project map
- **Start every task with `docs/CODEMAP.md`** (feature map: page, backend, JS and data for each feature). For exact lines, run `grep -n -i "<keyword>" docs/CODEMAP.generated.md`, then read only that range. Do not scan whole folders to find things.
- `html/` — web root of rmdonesa.com (`index.php`, `llms.txt`, `sitemap.xml`, `robots.txt`).
  - `RMP/` — hotspot/voucher tools and MikroTik scripts; `RMP/lazy/` captive-portal templates.
  - `redtop/` — voucher generator + viewer. `api/` — router/device panel endpoints.
    - Login: server session via `lib/voucher_auth.php` (`viewer/auth.php`, `redtop/auth-gate.js`); every redtop PHP calls `voucher_require_login()` except `manage_vouchers.php?action=consume` (used by the Redtop MikroTik).
    - Data: `generator/{Vouchers,RefundVouchers}.json` + `voucherprint/` (gitignored, NAS only); `viewer/*.json` are symlinks to them (not in git: recreate if rebuilding). Served only via `viewer/vouchers.php`; nginx blocks the raw files.
  - `3d-printing/`, `automation/`, `dns/`, `kurifot/` — portfolio pages.
- `movies/` — web root of movies.rmdonesa.com (static player, no PHP; old login files are in the legacy folder).
- Legacy files removed 2026-12-03 are parked on the NAS in `appdata/rmdonesa_web_legacy/` (not served).
- `lib/env.php` — `.env` loader; `.env` lives at repo root, outside both web roots.

## Secrets
- Never hardcode keys or passwords. PHP reads them with `env('KEY')` from `.env`; list every key in `.env.example`.
- Browser JS can't read `.env`: use a gitignored `*.js` config plus a committed `*.example.js` (`tmdb-config.js`).
- Never put secrets in files under `html/` or `movies/`: everything there is downloadable.
- Output compiled/encrypted builds to `dist/` (gitignored) so `main` stays readable.

## Data & media (NAS only, gitignored)
- Runtime data the PHP writes (voucher JSON, `voucherprint/`, `router_data.json`, logs) and media (`Downloads/`, `3d-printing/timelapse|gallery`, `kurifot/download/`) stay on the NAS. A deploy must never overwrite or delete them.

## Hardware & safety
- Ask before changing MikroTik/RouterOS code (`RMP/voucher/*`, `RMP/submit.php`, `*.rsc`): it controls real routers and customer access.
- Work on a feature branch, never directly on main. Commit small working checkpoints.
- Coding style: keep new files modular (under 250 lines). Explain all changes clearly.

## UI rules
- Keep the current stack (vanilla HTML/CSS/JS + PHP) unless a change is agreed first.
- Mobile-first: must work at 375px wide and on desktop. Use CSS variables; support dark mode.
- Live data (router status, vouchers, devices) must show loading, error and stale states.

## Deploy
- Use `/deploy-site`: the NAS live folder is a git checkout of `main` (read-only deploy key, remote `github-rmdonesa`); deploy = `git pull --ff-only` + `chown -R nobody:users`. No container restart.
- `.env` and `movies/movie/js/tmdb-config.js` live only on the NAS (and locally); add new `.env` keys there by hand before deploying.
- Never edit live files on the NAS; commit, merge to main, then deploy.
- After editing a shared asset (chat `*.js`/`*.css` in `html/assets/portfolio/`), run `scripts/stamp-assets.sh` so pages load it with a new `?v=` tag.

## Token efficiency
- CODEMAP first, then targeted grep; read only the lines you need.
- Don't re-read files you just edited or re-run commands whose output you already have.
- Skip vendored/minified files (`*.min.js`, `routeros_api.class.php`) unless the task is about them.

## Relay protocol
- Session start: read HANDOFF.md, then run git log --oneline -n 10.
- Session end or near a usage limit: run the `/handoff` skill (updates HANDOFF.md and the code map, then commits).
