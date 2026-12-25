# Code map: rmdonesa.com

Read this first in every session, instead of scanning the code. For exact lines, run `grep -n -i "<keyword>" docs/CODEMAP.generated.md` (it holds a file inventory with page titles, PHP functions and actions, HTML landmarks and JS functions), then read only that range.

## Where things live
- `html/`: web root of rmdonesa.com (PHP-FPM through the `nginx` container on the NAS). `movies/`: web root of movies.rmdonesa.com (static, no PHP).
- `lib/env.php` loads `.env` with `env('KEY')`. `lib/voucher_auth.php` handles the voucher login session (`voucher_require_login()`).
- Shared portfolio styles & assets: `html/assets/portfolio/studio.css`, `motion.{css,js}`, `nav-menu.js` (phone menu), `chat-widget.{css,js}`, `chat-kb.js` (answers), `chat-match.js` (picks the answer; tests: `tests/chat-match.test.js`), `chat-ai.js` (AI answers, see "AI chat") (pages load these, `studio.css`, `solar-demo*`, `hotspot-demo*`, `demo-motion.*`, `demos.*`, `failover-sim.js` and `thermal.js` with a `?v=` content hash: run `scripts/stamp-assets.sh` after editing them), `rack-5u.jpg`, `rack-3d-parts.js`, `rack-3d.js`, `rack-viewer.js`. Local Three.js r160 lives at `html/automation/js/three/three.module.min.js`. Each portfolio page has its own `viz.css` and `js/`.
- SEO & product context: `html/favicon.svg`, `html/sitemap.xml`, `html/robots.txt`, `html/llms.txt`, `PRODUCT.md`, `docs/3d-refs/5u-printed-rack.jpg`, plus `<title>`/meta/JSON-LD in each page.
- Runtime data on the NAS only (gitignored, never read or overwrite): voucher JSON, `voucherprint/`, logs, media.

## Feature map
⚠ = controls MikroTik routers or customer access: ask before changing it.

| Feature | Page / entry | Backend | Frontend | Data |
| --- | --- | --- | --- | --- |
| Personal hub (home) | `html/index.php` | same file | `studio.css`, inline | `assets/portfolio/rack-5u.jpg` |
| 3D printing portfolio (RM 3D) | `html/3d-printing/index.html` | `gallery.php` (lists `gallery/` images as JSON, newest first; fallback `gallery/manifest.json`) | `studio.css`, `js/print-hero.js`, `js/materials.js`, `js/settings-explainer.js`, `viz.css`, shared `motion.*` | `videos.json`; media in `3d-printing/timelapse`, `gallery` (NAS only) |
| Automation portfolio | `html/automation/index.html` | none (static) | `studio.css`, `js/hero-map.js`, `js/failover-sim.js`, `js/thermal.js`, `js/dc-ups.js`, `js/siren.js`, `js/walkthrough*.js`, `walkthrough.css`, `rack-viewer.js` (`rack-3d*.js`, `js/three/three.module.min.js`), `viz.css` | `assets/portfolio/rack-5u.jpg` |
| Service pages (SEO) | `html/services/index.html` (hub) + `html/services/{solar-automation,mikrotik-network,iot-automation}/index.html` | none (static) | `studio.css`, `assets/portfolio/article.css`, shared `motion.*` | — |
| Build logs (case studies) | `html/builds/index.html` + `builds/{multi-wan-failover,solar-inverter-cooling-dashboard,dc-ups-network-rack,earthquake-siren-alerts,3d-printed-5u-rack,orange-pi-home-server,petg-enclosures}/` | none (static) | `article.css`; each log reuses one simulator from `automation/js/` + `automation/viz.css` (the rack log mounts `assets/portfolio/rack-viewer.js`); the solar log also mounts `assets/portfolio/solar-replay.js` (real-day replay) and the Solar tab demo: `solar-demo-model.js` (sample days + health rules ported from the dashboard's `solar_advisor.py`; tests: `node --test tests/`), `solar-demo-charts.js`, `solar-demo-alerts.js`, `solar-demo-flow.js` (energy picture), `solar-demo.js`, `solar-demo.css` | `assets/portfolio/rack-5u.jpg` (rack log), `assets/portfolio/solar-day.json` (one real day exported from the Orange Pi `solar_data.csv`) |
| Demos (client-facing) | `html/demos/index.html` (`#solar`, `#internet`, `#hotspot`); cards on the homepage link to each | none (static) | `assets/portfolio/demos.{js,css}` (tabs + homepage cards), `demo-motion.{js,css}` (gliding numbers, text that never shifts the page, "Demo control" strip); reuses `solar-demo*`, `automation/js/thermal.js`, `automation/js/failover-sim.js` (`data-plain` = everyday wording); guest Wi-Fi: `hotspot-demo-model.js` (tests in `tests/`), `hotspot-demo-bloat.js` (bufferbloat animation), `hotspot-demo.js`, `hotspot-demo.css` | sample data only |
| Portfolio PDF | `html/portfolio/rmdonesa-portfolio.pdf` (linked from the chat's "Who is Rey?" answer in `chat-kb.js` and `llms.txt`; not on the homepage) | none; rebuild with `scripts/build-portfolio-pdf.sh` after editing the source | `html/portfolio/index.html` (print source, noindex, A4) | build-log images |
| AI chat (off unless `CHAT_AI=on` in `.env`) | chat window on every page: `html/assets/portfolio/chat-ai.js`, `chat-widget.js` | `html/chat/ask.php`, `lib/chat_ai.php` (Claude, reply check), `lib/chat_limits.php`, `lib/chat_prompt.md`; facts: after editing `chat-kb.js` run `node scripts/build-chat-facts.js`; tests: `tests/chat_ai_test.php`, `scripts/try_chat.php` (real Claude) | `lib/chat_facts.json`, `data/chat/` (NAS only) |
| Privacy policy | `html/privacy/index.html` (not in menus, sitemap or Google on purpose; used by the Facebook app; `#delete` = Facebook's data deletion address) | none | `studio.css`, `article.css` | none; must match what the Messenger bot in `redtop-opi` stores |
| Quote request form | `html/quote/index.html` | `html/quote/submit.php` (Cloudflare Turnstile siteverify, rate limit); saving and n8n webhook in `lib/quote_store.php` (test: `php tests/quote_store_test.php`) | `studio.css`, `article.css`, `html/quote/quote.js` | `data/quotes.jsonl`, `data/quotes-unsent.jsonl` = n8n did not get it (outside web root, gitignored) |
| DNS cache reset tool | `html/dns/index.html` | none | inline | — |
| Redtop vouchers: generator ⚠ | `html/redtop/generator/index.html`, `template.html` (print) | `manage_vouchers.php` (actions; `consume` is used by the Redtop MikroTik and needs no login); `opi.php` + `lib/opi.php` call the home Orange Pi with `OPI_DEVICE_TOKEN` | `generator/js/generate.js`, `redtop/auth-gate.js` | `generator/Vouchers.json`, `RefundVouchers.json`, `voucherprint/` |
| Redtop vouchers: viewer and audit | `html/redtop/viewer/selectvoucher.html`, `refundvoucher.html`, `audit.html` | `viewer/auth.php`, `viewer/vouchers.php`, `lib/voucher_auth.php`; both delete pages use `lib/voucher_files.php` (also called by the Redtop Orange Pi: 200 only when the code is gone; test: `php tests/voucher_files_test.php`) | inline | symlinks to the generator JSON |
| RMP voucher tools ⚠ | `html/RMP/voucher/generator.html`, `selectvoucher.html`, `refundvoucher.html`, `template.html`, `ssend_script.html` | `html/RMP/voucher/*.php` (add-user, generate, delete, disconnect, send_script, save_json; all need the `lib/voucher_auth.php` login, lists served by `vouchers.php`) | inline | — |
| Captive portal (lazy) ⚠ | `html/RMP/lazy/*.html` | — | `lazy/config.js` | — |
| Wi-Fi purchase / codes | `html/RMP/gcash.html`, `html/RMP/code.php` | same files | inline | — |
| VPN and MikroTik helpers | `html/RMP/generator.html` (WireGuard), `ovpn_form.html`, `submit.php` | `submit.php` | inline | — |
| Movies site | `movies/index.html`, `movies/main.html`, `movies/player/` | none | `movies/movie/js/tmdb-guard.js` (loads token, then app; error banner), `movies/movie/js/app_updated5.js` (live app; `app.js` is unused), `movie/css/style.css` | `movies/movie/js/tmdb-config.js` (gitignored, holds the TMDB key) |

Test pages in `html/RMP/` (`test*.html`, `voucher.html`) are utilities, not features.

## Rules when changing code
- New page: add it to `sitemap.xml` (and to `llms.txt` if it's public). Service pages and build logs share one head/header/footer pattern: copy an existing one, keep its JSON-LD (`WebPage` + `BreadcrumbList` + `Service`/`TechArticle` + `FAQPage` matching the visible FAQ).
- After adding, moving or renaming a page, PHP action or function: run `python3 scripts/codemap.py` and update the feature map above. `/handoff` does this.
