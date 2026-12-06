# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Local business & property owners in General Santos City and Region XII (SOCCSKSARGEN):** boarding houses, cafes, solar setups, and homes needing dependable Wi-Fi/hotspots, zero-drop internet failover, offline-first IoT controls, solar inverter cooling/monitoring, or custom racks and enclosures.
- **Local makers, engineers, and businesses in GenSan:** people needing functional PETG/TPU/PLA 3D-printed replacement parts, electronics enclosures, multi-color paddle/bag tags, or short-run batch prints without walk-in retail friction.
- **Remote technical clients (Philippines & worldwide):** teams needing custom MikroTik RouterOS scripting, WireGuard tunnels, and self-hosted Flask/Docker dashboards.

## Product Purpose

Position Rey Maurice Donesa's two General Santos City workshops — **Systems, Network, IoT & Solar Automation** (`/automation/`) and **RM 3D Printing & Prototyping** (`/3d-printing/`) — as a trustworthy, professional local engineering studio, with `rmdonesa.com` (`/`) serving as a clear doorway into both and converting local visitors into Messenger or email inquiries.

## Positioning

Both hardware automation and additive manufacturing are built and tested on Rey's own live 24/7 bench hardware (MikroTik routers, switches, Orange Pi edge servers, solar inverter telemetry, and multi-material CoreXY 3D printers). Custom PETG enclosures and 3D-printed modular racks are fabricated in-house rather than outsourced.

## Operating Context

- **Base:** General Santos City, South Cotabato, Philippines (on-site around GenSan, Polomolok, Koronadal, Alabel / Region XII; remote worldwide).
- **Fulfillment (RM 3D):** Dedicated home-based technical workshop; local delivery via Maxim/Lalamove, agreed GenSan mall meetups, or J&T Express / LBC nationwide.
- **Primary contact channels:**
  - Facebook Messenger (3D printing & local inquiries): `https://www.facebook.com/messages/t/1223528970839245`
  - Facebook Page: `https://www.facebook.com/RMDigitalGSC/` (`RM Digital GSC`)
  - Email: `rmdonesa@gmail.com`
  - Code / technical portfolio: `https://github.com/RMDonesa`
- **Pricing model:** Quote-only for now (no fixed price tiers or minimum orders published).

## Capabilities and Constraints

- Static HTML/CSS/JS + plain PHP served by `nginx` (PHP-FPM) on an Unraid NAS behind Cloudflare Tunnel + Nginx Proxy Manager.
- Must work cleanly on 390px mobile and 1440px desktop, use CSS variables, and support dark mode.
- Keep existing interactive SVG simulators and animations that work well (`hero-map`, `failover-sim`, `thermal`, `dc-ups`, `siren`, `print-hero`, `materials`, `settings-explainer`); improve rather than replace them.
- Preserve existing factual text, contact details, and portfolio builds; never fabricate testimonials, client counts, or prices.
- Any Three.js models must be lazy-loaded on scroll with static image fallbacks for mobile and `prefers-reduced-motion`, built one per session with `img2threejs`.

## Brand Commitments

- **Names:** Rey Maurice Donesa (`RM.DONESA` / `RM Digital GSC`) for automation and studio hub; `RM 3D` for 3D printing and prototyping.
- **Voice:** Direct, plain-spoken, bench-tested hardware engineer — no sales fluff or invented hype.

## Evidence on Hand

- Four documented 24/7 production automation builds with live interactive SVG simulations in `html/automation/`.
- Interactive filament heat/property comparator, infill/layer slicer explainer, and CoreXY print simulation in `html/3d-printing/`.
- Six YouTube CoreXY print timelapses listed in `html/3d-printing/videos.json` (video #4 thumbnail currently broken) and NAS-hosted `html/3d-printing/gallery/` photos.
- User-provided reference photo of custom 3D-printed 5U modular server rack (`docs/3d-refs/5u-printed-rack.jpg`).
- **Absences (do not fabricate):** No published testimonials, no fixed price list, no additional client rack photographs yet.

## Product Principles

1. Lead with clear local GenSan utility and a direct Messenger/Email quote path within the first viewport.
2. Show real hardware and bench-tested proof before technical jargon.
3. Unify `/` (hub), `/automation/`, and `/3d-printing/` under one cohesive studio system while letting each workshop own its focus.
4. Keep pages fast, lightweight, keyboard-accessible, and crisp on 390px mobile screens.

## Accessibility & Inclusion

- Target WCAG AA contrast (≥4.5:1 body text), full keyboard operability for all interactive diagrams/galleries/modals, ≥44px mobile touch targets, semantic landmarks/headings, and full `prefers-reduced-motion` support.
