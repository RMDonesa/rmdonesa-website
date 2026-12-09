---
name: deploy-site
description: Deploy this repo to rmdonesa.com on the Unraid NAS. Use when the user types /deploy-site or asks to deploy/publish site changes. Pulls main into the live site folder and purges Cloudflare's cache; no container restart needed.
disable-model-invocation: true
---

# Deploy rmdonesa.com to the NAS

Live folder: `/mnt/cache_drive/appdata/rmdonesa_web` (= `/config/www` in the `nginx` container).
Every git command on the NAS uses `G="git -c safe.directory=$W -C $W"` with `W` set to that folder
(root runs git in a `nobody:users` folder; a global safe.directory would be lost on reboot).
The NAS pulls through the read-only deploy key: remote `github-rmdonesa:RMDonesa/rmdonesa-website.git`.

1. Confirm the work is merged to `main` and pushed (`git fetch && git status -sb` on main shows no ahead/behind). If not, stop and tell the user.
   Then run `scripts/stamp-assets.sh --check` on main. If it fails, a shared asset (chat script/CSS) changed without a new `?v=` tag,
   so browsers would keep the old copy for 4 h: stop, run `scripts/stamp-assets.sh`, and merge that fix first.
2. Check the NAS has no local edits: `ssh nas "W=...; $G status --porcelain"`. Anything listed (not `??`) means someone edited live files: stop and show the user.
3. Show what will deploy: `ssh nas "W=...; $G fetch -q origin main && $G diff --stat HEAD origin/main"`.
4. Check secrets: compare key names in `.env.example` (from origin/main) with `.env` on the NAS (`cut -d= -f1`, never print values). Stop if any key is missing; the user adds it on the NAS.
   If `movies/movie/js/tmdb-config.example.js` changed, check the NAS `tmdb-config.js` still matches its shape.
5. Ask the user to confirm. Say so explicitly if the diff touches RouterOS code (`RMP/voucher/*`, `RMP/submit.php`, `*.rsc`): it controls real routers.
6. Deploy: `ssh nas "W=...; $G pull --ff-only origin main && chown -R nobody:users $W && chmod 640 $W/.env"`.
   No restart: nginx/PHP-FPM read files live. Only if a site config under `appdata/nginx/nginx/site-confs/` changed: `docker exec nginx nginx -t && docker exec nginx nginx -s reload`.
   Then purge Cloudflare, which caches HTML too (a deploy looks like it did nothing until this runs).
   Use the `cf` CLI from a folder outside the repo (the local `.env` symlink makes `cf` fail in the repo):
   `cd "$TMPDIR" && cf cache purge -z rmdonesa.com -f --body '{"hosts":["rmdonesa.com","movies.rmdonesa.com"]}'`.
   A rollback (step 8) needs the same purge.
7. Check (report briefly):
   - `curl -s -o /dev/null -w '%{http_code}'` → 200 for `https://rmdonesa.com/` and `https://movies.rmdonesa.com/`.
   - Cache: a changed page's new text shows in a plain `curl` (no `?v=` cache-buster: that skips Cloudflare's cache and hides a
     stale copy). Judge by the content, not `cf-cache-status`: a `HIT` is normal once anyone has loaded the page after the purge.
   - 404 for `https://rmdonesa.com/redtop/viewer/auth.json`, `https://movies.rmdonesa.com/master_keys.json`.
   - If PHP changed: a wrong-password POST to `https://rmdonesa.com/redtop/viewer/auth.php` returns `{"success":false}`, not an error.
   - `ssh nas "tail -n 5 /mnt/cache_drive/appdata/nginx/log/nginx/error.log"` has nothing new.
8. Rollback if broken: `ssh nas "W=...; $G reset -q --hard HEAD@{1} && chown -R nobody:users $W"`, purge Cloudflare as in step 6, then tell the user.
   `reset --hard` only touches tracked files; runtime data and media are gitignored and stay.
   Full backup from setup: `/mnt/cache_drive/backups/rmdonesa_web-20261203.tar.gz`.

Never: push from the NAS, edit live files over SSH instead of committing, or print `.env` values.
