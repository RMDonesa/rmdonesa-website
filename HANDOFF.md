# HANDOFF

- **Date:** 2026-12-06
- **Current branch:** `feat/automation-walkthrough` (from `main` @ `22c6540`, no code changes yet)
- **Last AI used:** Antigravity, Claude Sonnet 5.5 (Medium)

## Completed & verified
- PR #9 (`feat/studio-portfolio-upgrade`) merged to `main` and deployed to the NAS with `/deploy-site` (NAS HEAD `22c6540`). Verified with curl and `playwright-cli --browser msedge` at 390px and 1440px:
  - `/`, `/automation/`, `/3d-printing/` return 200, with no overflow, Messenger and Email links present, 6 timelapses rendered.
  - Lazy 3D rack loads on desktop only.
  - Only console error on `/` and `/automation/` is the blocked Cloudflare Insights beacon (local network).
- Copied reference photos from NAS `/mnt/cache_drive/pics` to the session scratch folder (rack photos, MikroTik hEX, Orange Pi Zero 3, relay board, R-TECH M-3AU, 12V 5A PSU). User confirmed all may be posted on the page.

## Files modified
- None on this branch yet (only HANDOFF.md).

## Not verified / risks
- Live `/3d-printing/gallery/` and `/3d-printing/timelapse/` return 404 through Cloudflare/NPM but 200 at origin (`127.0.0.1:8085` with Host header). Likely an NPM or Cloudflare rule. Not touched; user to decide.
- `studio.css` cache is 4h, so returning visitors may see old styles.
- Photos from Shopee and Reddit carry third-party branding. Crop or recreate them before publishing.

## Current bug / blocker
- Gallery 404 at the public edge (see above).

## Exact next step
- Build the scroll-driven 3D walkthrough on `/automation/`, all pieces at once:
  - **Scene:** door, then corner room with the wall rack (MikroTik, switch, Orange Pi, mini PC, relay and PSU boards), then person holding a phone.
  - **Dashboard:** phone screen opens a tabbed dashboard with Solar default, plus Network, relay controls and DC/UPS, reusing the 4 SVG simulators.
  - **Fallback:** static photo story at 390px and with reduced motion.
  - **Reuse and limits:** reuse `html/assets/portfolio/rack-3d*.js` and `rack-viewer.js`, keep new files under 250 lines, mount at `#hardware` (line ~641 of `html/automation/index.html`).

## Suggested model for next step
- Strongest available (Opus 5.5 or top Gemini) for the 3D scene, then Sonnet 5.5 for UI polish.
