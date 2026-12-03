# HANDOFF

- **Date:** 2026-12-03
- **Current branch:** `fix/movies-tmdb-token` (PR #8 open, pushed; not merged or deployed)
- **Last AI used:** Claude Code desktop, Opus 5.5

## Completed & verified
- Diagnosed the "Invalid API key" (TMDB status_code 7) error on movies.rmdonesa.com. The token (`TMDB_TOKEN`) is valid and the live site worked. The error matches requests that carry no token (a stale or missing `tmdb-config.js` cached during today's deploy, or a TMDB URL opened directly).
- New `movies/movie/js/tmdb-guard.js`: loads `tmdb-config.js` with a cache-buster, starts `app_updated5.js` only once the token is set, and shows a red banner plus a Reload button when the config is missing or empty, or TMDB returns 401.
- Removed the TV button. The Anime button now goes to https://reanime.cz/.
- Tested locally (preview `movies-static`, port 8792): normal load, missing config (banner), 401 (banner), header shows only Anime with the new link.

## Files modified
- `movies/index.html`, `movies/movie/js/tmdb-guard.js` (new), `movies/movie/js/app_updated5.js`
- `.claude/launch.json` (movies-static), `docs/CODEMAP.md`, `docs/CODEMAP.generated.md`

## Not verified / risks
- Not tested on the live site yet. Cloudflare caches JS for 4h: `app_updated5.js` is cache-busted by the guard, and `tmdb-guard.js?v=1` is new, so it is fresh. Bump `?v=` in `index.html` when the guard changes.
- `anime.html` and `main.html` remain in the repo but are no longer linked from the header.
- Pre-existing: the floating-button script at the bottom of `index.html` throws a TypeError (its element is commented out).

## Current bug / blocker
- None.

## Exact next step
- Merge PR #8 (https://github.com/RMDonesa/rmdonesa-website/pull/8) into `main`, run `/deploy-site`, then hard-refresh movies.rmdonesa.com and confirm posters plus the single Anime button.

## Suggested model for next step
- Sonnet 5.5 (routine merge and deploy).
