# HANDOFF

**Date:** 2026-12-09
**Current branch:** `chore/handoff-2026-12-09-b` (this handoff commit only; all work below is merged to `main` and deployed, NAS at `d8c6e5b`)
**Last AI used:** Claude Code desktop, Claude Opus 5.5

## Completed & verified
- Homepage: the boxed "Ready for a Quote" panel is replaced by one line, "Have a setup in mind? Request a free quote →"; "Licensed ECE" added to the hero info row (PR #35). Checked at desktop and 375px, and live.
- Portfolio PDF removed from the homepage (hero link and footer link) and added as a button in the chat's "Who is Rey?" answer (PR #37). Checked live in the browser: typing "portfolio" shows the button, PDF returns 200.
- `/deploy-site` now purges Cloudflare (both hostnames) after the pull and after a rollback (PR #36). Cloudflare caches HTML, so without this a deploy looks like it did nothing.
- Chat assets are versioned: `scripts/stamp-assets.sh` adds `?v=<content hash>` to `chat-kb.js`, `chat-widget.js` and `chat-widget.css` on all 16 pages; `--check` exits 1 when a tag is stale; `/deploy-site` runs the check (PR #38). Tested: the check fails after an edit, and live pages load the tagged files.
- Every deploy passed the skill checks: 200 on both sites, 404 on blocked JSON files, auth.php returns `{"success":false}`, no new nginx errors.

## Files modified
`html/index.php`, `html/assets/portfolio/chat-kb.js`, 16 pages' chat asset tags, `scripts/stamp-assets.sh` (new), `.agents/skills/deploy-site/SKILL.md`, `AGENTS.md`, `docs/CODEMAP.md`, `docs/CODEMAP.generated.md`.

## Not verified / risks
- Other shared assets (`studio.css`, `motion.{css,js}`) are not versioned: browsers keep old copies up to 4 h after an edit. Add them to `ASSETS` in `scripts/stamp-assets.sh` if they change.
- Run `cf` from outside the repo (`cd "$TMPDIR"`): it crashes on the local `.env`.

## Current bug / blocker
- Local `.env` at the repo root (Mac only) is a symlink loop (ELOOP). Anything reading `.env` locally fails. The NAS `.env` is fine. The user must point it at the real file.

## Exact next step
Ask the user where the local `.env` should point, then fix the symlink (`ls -l .env` to see the loop).

## Suggested model for next step
Sonnet 5.5 (routine fix), or the user's next UI request.
