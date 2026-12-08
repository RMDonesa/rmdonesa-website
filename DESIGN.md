# Design System — rmdonesa.com

Shared visual and interaction rules for Rey Maurice Donesa's engineering studio (`/`, `/automation/`, `/3d-printing/`, `/services/*`, `/builds/*`, `/quote/`, `/dns/`).

## Visual Identity & Mode
- **Voice:** Direct, bench-tested hardware engineer. No sales fluff, no invented metrics or testimonials, no generic SaaS gradients or decorative glass.
- **Modes:**
  - `/`, `/automation/`, `/3d-printing/` — **Experience + Persuade**: real hardware photography, live interactive SVG simulators, and lazy-loaded Three.js models lead; primary quote CTA is visible in the first viewport.
  - `/services/*`, `/builds/*` — **Read**: clear hierarchy, 65–75ch measure (`article.css`), real specs, interactive diagram or 3D viewer embedded in context.
  - `/quote/`, `/dns/` — **Operate**: calm, scannable, immediate task completion with clear loading/success/error states.

## Palette Tokens (`html/assets/portfolio/studio.css`)
- **Grounds:** `--bg: #090d16`, `--surface: #0f1624`, `--surface-elevated: #141e30`, bench/diagram panel `--panel: #0b111d`.
- **Borders:** `--border: #1e293b`, `--border-strong: #334155`.
- **Text:** `--text: #f1f5f9`, `--text-muted: #94a3b8` (meets WCAG AA ≥4.5:1 on `#090d16` and `#0f1624`).
- **Accent:** `--accent: #38bdf8`, `--accent-hover: #7dd3fc`, `--accent-ink: #04101d`, `--accent-soft: rgba(56, 189, 248, 0.12)`.
- **Status (state only, never decoration):** `--ok: #4ade80`, `--warn: #fbbf24`, `--fault: #f87171`.
- **Browser surfaces:** `caret-color: var(--accent)`, themed thin scrollbars (`--border-strong` on `--bg`), `::selection` in soft cyan, `text-underline-offset: 3px`.

## Typography
- **Display:** `Space Grotesk` (600, 700), `text-wrap: balance`, tight tracking (`-0.02em` to `-0.025em`).
- **Body:** `Inter` (400, 500, 600), line-height `1.6`–`1.7`, measure capped at `60–66ch`.
- **Technical / Data:** `JetBrains Mono` (500, 600, 700) with `font-variant-numeric: tabular-nums` for metrics, readouts, commands, and specs.

## Layout & Navigation
- **Container:** `.wrap` / `.wrapper` (`max-width: 1120px`, `padding: 0 1.25rem`). Equal left/right edges across all sections.
- **Sticky header:** `RM.DONESA` (or `RM.3D` on `/3d-printing/`) + concise nav links + `Quote` CTA button. Never overflow at `375px` width (`hide-xs` hides secondary links on narrow viewports).
- **Hero framing:** On desktop (`>=900px`), landing heroes (`/`, `/automation/`, `/3d-printing/`) claim the first viewport cleanly so the next section heading does not peek in prematurely.
- **Cards:** 1px border (`--border`), radius `12px` (`--radius-md`) or `16px` (`--radius-lg`), subtle `2px` lift on interactive cards, never nested cards, never emoji standing in for icons (use crisp `1.8–2px` stroke inline SVGs).

## Interactive Simulators & 3D Models
- **SVG Simulators (`motion.css`, `automation/js/*`, `3d-printing/js/*`):**
  - Use the bench grid surface (`.viz`) strictly as an instrument/schematic canvas.
  - Controls (`.viz-btn`, `.seg button`, `.viz-range`) enforce `min-height: 44px` on mobile/touch viewports and visible `:focus-visible` outlines.
- **3D 5U Rack (`rack-3d.js`, `rack-viewer.js`) & STL Viewer (`stl-viewer.js`):**
  - Lazy-loaded on desktop (`>=768px`) only when scrolled into view; phones and `prefers-reduced-motion` keep the lightweight static photo (`rack-5u.jpg`).
  - Provide Photo/3D compare toggle, Pause/Spin toggle, Explode/Assemble, Reset, keyboard controls (`Arrow` keys, `Space`, `E`, `P`, `R`), and an interactive Hardware Anatomy inspector bar to focus individual sub-assemblies.

## Accessibility & Performance
- Every public page includes `.skip-link`, semantic `<header>`, `<main id="main">`, `<footer>`, single `<h1>`, no skipped heading levels, and `alt` text on all images.
- `prefers-reduced-motion: reduce` disables continuous motion and transitions while preserving all state changes and interactive controls.
- No external CSS frameworks or CDN JIT scripts; stick to vanilla HTML/CSS/JS + plain PHP.
