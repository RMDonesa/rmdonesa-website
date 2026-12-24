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
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <meta name="theme-color" content="#090d16">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable site summary">
  <link rel="canonical" href="https://rmdonesa.com/">
  <link rel="me" href="https://github.com/RMDonesa">

  <!-- OpenGraph / Social Preview -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://rmdonesa.com/">
  <meta property="og:title" content="Rey Maurice Donesa | Automation &amp; 3D Printing in General Santos City">
  <meta property="og:description" content="MikroTik network engineering, offline-first IoT and solar automation, plus custom PETG and multi-color CoreXY 3D printing in GenSan.">
  <meta property="og:site_name" content="Rey Maurice Donesa">
  <meta property="og:locale" content="en_PH">
  <meta property="og:image" content="https://rmdonesa.com/assets/og/home.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Rey Maurice Donesa studio card: automation and custom 3D printing in General Santos City">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Rey Maurice Donesa | Automation &amp; 3D Printing in General Santos City">
  <meta name="twitter:description" content="MikroTik network engineering, offline-first IoT and solar automation, plus custom PETG and multi-color CoreXY 3D printing in GenSan.">
  <meta name="twitter:image" content="https://rmdonesa.com/assets/og/home.jpg">
  <meta name="twitter:image:alt" content="Rey Maurice Donesa studio card: automation and custom 3D printing in General Santos City">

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
        "jobTitle": "Licensed Electronics Engineer (ECE), Systems & Automation Specialist",
        "hasCredential": {
          "@type": "EducationalOccupationalCredential",
          "name": "Licensed Electronics Engineer (ECE)",
          "credentialCategory": "Professional License",
          "recognizedBy": {
            "@type": "Organization",
            "name": "Professional Regulation Commission (PRC), Philippines"
          }
        },
        "knowsAbout": ["Electronics Engineering", "Systems Engineering", "MikroTik Networking", "IoT Automation", "Solar Automation", "Self-Hosted Infrastructure", "3D Printing Prototyping"],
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
        "name": "RM Digital GSC by Rey Maurice Donesa",
        "url": "https://rmdonesa.com/",
        "image": "https://rmdonesa.com/assets/portfolio/rack-5u.jpg",
        "email": "rmdonesa@gmail.com",
        "founder": { "@id": "https://rmdonesa.com/#person" },
        "knowsAbout": ["Systems Engineering", "MikroTik Networking", "IoT Automation", "Solar Automation", "Self-Hosted Infrastructure", "3D Printing Prototyping"],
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

  <link rel="stylesheet" href="assets/portfolio/studio.css">
  <link rel="stylesheet" href="/assets/portfolio/demos.css?v=356950f5">
  <style>
    /* Homepage-specific layout */
    .hero {
      padding: 4rem 0;
      margin-bottom: 0;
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
      font-size: clamp(2.15rem, 4vw, 3.25rem);
      line-height: 1.12;
      margin-bottom: 1.35rem;
    }

    .hero-lead {
      font-size: 1.08rem;
      color: var(--text-muted);
      max-width: 58ch;
      margin-bottom: 2rem;
    }

    .hero-lead strong { color: var(--text); font-weight: 600; }
    .cta-row { margin-bottom: 2rem; }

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

    .hero-meta span { display: inline-flex; align-items: center; gap: 0.45rem; }
    .dot-live { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); flex: none; }

    .hero-media {
      border-radius: var(--radius-lg);
      overflow: hidden;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      aspect-ratio: 4 / 4.8;
    }

    .hero-media img {
      width: 100%; height: 100%; object-fit: cover; object-position: center;
      display: block; transition: transform 0.5s var(--ease-out);
    }
    .hero-media:hover img { transform: scale(1.025); }

    .workshops { padding: 4.5rem 0; margin-bottom: 0; border-bottom: 1px solid var(--border); }
    .workshops .section-head p a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
    .workshops .section-head p a:hover { color: #fff; }
    .studio-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; }

    .studio-card {
      display: flex; flex-direction: column;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 2rem;
      transition: border-color 0.25s ease, transform 0.25s var(--ease-out), background-color 0.25s ease;
    }
    .studio-card:hover { border-color: var(--accent); background: var(--surface-elevated); transform: translateY(-2px); }

    .studio-card-top { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.25rem; }
    .studio-icon {
      width: 44px; height: 44px; border-radius: 10px;
      background: var(--accent-soft); border: 1px solid rgba(56, 189, 248, 0.28);
      color: var(--accent); display: grid; place-items: center; flex: none;
    }
    .studio-icon svg { width: 22px; height: 22px; }
    .studio-route { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); }

    .studio-card h3 { font-size: 1.45rem; font-weight: 700; letter-spacing: -0.015em; color: #fff; margin-bottom: 0.7rem; }
    .studio-card > p { color: var(--text-muted); font-size: 0.96rem; margin-bottom: 1.4rem; }

    .studio-list {
      list-style: none; display: grid; gap: 0.55rem;
      padding-top: 1.25rem; margin-bottom: 1.75rem;
      border-top: 1px solid var(--border); font-size: 0.9rem; color: #cbd5e1;
    }
    .studio-list li { display: flex; align-items: flex-start; gap: 0.55rem; }
    .studio-list svg { width: 16px; height: 16px; color: var(--accent); margin-top: 0.25rem; flex: none; }

    .studio-go {
      margin-top: auto; display: inline-flex; align-items: center; gap: 0.45rem;
      font-family: var(--font-mono); font-size: 0.88rem; font-weight: 600; color: var(--accent);
    }
    .studio-go svg { width: 16px; height: 16px; transition: transform 0.2s var(--ease-out); }
    .studio-card:hover .studio-go svg { transform: translateX(4px); }

    .demos { padding: 4rem 0; margin-bottom: 0; border-bottom: 1px solid var(--border); }

    .proof { padding: 3rem 0; border-bottom: 1px solid var(--border); }
    .proof-title { font-family: var(--font-mono); font-size: 0.8rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 1.25rem; }
    .proof-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
    .proof-item { display: flex; flex-direction: column; gap: 0.35rem; padding: 1.1rem 1.2rem; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); transition: border-color 0.2s ease; }
    .proof-item:hover { border-color: var(--accent); }
    .proof-item strong { font-family: var(--font-mono); font-size: 1.75rem; font-weight: 700; color: #fff; line-height: 1.1; }
    .proof-item span { font-size: 0.88rem; color: var(--text-muted); }
    .proof-note { margin-top: 1rem; font-size: 0.85rem; color: var(--text-muted); }
    .proof-note a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }

    .closing { padding: 3.5rem 0 4rem; border-top: 1px solid var(--border); text-align: center; }
    .closing-line { font-size: 1.15rem; color: var(--text-muted); }
    .closing-line a { color: var(--accent); font-weight: 600; white-space: nowrap; text-decoration: underline; text-underline-offset: 4px; }
    .closing-line a span { display: inline-block; transition: transform 0.2s var(--ease-out); }
    .closing-line a:hover span { transform: translateX(4px); }

    @media (max-width: 860px) {
      .hero { padding: 2.5rem 0 3rem; }
      .hero-grid { grid-template-columns: 1fr; gap: 2rem; }
      .hero-media { aspect-ratio: 4 / 3.4; }
      .studio-grid { grid-template-columns: 1fr; }
      .proof-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .demos, .workshops { padding: 3rem 0; }
      .closing { padding: 2.5rem 0 3rem; }
    }
    @media (max-width: 560px) {
      .studio-card { padding: 1.45rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .studio-card:hover, .hero-media:hover img { transform: none; }
    }
  </style>
  <link rel="stylesheet" href="/assets/portfolio/chat-widget.css?v=1475961e" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="/assets/portfolio/chat-widget.css?v=1475961e"></noscript>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header">
    <div class="wrap nav-inner">
      <a href="/" class="brand" translate="no">RM<span>.DONESA</span></a>
      <nav class="nav-links" aria-label="Primary">
        <a href="/services/" class="hide-xs">Services</a>
        <a href="/automation/">Automation</a>
        <a href="/3d-printing/">RM 3D</a>
        <a href="/demos/" class="hide-xs">Demos</a>
        <a href="/builds/" class="hide-xs">Builds</a>
        <a href="/quote/" class="nav-cta">Quote</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <h1>Network, Solar &amp; IoT Systems That Watch Themselves and Act on Their Own</h1>
          <p class="hero-lead">
            Your network, solar and smart devices should tell you what's going on and handle the routine problems by themselves: moving to a backup line, cooling a hot inverter, switching off what was left on.
          </p>
          <div class="cta-row">
            <a href="/quote/" class="btn btn-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              Request a Quote
            </a>
            <a href="/demos/" class="btn btn-outline">
              Try the Demos
            </a>
            <a href="mailto:rmdonesa@gmail.com" class="btn btn-outline">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              rmdonesa@gmail.com
            </a>
          </div>
          <div class="hero-meta">
            <span><i class="dot-live" aria-hidden="true"></i> General Santos City &amp; Region XII</span>
            <span>Licensed ECE</span>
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

    <section class="demos" aria-labelledby="demos-title">
      <div class="wrap">
        <div class="section-head">
          <h2 id="demos-title">Try it before you ask for a quote</h2>
          <p>Three systems homes, boarding houses and hotels can use. Open one and press the buttons. They run on sample data.</p>
        </div>
        <div class="demo-cards">
          <a class="demo-card" href="/demos/#solar">
            <div class="demo-peek" aria-hidden="true">
              <div class="row start"><span class="big">87%</span><span>of clean output</span></div>
              <div><i class="dot is-warn"></i><b>Cleaning suggested</b></div>
            </div>
            <h3>Is my solar still giving what it should?</h3>
            <p>A dashboard for panel health, brownout alerts on your phone, and fans that cool the inverter by themselves.</p>
            <span class="demo-go">Try the solar dashboard</span>
          </a>
          <a class="demo-card" href="/demos/#internet">
            <div class="demo-peek" aria-hidden="true">
              <div class="row"><span><i class="dot is-fault"></i><b>Main fiber</b></span><span>Down</span></div>
              <div class="row"><span><i class="dot is-ok"></i><b>Backup 5G</b></span><span>Everyone is online</span></div>
            </div>
            <h3>What happens when the fiber goes down?</h3>
            <p>The router moves everyone to a backup line, then back again when the fiber returns.</p>
            <span class="demo-go">Cut the fiber and see</span>
          </a>
          <a class="demo-card" href="/demos/#hotspot">
            <div class="demo-peek" aria-hidden="true">
              <div class="row"><span class="code">K7M4XP</span><span>30 days</span></div>
              <div class="row"><span>Room 1: video call</span><span>Smooth</span></div>
              <div class="bar is-ok"><i style="width:72%"></i></div>
            </div>
            <h3>How do guests get on my Wi-Fi?</h3>
            <p>Vouchers for boarding houses, hotels and cafes. Every room gets a fair speed, and calls stay clear while someone downloads.</p>
            <span class="demo-go">Make a sample voucher</span>
          </a>
        </div>
      </div>
    </section>

    <section class="proof" aria-labelledby="proof-title">
      <div class="wrap">
        <h2 id="proof-title" class="proof-title">Measured on my own builds</h2>
        <div class="proof-grid">
          <a class="proof-item" href="/builds/dc-ups-network-rack/"><strong>&lt;1 ms</strong><span>switch to battery in a power cut, with zero reboots</span></a>
          <a class="proof-item" href="/builds/multi-wan-failover/"><strong>&lt;15 s</strong><span>to catch a dead fiber line and move to backup</span></a>
          <a class="proof-item" href="/builds/solar-inverter-cooling-dashboard/"><strong>15°C</strong><span>lower peak inverter temperature with LAN-triggered fans</span></a>
          <a class="proof-item" href="/builds/earthquake-siren-alerts/"><strong>&lt;2 s</strong><span>from emergency broadcast to siren</span></a>
        </div>
        <p class="proof-note">Your numbers will depend on your site, load and setup. <a href="/builds/">Read the build logs</a> to see how each one was measured.</p>
      </div>
    </section>

    <section class="workshops" id="workshops">
      <div class="wrap">
        <div class="section-head">
          <h2>Two Workshops, One Engineering Bench</h2>
          <p>Choose the service you need, or <a href="/services/">view all services</a>. Both come out of the same workshop in General Santos, so the automation hardware and the 3D-printed PETG enclosures are designed together.</p>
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
            <h3>RM 3D: Printing &amp; Rapid Prototyping</h3>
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

    <section class="closing" aria-label="Get in touch">
      <div class="wrap">
        <p class="closing-line">Have a setup in mind? <a href="/quote/">Request a free quote <span aria-hidden="true">&rarr;</span></a></p>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap footer-inner">
      <p>&copy; <?php echo $year; ?> Rey Maurice Donesa · General Santos City, Philippines. Self-hosted on local hardware.</p>
      <div class="footer-links">
        <a href="/services/">Services</a>
        <a href="/automation/">Automation</a>
        <a href="/services/mikrotik-network/">MikroTik</a>
        <a href="/services/solar-automation/">Solar</a>
        <a href="/services/iot-automation/">IoT</a>
        <a href="/demos/">Demos</a>
        <a href="/builds/">Builds</a>
        <a href="/3d-printing/">RM 3D</a>
        <a href="/quote/">Quote</a>
        <a href="/privacy/">Privacy</a>
        <a href="https://www.facebook.com/RMDigitalGSC/" target="_blank" rel="noopener">Facebook</a>
        <a href="https://github.com/RMDonesa" target="_blank" rel="me noopener">GitHub</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>
  </footer>
  <script src="/assets/portfolio/chat-kb.js?v=78252df8" defer></script>
  <script src="/assets/portfolio/chat-widget.js?v=01eaffc2" defer></script>
</body>
</html>
