<?php
$year = date("Y");
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rey Maurice Donesa | Automation &amp; 3D Printing GenSan</title>
  <meta name="description" content="Systems, MikroTik network, IoT and solar automation plus RM 3D printing and rapid prototyping by Rey Maurice Donesa in General Santos City, Philippines.">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#090d16">
  <link rel="canonical" href="https://rmdonesa.com/">

  <!-- OpenGraph / Social Preview -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://rmdonesa.com/">
  <meta property="og:title" content="Rey Maurice Donesa | Automation &amp; 3D Printing in General Santos City">
  <meta property="og:description" content="MikroTik network engineering, offline-first IoT and solar automation, plus custom PETG and multi-color CoreXY 3D printing in GenSan.">
  <meta property="og:image" content="https://rmdonesa.com/assets/portfolio/rack-5u.jpg">
  <meta name="twitter:card" content="summary_large_image">

  <!-- Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">

  <!-- JSON-LD Entity Graph -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://rmdonesa.com/#website",
        "name": "Rey Maurice Donesa",
        "alternateName": ["RMDonesa", "RM Digital GSC", "RM 3D"],
        "url": "https://rmdonesa.com/",
        "description": "Systems, network, IoT and solar automation studio and RM 3D printing workshop in General Santos City, Philippines."
      },
      {
        "@type": "Person",
        "@id": "https://rmdonesa.com/#person",
        "name": "Rey Maurice Donesa",
        "givenName": "Rey",
        "alternateName": ["RMDonesa", "R_M_Don"],
        "url": "https://rmdonesa.com/",
        "email": "rmdonesa@gmail.com",
        "jobTitle": "Systems, Network & Automation Specialist",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "General Santos City",
          "addressRegion": "South Cotabato",
          "addressCountry": "PH"
        },
        "sameAs": [
          "https://www.facebook.com/RMDigitalGSC/",
          "https://github.com/RMDonesa",
          "https://www.reddit.com/user/R_M_Don"
        ]
      },
      {
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": "https://rmdonesa.com/#studio",
        "name": "RM Digital GSC — Rey Maurice Donesa",
        "url": "https://rmdonesa.com/",
        "image": "https://rmdonesa.com/assets/portfolio/rack-5u.jpg",
        "email": "rmdonesa@gmail.com",
        "founder": { "@id": "https://rmdonesa.com/#person" },
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "General Santos City",
          "addressRegion": "South Cotabato",
          "addressCountry": "PH"
        },
        "areaServed": [
          { "@type": "AdministrativeArea", "name": "General Santos City" },
          { "@type": "AdministrativeArea", "name": "Polomolok, South Cotabato" },
          { "@type": "AdministrativeArea", "name": "Koronadal City, South Cotabato" },
          { "@type": "AdministrativeArea", "name": "SOCCSKSARGEN (Region XII)" },
          { "@type": "Country", "name": "Philippines" }
        ],
        "sameAs": [
          "https://www.facebook.com/RMDigitalGSC/",
          "https://github.com/RMDonesa"
        ]
      }
    ]
  }
  </script>

  <style>
    :root {
      color-scheme: dark;
      --bg: #090d16;
      --surface: #0f1624;
      --surface-elevated: #141e30;
      --border: #1e293b;
      --border-strong: #334155;
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --accent: #38bdf8;
      --accent-hover: #7dd3fc;
      --accent-ink: #04101d;
      --accent-soft: rgba(56, 189, 248, 0.12);
      --ok: #4ade80;
      --font-display: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-body: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
      --radius-md: 12px;
      --radius-lg: 16px;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    html {
      scroll-behavior: smooth;
      background-color: var(--bg);
      color: var(--text);
      -webkit-tap-highlight-color: rgba(56, 189, 248, 0.2);
    }

    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--font-body);
      line-height: 1.6;
      min-height: 100vh;
      overflow-x: hidden;
    }

    ::selection {
      background: rgba(56, 189, 248, 0.28);
      color: #fff;
    }

    a {
      color: inherit;
      text-decoration: none;
      touch-action: manipulation;
    }

    :focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 3px;
      border-radius: 4px;
    }

    .skip-link {
      position: absolute;
      left: 1rem;
      top: -100px;
      z-index: 100;
      padding: 0.75rem 1.1rem;
      background: var(--accent);
      color: var(--accent-ink);
      font-weight: 600;
      border-radius: 8px;
      transition: top 0.2s var(--ease-out);
    }

    .skip-link:focus {
      top: 1rem;
    }

    .wrap {
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 1.25rem;
    }

    /* Header */
    .site-header {
      border-bottom: 1px solid var(--border);
      background: rgba(9, 13, 22, 0.92);
      backdrop-filter: blur(8px);
      position: sticky;
      top: 0;
      z-index: 40;
    }

    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-height: 64px;
    }

    .brand {
      font-family: var(--font-mono);
      font-weight: 700;
      font-size: 1.05rem;
      letter-spacing: -0.02em;
      color: #fff;
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      white-space: nowrap;
    }

    .brand span { color: var(--accent); }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .nav-links a {
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--text-muted);
      padding: 0.6rem 0.85rem;
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      border-radius: 8px;
      transition: color 0.2s ease, background-color 0.2s ease;
      white-space: nowrap;
    }

    .nav-links a:hover {
      color: #fff;
      background-color: var(--surface);
    }

    .nav-links a.nav-cta {
      color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35);
      background: var(--accent-soft);
      margin-left: 0.35rem;
    }

    .nav-links a.nav-cta:hover {
      background: var(--accent);
      color: var(--accent-ink);
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.55rem;
      min-height: 46px;
      padding: 0.72rem 1.3rem;
      border-radius: 8px;
      font-family: var(--font-body);
      font-weight: 600;
      font-size: 0.95rem;
      line-height: 1.2;
      transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s var(--ease-out);
      cursor: pointer;
    }

    .btn:active {
      transform: translateY(1px);
    }

    .btn svg {
      width: 18px;
      height: 18px;
      flex: none;
    }

    .btn-primary {
      background-color: var(--accent);
      color: var(--accent-ink);
      border: 1px solid var(--accent);
    }

    .btn-primary:hover {
      background-color: var(--accent-hover);
      border-color: var(--accent-hover);
      transform: translateY(-1px);
    }

    .btn-outline {
      background-color: var(--surface);
      color: var(--text);
      border: 1px solid var(--border-strong);
    }

    .btn-outline:hover {
      border-color: var(--accent);
      color: #fff;
      transform: translateY(-1px);
    }

    /* Hero */
    .hero {
      padding: 4rem 0;
      border-bottom: 1px solid var(--border);
    }

    @media (min-width: 861px) {
      .hero {
        min-height: calc(100svh - 65px);
        display: flex;
        align-items: center;
      }
    }

    .hero-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 3.5rem;
      align-items: center;
    }

    .hero h1 {
      font-family: var(--font-display);
      font-size: clamp(2.15rem, 4vw, 3.25rem);
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -0.025em;
      color: #fff;
      text-wrap: balance;
      margin-bottom: 1.35rem;
    }

    .hero-lead {
      font-size: 1.08rem;
      color: var(--text-muted);
      max-width: 58ch;
      margin-bottom: 2rem;
    }

    .hero-lead strong {
      color: var(--text);
      font-weight: 600;
    }

    .cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.85rem;
      margin-bottom: 2rem;
    }

    .hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem 1.25rem;
      padding-top: 1.4rem;
      border-top: 1px solid var(--border);
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--text-muted);
    }

    .hero-meta span {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
    }

    .dot-live {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--ok);
      flex: none;
    }

    .hero-media {
      border-radius: var(--radius-lg);
      overflow: hidden;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      aspect-ratio: 4 / 4.8;
    }

    .hero-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      display: block;
      transition: transform 0.5s var(--ease-out);
    }

    .hero-media:hover img {
      transform: scale(1.025);
    }

    /* Workshops section */
    .workshops {
      padding: 4.5rem 0;
      border-bottom: 1px solid var(--border);
    }

    .section-head {
      max-width: 64ch;
      margin-bottom: 2.25rem;
    }

    .section-head h2 {
      font-family: var(--font-display);
      font-size: clamp(1.6rem, 2.8vw, 2.15rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #fff;
      text-wrap: balance;
      margin-bottom: 0.55rem;
      scroll-margin-top: 5.5rem;
    }

    .section-head p {
      color: var(--text-muted);
      font-size: 1rem;
    }

    .studio-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }

    .studio-card {
      display: flex;
      flex-direction: column;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 2rem;
      transition: border-color 0.25s ease, transform 0.25s var(--ease-out), background-color 0.25s ease;
    }

    .studio-card:hover {
      border-color: var(--accent);
      background: var(--surface-elevated);
      transform: translateY(-2px);
    }

    .studio-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }

    .studio-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      background: var(--accent-soft);
      border: 1px solid rgba(56, 189, 248, 0.28);
      color: var(--accent);
      display: grid;
      place-items: center;
      flex: none;
    }

    .studio-icon svg {
      width: 22px;
      height: 22px;
    }

    .studio-route {
      font-family: var(--font-mono);
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .studio-card h3 {
      font-family: var(--font-display);
      font-size: 1.45rem;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: #fff;
      margin-bottom: 0.7rem;
      text-wrap: balance;
    }

    .studio-card > p {
      color: var(--text-muted);
      font-size: 0.96rem;
      margin-bottom: 1.4rem;
    }

    .studio-list {
      list-style: none;
      display: grid;
      gap: 0.55rem;
      padding-top: 1.25rem;
      margin-bottom: 1.75rem;
      border-top: 1px solid var(--border);
      font-size: 0.9rem;
      color: #cbd5e1;
    }

    .studio-list li {
      display: flex;
      align-items: flex-start;
      gap: 0.55rem;
    }

    .studio-list svg {
      width: 16px;
      height: 16px;
      color: var(--accent);
      margin-top: 0.25rem;
      flex: none;
    }

    .studio-go {
      margin-top: auto;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-family: var(--font-mono);
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--accent);
    }

    .studio-go svg {
      width: 16px;
      height: 16px;
      transition: transform 0.2s var(--ease-out);
    }

    .studio-card:hover .studio-go svg {
      transform: translateX(4px);
    }

    /* Contact strip */
    .contact-strip {
      padding: 4rem 0;
    }

    .contact-panel {
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 2.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
      flex-wrap: wrap;
    }

    .contact-copy {
      max-width: 54ch;
    }

    .contact-copy h2 {
      font-family: var(--font-display);
      font-size: 1.55rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.45rem;
      text-wrap: balance;
    }

    .contact-copy p {
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    .contact-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    /* Footer */
    footer {
      border-top: 1px solid var(--border);
      padding: 2rem 0 2.75rem;
      color: var(--text-muted);
      font-size: 0.86rem;
    }

    .footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 1.15rem;
    }

    .footer-links a {
      color: var(--text-muted);
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      transition: color 0.2s ease;
    }

    .footer-links a:hover {
      color: var(--accent);
    }

    /* Mobile */
    @media (max-width: 860px) {
      .hero {
        padding: 2.5rem 0 3rem;
      }

      .hero-grid {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .hero-media {
        aspect-ratio: 4 / 3.4;
      }

      .studio-grid {
        grid-template-columns: 1fr;
      }

      .workshops {
        padding: 3rem 0;
      }

      .contact-strip {
        padding: 2.75rem 0;
      }

      .contact-panel {
        padding: 1.5rem;
      }
    }

    @media (max-width: 560px) {
      .nav-inner {
        min-height: 58px;
      }

      .nav-links a {
        padding: 0.5rem 0.6rem;
        font-size: 0.86rem;
      }

      .nav-links a.hide-xs {
        display: none;
      }

      .cta-row .btn,
      .contact-actions .btn {
        width: 100%;
      }

      .studio-card {
        padding: 1.45rem;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
      .studio-card:hover,
      .btn:hover,
      .hero-media:hover img {
        transform: none;
      }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header">
    <div class="wrap nav-inner">
      <a href="/" class="brand" translate="no">RM<span>.DONESA</span></a>
      <nav class="nav-links" aria-label="Primary">
        <a href="/automation/">Automation</a>
        <a href="/3d-printing/">RM 3D</a>
        <a href="https://www.facebook.com/RMDigitalGSC/" class="hide-xs" target="_blank" rel="noopener">Facebook</a>
        <a href="https://www.facebook.com/messages/t/1223528970839245" class="nav-cta" target="_blank" rel="noopener">Message</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <h1>Network, IoT &amp; Solar Automation. Custom 3D Printing in General Santos City.</h1>
          <p class="hero-lead">
            Built and bench-tested on live hardware by <strong>Rey Maurice Donesa</strong> — MikroTik networks, zero-drop failover, solar monitoring, and functional PETG/CoreXY 3D prints for boarding houses, cafes, solar setups, and homes across GenSan.
          </p>
          <div class="cta-row">
            <a href="https://www.facebook.com/messages/t/1223528970839245" class="btn btn-primary" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.51 3.72 7.21V22l3.4-1.87c.91.25 1.87.38 2.88.38 5.52 0 10-4.14 10-9.26S17.52 2 12 2zm1.04 12.46-2.55-2.72-4.97 2.72 5.47-5.81 2.61 2.72 4.91-2.72-5.47 5.81z"/></svg>
              Message on Messenger
            </a>
            <a href="mailto:rmdonesa@gmail.com" class="btn btn-outline">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              rmdonesa@gmail.com
            </a>
          </div>
          <div class="hero-meta">
            <span><i class="dot-live" aria-hidden="true"></i> General Santos City &amp; Region XII</span>
            <span>On-site &amp; Remote</span>
            <span>Quote-Only · No Minimum</span>
          </div>
        </div>

        <div class="hero-media">
          <img
            src="assets/portfolio/rack-5u.jpg"
            width="786"
            height="1000"
            fetchpriority="high"
            alt="Custom 3D-printed 5U modular network rack with matte black faceplates, top cooling fan grille, Ethernet and USB I/O slots, switch ports, and DC power distribution"
          >
        </div>
      </div>
    </section>

    <section class="workshops" id="workshops">
      <div class="wrap">
        <div class="section-head">
          <h2>Two Workshops, One Engineering Bench</h2>
          <p>Choose the service you need. Both run on the same General Santos workshop — hardware automation paired with in-house CAD and PETG enclosure fabrication.</p>
        </div>

        <div class="studio-grid">
          <a href="/automation/" class="studio-card">
            <div class="studio-card-top">
              <div class="studio-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="6" rx="1.5"/><rect x="2" y="15" width="20" height="6" rx="1.5"/><path d="M6 6h.01M6 18h.01M12 9v6"/></svg>
              </div>
              <span class="studio-route">/automation/</span>
            </div>
            <h3>Systems, Network, IoT &amp; Solar Automation</h3>
            <p>MikroTik routers, multi-WAN failover, offline-first local controls, and solar inverter monitoring built for boarding houses, cafes, solar setups, and homes.</p>
            <ul class="studio-list">
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                MikroTik CAKE tuning, captive hotspots &amp; zero-idle failover
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                Solar inverter active cooling, 24V LiFePO4 DC UPS &amp; LAN relays
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                4 live 24/7 production builds with interactive simulators
              </li>
            </ul>
            <span class="studio-go">
              Explore Automation Portfolio
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </span>
          </a>

          <a href="/3d-printing/" class="studio-card">
            <div class="studio-card-top">
              <div class="studio-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="m3 7 9 5 9-5"/><path d="M12 22V12"/></svg>
              </div>
              <span class="studio-route">/3d-printing/</span>
            </div>
            <h3>RM 3D — Printing &amp; Rapid Prototyping</h3>
            <p>Functional PETG electronics enclosures, custom replacement brackets, multi-color paddle or bag tags, and short-run batches printed on enclosed CoreXY machines.</p>
            <ul class="studio-list">
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                Active-dried engineering PETG, crisp PLA &amp; flexible TPU
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                Accepts .STEP, .STL, .3MF, MakerWorld links or part photos
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                Maxim / Lalamove in GenSan, mall meetups &amp; J&amp;T nationwide
              </li>
            </ul>
            <span class="studio-go">
              Explore RM 3D Workshop
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </span>
          </a>
        </div>
      </div>
    </section>

    <section class="contact-strip">
      <div class="wrap">
        <div class="contact-panel">
          <div class="contact-copy">
            <h2>Ready for a Quote or Site Look in GenSan?</h2>
            <p>Send a photo of your rack or broken part, your router setup, or an STL link. Quote-only — fast reply on Messenger or email.</p>
          </div>
          <div class="contact-actions">
            <a href="https://www.facebook.com/messages/t/1223528970839245" class="btn btn-primary" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.51 3.72 7.21V22l3.4-1.87c.91.25 1.87.38 2.88.38 5.52 0 10-4.14 10-9.26S17.52 2 12 2zm1.04 12.46-2.55-2.72-4.97 2.72 5.47-5.81 2.61 2.72 4.91-2.72-5.47 5.81z"/></svg>
              Message on Messenger
            </a>
            <a href="https://www.facebook.com/RMDigitalGSC/" class="btn btn-outline" target="_blank" rel="noopener">
              RM Digital GSC
            </a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap footer-inner">
      <p>&copy; <?php echo $year; ?> Rey Maurice Donesa · General Santos City, Philippines. Self-hosted on local hardware.</p>
      <div class="footer-links">
        <a href="/automation/">Automation</a>
        <a href="/3d-printing/">RM 3D</a>
        <a href="https://www.facebook.com/RMDigitalGSC/" target="_blank" rel="noopener">Facebook</a>
        <a href="https://github.com/RMDonesa" target="_blank" rel="noopener">GitHub</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>
  </footer>
</body>
</html>
