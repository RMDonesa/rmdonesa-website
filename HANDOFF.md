# HANDOFF

- **Date:** 2026-12-07
- **Current branch:** `chore/handoff-rack` (from `main` @ `30b6821`; only this file changed)
- **Last AI used:** Claude Code desktop, Claude Sonnet 5.5

## Completed & verified
- PR #19 merged + deployed (NAS HEAD `30b6821`): `/builds/3d-printed-5u-rack/` (reuses `rack-viewer.js`), linked from `/builds/`, `/automation/`, sitemap, llms.txt, code map.
  - playwright-cli msedge 390 and 1440: no overflow; 3D drag/Explode/Reset OK; 0 Three.js requests at 390 and reduced motion; links 200; JSON-LD and sitemap parse.
  - Live: pages 200, protected files 404, no new nginx errors. Only console error is the blocked Cloudflare Insights beacon (local network).
- IndexNow accepted (HTTP 200) for the new page, `/builds/`, `/automation/`.

## Files modified
- None on this branch except HANDOFF.md (site work is on `main`). `chore/handoff-seo` is superseded.

## Not verified / risks
- User to proofread the rack, other build-log and service-page wording.
- Rack model draws 10 terminals but labels/page say "12-Way" (`rack-3d.js` ~line 303). Confirm the real count.
- `/builds/` intro says every log runs 24/7 with numbers; unconfirmed for the rack. No print time, filament or dimensions given.
- Desktop shows only the 3D model, never the real rack photo. Viewer has no keyboard rotate or spin pause. Header was 1px wider than 375px (not rechecked).

## Open items
- User: Search Console: resubmit sitemap, request indexing for `/services/*` and `/builds/*`.
- GitHub: "Maintained by ... rmdonesa.com" footer in repo READMEs; new public repos only if the user wants them.
- Build logs still unwritten: Orange Pi self-hosted stack, PETG enclosures.
- Impeccable setup findings (`/impeccable doctor`): not run.

## Current bug / blocker
- `/3d-printing/gallery/` and `/timelapse/` were 404 at the public edge but 200 at origin (not rechecked).

## Exact next step
- Re-check those two URLs with curl, public vs origin (`127.0.0.1:8085` with Host header on the NAS); ask before changing NPM or Cloudflare.

## Suggested model for next step
- Opus 5.5 (edge/proxy debugging).
