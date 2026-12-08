/* Humanized FAQ knowledge base for rmdonesa.com client widget */
window.RM_CHAT_KB = {
  messengerBase: 'https://m.me/RMDigitalGSC',

  greetings: {
    '3d-printing': {
      text: [
        "Hey there! Looking to get a part printed or prototyped?",
        "I can help with filament choices (PETG, PLA, TPU), file formats, delivery around GenSan or nationwide, and how quotes work."
      ],
      chips: ['print-materials', 'print-files', 'print-delivery', 'pricing']
    },
    automation: {
      text: [
        "Hey! Welcome to Rey's workshop desk.",
        "Ask me anything about MikroTik failover, solar inverter cooling, offline-first IoT relays, or custom 3D-printed racks and enclosures."
      ],
      chips: ['solar', 'mikrotik', 'iot', 'pricing']
    },
    quote: {
      text: [
        "Need a quick answer before sending your quote?",
        "Tap a topic below or type your question—I can cover scope, location, file formats, or what details help speed up an estimate."
      ],
      chips: ['pricing', 'location', 'hardware', 'contact']
    },
    default: {
      text: [
        "Hey! Welcome to Rey Maurice Donesa's studio desk.",
        "Whether you need dependable solar/IoT automation, a MikroTik setup, or functional 3D printing in GenSan, tap a topic below or ask away."
      ],
      chips: ['services', 'pricing', 'location', 'print-materials']
    }
  },

  topics: [
    {
      id: 'services',
      label: 'What services do you offer?',
      service: 'other',
      keywords: ['service', 'services', 'offer', 'what do you do', 'capabilities', 'ano', 'gagawa', 'what can you do'],
      answer: [
        "Rey runs two hands-on workshops out of General Santos City—both built and tested on live 24/7 bench hardware:",
        "<ul><li><strong>Solar Automation:</strong> Inverter & LiFePO4 dashboards, auto cooling fans, battery-aware shutdowns, and direct-DC UPS racks.</li><li><strong>MikroTik & Networking:</strong> Multi-WAN failover, anti-bufferbloat tuning (CAKE/FQ-CoDel), JuanFi/voucher hotspots, and WireGuard VPNs.</li><li><strong>Offline-First IoT:</strong> Local Tuya LAN relays, ESP32/Orange Pi controllers, gate strikes, smart irrigation, and emergency sirens.</li><li><strong>RM 3D Printing:</strong> Functional PETG, PLA, and TPU parts, custom enclosures, modular racks, and short-run batch prints.</li></ul>"
      ],
      links: [
        { label: 'Explore Services', href: '/services/' },
        { label: 'Request a Quote →', href: '/quote/', primary: true }
      ],
      followups: ['pricing', 'location', 'about']
    },
    {
      id: 'pricing',
      label: 'Pricing & how quotes work',
      service: 'other',
      keywords: ['price', 'pricing', 'cost', 'rate', 'rates', 'how much', 'magkano', 'presyo', 'quote', 'estimate', 'budget', 'minimum', 'moq', 'bayad', 'fee'],
      answer: [
        "Everything is <strong>quote-only</strong> because no two setups or 3D parts are the same—and there's <strong>no minimum order</strong> for 3D prints (even a single bracket or prototype is fine).",
        "Estimates are free. To get a fast, accurate quote, just share what you're trying to solve, your location (on-site vs. remote), and any model numbers or STL/STEP files if it's a print."
      ],
      links: [
        { label: 'Request a Free Quote →', href: '/quote/', primary: true },
        { label: 'Message on Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['location', 'hardware', 'print-files']
    },
    {
      id: 'location',
      label: 'Location, on-site & remote',
      service: 'other',
      keywords: ['location', 'where', 'gensan', 'general santos', 'polomolok', 'koronadal', 'alabel', 'region 12', 'region xii', 'soccsksargen', 'mindanao', 'davao', 'manila', 'remote', 'online', 'onsite', 'on-site', 'visit', 'saan', 'taga'],
      answer: [
        "Rey is based in <strong>General Santos City, South Cotabato</strong>.",
        "<ul><li><strong>On-site work:</strong> GenSan, Polomolok, Koronadal, Alabel, and nearby Region XII areas (homes, boarding houses, cafes, solar setups).</li><li><strong>Remote work (PH & worldwide):</strong> MikroTik RouterOS scripting, multi-WAN failover, WireGuard VPNs, and custom Docker/Flask dashboards.</li><li><strong>3D printing:</strong> Maxim/Lalamove or mall meetups in GenSan, plus J&T Express / LBC shipping nationwide.</li></ul>"
      ],
      links: [
        { label: 'Request a Quote →', href: '/quote/', primary: true }
      ],
      followups: ['pricing', 'print-delivery', 'contact']
    },
    {
      id: 'solar',
      label: 'Solar monitoring & cooling',
      service: 'solar',
      keywords: ['solar', 'inverter', 'goodwe', 'lifepo4', 'battery', 'bms', 'cooling', 'fan', 'fans', 'heat', 'temperature', 'ups', 'brownout', 'outage', 'power', 'direct dc', 'dc ups', 'blackout'],
      answer: [
        "If your inverter runs hot in GenSan heat or you want proper telemetry without cloud lock-in, Rey builds:",
        "<ul><li><strong>Auto Inverter Cooling:</strong> Polls inverter temps (like GoodWe) on an Orange Pi and kicks fans on at 50°C—cutting peak core temps by ~15°C on his own bench.</li><li><strong>Battery-Aware Rules:</strong> Safe NAS/server shutdowns when battery voltage or SOC drops, plus Pushover/voice alerts.</li><li><strong>Direct-DC LiFePO4 UPS:</strong> 24V bus via ideal diodes (<1ms transfer, 10+ hrs rack runtime) so routers never reboot during brownouts.</li></ul>"
      ],
      links: [
        { label: 'Solar Automation Details', href: '/services/solar-automation/' },
        { label: 'Get a Solar Quote →', href: '/quote/?service=solar', primary: true }
      ],
      followups: ['hardware', 'pricing', 'iot']
    },
    {
      id: 'mikrotik',
      label: 'MikroTik, failover & Wi-Fi',
      service: 'mikrotik',
      keywords: ['mikrotik', 'router', 'routeros', 'failover', 'multi-wan', 'multiwan', 'dual wan', 'pldt', 'converge', 'dito', 'starlink', 'isp', 'internet', 'lag', 'ping', 'bufferbloat', 'cake', 'fq-codel', 'hotspot', 'juanfi', 'pisowifi', 'voucher', 'boarding house', 'cafe', 'vpn', 'wireguard', 'tailscale', 'winbox'],
      answer: [
        "Rey engineers clean, reliable MikroTik networks—both on-site in Region XII and remotely anywhere:",
        "<ul><li><strong>Zero-Idle Multi-WAN Failover:</strong> Automatically switches to backup fiber/LTE in under 15s—and can even keep backup modems powered off via LAN relays until needed (0W standby).</li><li><strong>Bufferbloat & QoS:</strong> CAKE / FQ-CoDel tuning so video calls and gaming stay smooth even on busy networks.</li><li><strong>Hotspots & Remote Access:</strong> Custom JuanFi/voucher portals for boarding houses or cafes, WireGuard/Tailscale VPNs, and 1-click web panels so you don't need Winbox.</li></ul>"
      ],
      links: [
        { label: 'MikroTik Service Page', href: '/services/mikrotik-network/' },
        { label: 'Get a Network Quote →', href: '/quote/?service=mikrotik', primary: true }
      ],
      followups: ['location', 'hardware', 'pricing']
    },
    {
      id: 'iot',
      label: 'Offline IoT, relays & alerts',
      service: 'iot',
      keywords: ['iot', 'smart', 'tuya', 'local', 'offline', 'relay', 'relays', 'esp32', 'esp8266', 'orange pi', 'orangepi', 'gpio', 'cctv', 'rtsp', 'gate', 'lock', 'solenoid', 'irrigation', 'valve', 'siren', 'earthquake', 'alarm', 'alert', 'dashboard', 'home automation'],
      answer: [
        "Most smart gadgets break the moment your internet drops. Rey builds <strong>offline-first</strong> controls that run right on your local LAN:",
        "<ul><li><strong>Local Relays & Microcontrollers:</strong> Tuya Local LAN (Port 6668), ESP32/ESP8266, and Orange Pi Zero 3 with optocoupled GPIO relays.</li><li><strong>Practical Facility Controls:</strong> CCTV-coupled dashboard switches, 12V/24V DC solenoid gate locks, automated irrigation valves, and <2s earthquake siren + voice announcers.</li><li><strong>Custom Enclosures:</strong> Every board and relay can be housed in a custom-fit PETG case or 3D-printed rack tray.</li></ul>"
      ],
      links: [
        { label: 'IoT Automation Details', href: '/services/iot-automation/' },
        { label: 'Get an IoT Quote →', href: '/quote/?service=iot', primary: true }
      ],
      followups: ['solar', 'print-materials', 'pricing']
    },
    {
      id: 'print-materials',
      label: '3D print materials (PETG/PLA/TPU)',
      service: '3d-printing',
      keywords: ['3d', 'print', 'printing', 'filament', 'material', 'materials', 'petg', 'pla', 'tpu', 'abs', 'heat', 'outdoor', 'car', 'strong', 'flexible', 'multicolor', 'multi-color', 'color', 'enclosure', 'rack', 'case', 'bracket', 'gear', 'pickleball', 'paddle', 'tag', 'tags', 'drone', 'keychain', 'batch'],
      answer: [
        "RM 3D runs Klipper-tuned CoreXY and multi-color printers with actively dried filament (humidity-controlled workshop). Here's the quick guide:",
        "<ul><li><strong>PETG (Workshop Favorite):</strong> Tough, UV-stable, handles up to ~75°C—ideal for GenSan heat, electronics enclosures, rack trays, and outdoor/car parts.</li><li><strong>PLA:</strong> Crisp 0.12mm detail for display models, prototypes, and multi-color paddle/bag tags (no glue needed).</li><li><strong>TPU (95A):</strong> Flexible rubber-like material for bumpers, vibration-damping feet, gaskets, and drone mounts.</li></ul>"
      ],
      links: [
        { label: 'See RM 3D Workshop', href: '/3d-printing/' },
        { label: 'Request a 3D Print Quote →', href: '/quote/?service=3d-printing', primary: true }
      ],
      followups: ['print-files', 'print-delivery', 'pricing']
    },
    {
      id: 'print-files',
      label: 'File formats & custom CAD',
      service: '3d-printing',
      keywords: ['file', 'files', 'stl', 'step', '3mf', 'obj', 'cad', 'design', 'model', 'modeling', 'custom cad', 'custom design', 'makerworld', 'printables', 'thingiverse', 'link', 'no file', 'broken part', 'replacement', 'measure'],
      answer: [
        "Already have a file? You can send <strong>.STL, .STEP, .3MF, or .OBJ</strong>—or simply paste a link from <strong>MakerWorld, Printables, or Thingiverse</strong>.",
        "No 3D file yet? No problem. Rey does custom CAD modeling for functional replacement parts, electronics enclosures (Orange Pi, ESP32, relays), rack mounts, and personalized multi-color tags. Just send photos and basic dimensions."
      ],
      links: [
        { label: 'Send File or Idea →', href: '/quote/?service=3d-printing', primary: true },
        { label: 'Send via Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['print-materials', 'print-delivery', 'pricing']
    },
    {
      id: 'print-delivery',
      label: '3D print delivery & turnaround',
      service: '3d-printing',
      keywords: ['delivery', 'deliver', 'shipping', 'ship', 'courier', 'maxim', 'lalamove', 'meetup', 'meet up', 'pickup', 'pick up', 'mall', 'j&t', 'jnt', 'lbc', 'turnaround', 'lead time', 'how long', 'days', 'gaano katagal', 'rush', 'batch'],
      answer: [
        "RM 3D is a home-based technical workshop in GenSan (no walk-in retail counter), with flexible handoff options:",
        "<ul><li><strong>In GenSan:</strong> On-demand courier via Maxim or Lalamove, or scheduled mall/landmark meetups.</li><li><strong>Nationwide PH:</strong> Shipped packed and protected via J&T Express or LBC.</li><li><strong>Turnaround:</strong> Depends on print time, drying/prep, and quantity (1 prototype to 10–100+ short-run batches). Rey gives you a realistic ETA right with your quote.</li></ul>"
      ],
      links: [
        { label: 'Request a 3D Print Quote →', href: '/quote/?service=3d-printing', primary: true }
      ],
      followups: ['print-materials', 'print-files', 'pricing']
    },
    {
      id: 'hardware',
      label: 'Existing hardware & support',
      service: 'other',
      keywords: ['hardware', 'existing', 'buy', 'parts', 'supply', 'provide', 'warranty', 'support', 'maintenance', 'after', 'documentation', 'handover', 'lock-in', 'own'],
      answer: [
        "Rey can work with <strong>hardware you already own</strong> (your current MikroTik, solar inverter, CCTV, or Tuya devices) or recommend exact parts to buy so nothing is overspecced.",
        "Everything is built to be practical after handoff—clean local web dashboards instead of raw terminal commands, plus remote support whenever you need tweaks or expansions later."
      ],
      links: [
        { label: 'See Real Build Logs', href: '/builds/' },
        { label: 'Request a Quote →', href: '/quote/', primary: true }
      ],
      followups: ['services', 'location', 'about']
    },
    {
      id: 'about',
      label: 'Who is Rey? (Credentials & proof)',
      service: 'other',
      keywords: ['who', 'rey', 'donesa', 'about', 'engineer', 'ece', 'licensed', 'credential', 'experience', 'portfolio', 'proof', 'github', 'trust', 'legit', 'real', 'builds'],
      answer: [
        "<strong>Rey Maurice Donesa</strong> is a <strong>Licensed Electronics Engineer (ECE)</strong> based in General Santos City.",
        "Rather than stock mockups, every system on this site—from the 5U 3D-printed network rack to the solar inverter cooling loop and DC UPS—runs 24/7 on his own live bench hardware, with build logs and open-source repos you can inspect directly."
      ],
      links: [
        { label: 'Read Build Logs', href: '/builds/' },
        { label: 'GitHub', href: 'https://github.com/RMDonesa', external: true }
      ],
      followups: ['services', 'contact', 'pricing']
    },
    {
      id: 'contact',
      label: 'How to contact Rey directly',
      service: 'other',
      keywords: ['contact', 'reach', 'talk', 'human', 'person', 'call', 'sms', 'email', 'messenger', 'facebook', 'fb', 'chat', 'message', 'inquire', 'inquiry'],
      answer: [
        "Ready to talk directly with Rey? Pick whichever channel is easiest for you:",
        "<ul><li><strong>Quote Form (Best for projects):</strong> Choose SMS/Call, Email, or Messenger reply right on the form.</li><li><strong>Facebook Messenger:</strong> Fast for 3D print files, photos, and quick local GenSan questions.</li><li><strong>Email:</strong> Listed at the bottom of the Quote page for detailed specs or remote projects.</li></ul>"
      ],
      links: [
        { label: 'Open Quote Form →', href: '/quote/', primary: true },
        { label: 'Facebook Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['pricing', 'location']
    }
  ]
};
