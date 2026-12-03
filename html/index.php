<?php
$peeking_memes = ['👀', '🫣', '🤨', '👁️👄👁️', '🐱', '🦖', '👺', '🤡'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rey Maurice Donesa | Personal Hub</title>
    <meta name="description" content="Personal portal, systems engineering, and network automation portfolio of Rey Maurice Donesa.">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="https://rmdonesa.com/">

    <!-- JSON-LD Entity Graph for Root Domain Trust -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Rey Maurice Donesa",
      "alternateName": ["RMDonesa", "R_M_Don"],
      "url": "https://rmdonesa.com/",
      "description": "Personal portal and systems automation portfolio of Rey Maurice Donesa."
    }
    </script>

    <style>
        body {
            margin: 0;
            overflow: hidden;
            background: #000;
            color: #fff;
            font-family: 'Impact', 'Arial Black', sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            user-select: none;
            position: relative;
        }

        /* Fullscreen background video container */
        .video-bg-container {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: 1;
            overflow: hidden;
            pointer-events: none;
        }

        /* Scale and center to hide YouTube player borders */
        .video-bg-container iframe {
            position: absolute;
            top: 50%;
            left: 50%;
            width: 100vw;
            height: 56.25vw; /* 16:9 ratio */
            min-height: 100vh;
            min-width: 177.77vh; /* 16:9 ratio */
            transform: translate(-50%, -50%) scale(1.15);
            border: none;
            opacity: 0.75;
        }

        /* Dark overlay gradient for caption legibility */
        .video-dark-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: radial-gradient(circle, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.85) 100%);
            z-index: 2;
            pointer-events: none;
        }

        h1.center-text {
            position: relative;
            margin: 0;
            font-size: 5vw;
            font-weight: normal;
            text-transform: uppercase;
            letter-spacing: 2px;
            z-index: 10;
            text-shadow: 0px 5px 25px rgba(0, 0, 0, 0.95);
            text-align: center;
        }

        .peeker {
            position: absolute;
            font-size: 8rem;
            z-index: 20;
            filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.8));
        }

        /* Subtle, crawler-friendly footer */
        footer {
            position: absolute;
            bottom: 12px;
            font-size: 0.75rem;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #475569;
            z-index: 15;
            letter-spacing: 0.5px;
            user-select: text;
        }

        footer a {
            color: #64748b;
            text-decoration: none;
            transition: color 0.2s ease;
        }

        footer a:hover {
            color: #94a3b8;
            text-decoration: underline;
        }
    </style>
</head>
<body>

    <!-- Background YouTube Video Loop -->
    <div class="video-bg-container">
        <iframe 
            src="https://www.youtube.com/embed/nm49zzgw3UI?autoplay=1&mute=1&controls=0&loop=1&playlist=nm49zzgw3UI&showinfo=0&rel=0&iv_load_policy=3&disablekb=1&playsinline=1" 
            allow="autoplay; encrypted-media" 
            tabindex="-1">
        </iframe>
    </div>

    <!-- Darkening Tint -->
    <div class="video-dark-overlay"></div>

    <h1 class="center-text">Are you lost?</h1>

        <footer>
        <span>&copy; <?php echo date("Y"); ?> Rey Maurice Donesa</span> • 
        <a href="/automation/">Network &amp; IoT Automation (GenSan)</a> • 
        <a href="/3d-printing/">3D Printing Workshop</a>
    </footer>

    <script>
        const edges = ['bottom', 'top', 'left', 'right'];
        const emojis = <?php echo json_encode($peeking_memes); ?>; 

        function spawnSinglePeeker() {
            const el = document.createElement('div');
            el.className = 'peeker';
            el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
            document.body.appendChild(el);

            const edge = edges[Math.floor(Math.random() * edges.length)];
            
            // 1. Initial hidden position
            el.style.transition = 'none';
            if (edge === 'bottom') {
                el.style.bottom = '-200px'; el.style.left = Math.random() * 80 + 10 + '%';
            } else if (edge === 'top') {
                el.style.top = '-200px'; el.style.left = Math.random() * 80 + 10 + '%'; el.style.transform = 'rotate(180deg)';
            } else if (edge === 'left') {
                el.style.left = '-200px'; el.style.top = Math.random() * 80 + 10 + '%'; el.style.transform = 'rotate(90deg)';
            } else if (edge === 'right') {
                el.style.right = '-200px'; el.style.top = Math.random() * 80 + 10 + '%'; el.style.transform = 'rotate(-90deg)';
            }

            void el.offsetWidth;

            // 2. Spring pop-in
            el.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            if (edge === 'bottom') el.style.bottom = '-10px';
            if (edge === 'top') el.style.top = '-10px';
            if (edge === 'left') el.style.left = '-10px';
            if (edge === 'right') el.style.right = '-10px';

            // 3. Stare then pop-out
            setTimeout(() => {
                if (edge === 'bottom') el.style.bottom = '-200px';
                if (edge === 'top') el.style.top = '-200px';
                if (edge === 'left') el.style.left = '-200px';
                if (edge === 'right') el.style.right = '-200px';
                
                setTimeout(() => { el.remove(); }, 500); 
            }, Math.random() * 700 + 800); 
        }

        function peekingLoop() {
            const howMany = Math.floor(Math.random() * 2) + 1;
            
            for (let i = 0; i < howMany; i++) {
                setTimeout(spawnSinglePeeker, i * 500);
            }

            const nextWaveDelay = Math.random() * 1200 + 300;
            setTimeout(peekingLoop, nextWaveDelay);
        }

        setTimeout(peekingLoop, 1000);
    </script>
</body>
</html>