# Solar Tab Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let visitors use the dashboard's Solar tab, with sample data, inside the solar build log.

**Architecture:** A pure model (sample days + ported health rules) feeds a small SVG chart helper and a UI
script. The existing `solar-replay.js` mounts unchanged inside the same panel.

**Tech Stack:** Vanilla JS (ES5 style, like the other simulators), CSS, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-13-solar-tab-demo-design.md`

## Global Constraints
See "Constraints" in the spec.

## Review Focus
1. Cloudy week must never suggest cleaning (model test).
2. Logging a cleaning twice, or while the fast-forward runs, must not double-run (button disabled; browser check).
3. Switching scenario during the fast-forward must stop it (browser check).
4. No notification app selected: say so instead of showing an empty alert (browser check).
5. 375 px width: no sideways scroll, touch targets 44 px (browser check).

### Task 1: Model
**Files:** Create `html/assets/portfolio/solar-demo-model.js`; test `tests/solar-demo-model.test.js`
**Interfaces:** Produces global / `module.exports` `SolarDemo` with `SCENARIOS`, `create(id)` -> `{id, rows, cleanings}`,
`health(state)` -> `{badge, level, pct, advice, cats, share, usual, progress, base}`, `logCleaning(state)`,
`addDay(state)`, `effects(state)` -> `[{day, gain, clearAfter, note}]`, `trend(state, days)`.
- [ ] Write tests: expected badge per scenario, cloudy week not "Cleaning Suggested", dusty gain 8-20 % after cleaning, deterministic output
- [ ] Run `node --test tests/`, expect failure; implement; expect pass

### Task 2: Charts and UI
**Files:** Create `solar-demo-charts.js`, `solar-demo.js`, `solar-demo.css` in `html/assets/portfolio/`; modify the build log page
- [ ] Scenario buttons, power line, health card, trends (30/90/365 days), cleaning log, alarms, notification picker
- [ ] Browser check of Review Focus 2-5

### Task 3: Copy on related pages
**Files:** build log, `services/solar-automation`, `automation`, `builds/index.html` if it lists features, `chat-kb.js`, `llms.txt`, `sitemap.xml`, `solar-viewer.js` (60 s)
- [ ] Replace "300 s" telemetry text with 60 s; keep the replay's 5-minute wording (true for that log)
- [ ] Run `scripts/stamp-assets.sh`, `python3 scripts/codemap.py`; update `docs/CODEMAP.md`
