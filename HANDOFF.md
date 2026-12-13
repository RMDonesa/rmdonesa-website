# HANDOFF

**Date:** 2026-12-13
**Current branch:** `chore/handoff-2026-12-13` (this handoff commit only; all work below is merged to `main` and deployed, NAS at `6cd2066`)
**Last AI used:** Claude Code desktop, Claude Opus 5.5

## Completed & verified
- Solar tab demo in the solar build log, with the "tested on GoodWe GW8000-ES-C10 only, send brand and model" note (PR #39). Live.
- New `/demos/` page with one demo at a time: `#solar`, `#internet`, `#hotspot` (PR #40). Homepage has three demo cards and a "Try the Demos" button; Demos is in menus, footers, chat, sitemap and `llms.txt`.
- New guest Wi-Fi demo (voucher, guest sign-in, fair sharing). `failover-sim.js` shows everyday wording when its mount has `data-plain`; the build log keeps the technical text.
- Tests: 13 pass (`node --test tests/`), `stamp-assets.sh --check` is current. All three demos used live at 375px.
- Live checks: main pages 200, blocked JSON files 404, Cloudflare purged, no new nginx errors.
- `scripts/indexnow.sh` run after the deploy: HTTP 200 (Bing accepted all sitemap URLs).

## Files modified
`html/demos/` (new), `html/assets/portfolio/` (`demos.*`, `hotspot-demo*`, `solar-demo*`, `chat-kb.js`), `html/automation/js/failover-sim.js`, `html/index.php`, service, build and quote pages (menus, links), `html/sitemap.xml`, `html/llms.txt`, `scripts/stamp-assets.sh`, `tests/`, `docs/CODEMAP*.md`.

## Not verified / risks
- `/deploy-site` does not list `scripts/indexnow.sh`, so it is easy to forget after a deploy.
- The user has not confirmed the guest Wi-Fi offer in the copy: branded login page, vouchers that end on their own, speed limit per guest.
- One `ERR_BLOCKED_BY_CLIENT` in the built-in browser console on the live site, not traced; demos work.
- The pre-commit hook blocks new lines containing the user's email. Do not bypass it without asking.
- Run `cf` from outside the repo (`cd "$TMPDIR"`): it crashes on the local `.env`.

## Current bug / blocker
- Local `.env` (Mac only) was reported as a symlink loop on 2026-12-09; not rechecked this session. The NAS `.env` is fine.

## Exact next step
Add `scripts/indexnow.sh` as a step in `.agents/skills/deploy-site/SKILL.md`. (User, separately: request indexing in Google Search Console for `/demos/`, `/` and `/services/mikrotik-network/`.)

## Suggested model for next step
Sonnet 5.5 (routine edit).
