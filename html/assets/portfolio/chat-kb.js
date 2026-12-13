/* Humanized FAQ knowledge base for rmdonesa.com */
window.RM_CHAT_KB = {
  messengerBase: 'https://m.me/RMDigitalGSC',

  greetings: {
    '3d-printing': {
      text: [
        "Hey! Looking to get a part printed or prototyped?",
        "Ask me about filament choices (PETG, PLA, TPU), file formats, GenSan or nationwide shipping, or how Rey quotes print jobs."
      ],
      chips: ['print-materials', 'print-files', 'print-delivery', 'pricing']
    },
    automation: {
      text: [
        "Hey! Welcome to Rey's workshop desk.",
        "I can answer quick questions on MikroTik failover, solar inverter cooling, offline IoT relays, or custom 3D-printed racks and cases."
      ],
      chips: ['demos', 'solar', 'mikrotik', 'pricing']
    },
    quote: {
      text: [
        "Have a quick question before you send the form?",
        "Tap a topic below or type it in. I can cover scope, location, file formats, or what details help Rey price your project faster."
      ],
      chips: ['pricing', 'location', 'hardware', 'contact']
    },
    default: {
      text: [
        "Hey! Welcome to Rey's workshop desk.",
        "Whether you need solar or IoT automation, a cleaner MikroTik setup, or functional 3D printing in GenSan, tap a topic below or just ask."
      ],
      chips: ['demos', 'services', 'pricing', 'location']
    }
  },

  topics: [
    {
      id: 'demos',
      label: 'Can I try a demo?',
      service: 'other',
      keywords: ['demo', 'demos', 'try', 'simulation', 'simulations', 'simulator', 'preview', 'show me', 'what does it look like'],
      answer: [
        "Yes, right in your browser and with sample data: a <strong>solar dashboard</strong>, <strong>backup internet</strong> that takes over when the fiber goes down, and <strong>guest Wi-Fi vouchers</strong>."
      ],
      links: [
        { label: 'Solar dashboard', href: '/demos/#solar' },
        { label: 'Backup internet', href: '/demos/#internet' },
        { label: 'Guest Wi-Fi', href: '/demos/#hotspot' }
      ],
      followups: ['solar', 'guest-wifi', 'pricing']
    },
    {
      id: 'services',
      label: 'What services do you offer?',
      service: 'other',
      keywords: ['service', 'services', 'offer', 'what do you do', 'capabilities', 'ano', 'gagawa', 'what can you do', 'projects'],
      answer: [
        "Rey runs two hands-on workshops out of General Santos City, and everything is tested on his own live 24/7 bench hardware:",
        "<ul><li><strong>Solar Automation:</strong> Inverter and LiFePO4 dashboards, auto cooling fans, battery-aware shutdowns, and direct-DC UPS racks.</li><li><strong>MikroTik &amp; Networking:</strong> Multi-WAN failover, anti-bufferbloat tuning (CAKE/FQ-CoDel), JuanFi or voucher hotspots, and WireGuard VPNs.</li><li><strong>Offline-First IoT:</strong> Local Tuya LAN relays, ESP32/Orange Pi controllers, gate locks, irrigation valves, and emergency sirens.</li><li><strong>RM 3D Printing:</strong> Functional PETG, PLA, and TPU parts, custom enclosures, modular racks, and short-run batch prints.</li></ul>"
      ],
      links: [
        { label: 'Explore services', href: '/services/' },
        { label: 'Request a quote', href: '/quote/', primary: true }
      ],
      followups: ['pricing', 'location', 'about']
    },
    {
      id: 'pricing',
      label: 'Pricing & how quotes work',
      service: 'other',
      keywords: ['price', 'pricing', 'cost', 'rate', 'rates', 'how much', 'magkano', 'presyo', 'quote', 'paquote', 'estimate', 'budget', 'minimum', 'moq', 'bayad', 'fee', 'pabili'],
      answer: [
        "Everything is <strong>quote-only</strong> since no two setups or 3D parts are the same, and there's <strong>no minimum order</strong> for 3D prints. Even a single bracket or prototype is welcome.",
        "Estimates are free. Just tell Rey what you're trying to fix or build, whether you're in Region XII or remote, and drop any model numbers or STL/STEP links if it's a print."
      ],
      links: [
        { label: 'Request a free quote', href: '/quote/', primary: true },
        { label: 'Message on Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['location', 'hardware', 'print-files']
    },
    {
      id: 'location',
      label: 'Location, on-site & remote',
      service: 'other',
      keywords: ['location', 'where', 'gensan', 'general santos', 'polomolok', 'koronadal', 'alabel', 'region 12', 'region xii', 'soccsksargen', 'mindanao', 'davao', 'manila', 'remote', 'online', 'onsite', 'on-site', 'visit', 'saan', 'taga', 'address'],
      answer: [
        "Rey is based in <strong>General Santos City, South Cotabato</strong>.",
        "<ul><li><strong>On-site work:</strong> GenSan, Polomolok, Koronadal, Alabel, and nearby Region XII areas for homes, boarding houses, cafes, and solar setups.</li><li><strong>Remote work (PH &amp; worldwide):</strong> MikroTik RouterOS scripting, multi-WAN failover, WireGuard VPNs, and self-hosted Docker/Flask dashboards.</li><li><strong>3D printing:</strong> Maxim or Lalamove delivery and mall meetups in GenSan, plus J&amp;T Express or LBC nationwide.</li></ul>"
      ],
      links: [
        { label: 'Request a quote', href: '/quote/', primary: true }
      ],
      followups: ['pricing', 'print-delivery', 'contact']
    },
    {
      id: 'solar',
      label: 'Solar monitoring & cooling',
      service: 'solar',
      keywords: ['solar', 'inverter', 'goodwe', 'lifepo4', 'battery', 'bms', 'cooling', 'fan', 'fans', 'heat', 'temperature', 'ups', 'brownout', 'outage', 'power', 'direct dc', 'dc ups', 'blackout', 'init'],
      answer: [
        "If your inverter runs hot in GenSan weather or you want clean telemetry without cloud lock-in, here's what Rey builds:",
        "<ul><li><strong>Auto Inverter Cooling:</strong> Polls inverter temps (like GoodWe) on an Orange Pi and turns fans on at 55°C, cutting peak core temps by about 15°C on his own bench.</li><li><strong>Battery-Aware Rules:</strong> Safe NAS or server shutdowns when battery voltage or SOC drops, plus brownout and fault alerts to the app you choose (Telegram, Pushover and others) or a speaker.</li><li><strong>Direct-DC LiFePO4 UPS:</strong> 24V bus with ideal diodes (&lt;1ms transfer, 10+ hrs rack runtime) so routers stay online through brownouts.</li></ul>"
      ],
      links: [
        { label: 'Solar automation details', href: '/services/solar-automation/' },
        { label: 'Get a solar quote', href: '/quote/?service=solar', primary: true }
      ],
      followups: ['inverter-compatibility', 'panel-cleaning', 'pricing']
    },
    {
      id: 'inverter-compatibility',
      label: 'Will it work with my inverter?',
      service: 'solar',
      keywords: ['compatible', 'compatibility', 'inverter', 'with my inverter', 'inverter brand', 'inverter model', 'brand', 'model', 'supported', 'other inverter', 'deye', 'growatt', 'solis', 'sungrow', 'huawei', 'srne', 'sofar', 'luxpower', 'site inspection', 'inspection', 'scan', 'scanner'],
      answer: [
        "So far the solar dashboard is tested on one inverter: Rey's own <strong>GoodWe GW8000-ES-C10</strong>. Other brands and models may give different readings, so some features may not be available.",
        "Send the <strong>brand and model</strong> (a photo of the label is enough). Rey researches it and prepares a scanner, then does a site inspection to see which data your inverter really gives before quoting."
      ],
      links: [
        { label: 'Send brand and model', href: '/quote/?service=solar', primary: true },
        { label: 'Try the Solar tab', href: '/builds/solar-inverter-cooling-dashboard/#try-it' }
      ],
      followups: ['solar', 'panel-cleaning', 'pricing']
    },
    {
      id: 'panel-cleaning',
      label: 'Do my panels need cleaning?',
      service: 'solar',
      keywords: ['clean', 'cleaning', 'dirty', 'dust', 'dusty', 'dirt', 'wash', 'panel', 'panels', 'panel health', 'solar panel', 'solar panels', 'low output', 'string', 'mppt'],
      answer: [
        "Dirt lowers output slowly, so it is easy to miss. Rey's dashboard compares clear-sky output with what your panels made when they were clean, and suggests cleaning at 10% below that.",
        "It ignores cloudy days, points to the wiring when only one string drops, and shows how much output came back after each cleaning. You can try it with sample data."
      ],
      links: [
        { label: 'Try the Solar tab', href: '/builds/solar-inverter-cooling-dashboard/#try-it' },
        { label: 'Get a solar quote', href: '/quote/?service=solar', primary: true }
      ],
      followups: ['solar', 'pricing', 'hardware']
    },
    {
      id: 'mikrotik',
      label: 'MikroTik, failover & Wi-Fi',
      service: 'mikrotik',
      keywords: ['mikrotik', 'router', 'routeros', 'failover', 'multi-wan', 'multiwan', 'dual wan', 'pldt', 'converge', 'dito', 'starlink', 'isp', 'internet', 'lag', 'ping', 'bufferbloat', 'cake', 'fq-codel', 'juanfi', 'pisowifi', 'vpn', 'wireguard', 'tailscale', 'winbox', 'wifi', 'wi-fi'],
      answer: [
        "Rey sets up reliable MikroTik networks both on-site in Region XII and remotely anywhere:",
        "<ul><li><strong>Zero-Idle Multi-WAN Failover:</strong> Switches to backup fiber or LTE in under 15 seconds, and can keep backup modems powered off over LAN relays until needed (0W standby).</li><li><strong>Bufferbloat &amp; QoS:</strong> CAKE / FQ-CoDel tuning so video calls and gaming stay smooth even when the line is busy.</li><li><strong>Hotspots &amp; Remote Access:</strong> Custom JuanFi or voucher portals for boarding houses and cafes, WireGuard/Tailscale VPNs, and simple web panels so you don't have to touch Winbox.</li></ul>"
      ],
      links: [
        { label: 'Try the backup internet demo', href: '/demos/#internet' },
        { label: 'MikroTik service page', href: '/services/mikrotik-network/' },
        { label: 'Get a network quote', href: '/quote/?service=mikrotik', primary: true }
      ],
      followups: ['guest-wifi', 'hardware', 'pricing']
    },
    {
      id: 'guest-wifi',
      label: 'Guest Wi-Fi & vouchers',
      service: 'mikrotik',
      keywords: ['hotspot', 'voucher', 'vouchers', 'guest', 'guests', 'guest wifi', 'boarding house', 'boarding', 'hotel', 'inn', 'resort', 'dorm', 'apartment', 'tenant', 'tenants', 'cafe', 'captive portal', 'login page', 'share wifi', 'wifi password'],
      answer: [
        "For boarding houses, hotels, inns and cafes, Rey sets up a MikroTik router with <strong>vouchers</strong>: each guest gets a code that ends on its own, so you never share or change a password.",
        "Every guest gets a <strong>fair speed</strong>, so one big download cannot slow down the rest. JuanFi coin vendo also works. You can make a sample voucher in the demo."
      ],
      links: [
        { label: 'Try the guest Wi-Fi demo', href: '/demos/#hotspot' },
        { label: 'Get a network quote', href: '/quote/?service=mikrotik', primary: true }
      ],
      followups: ['mikrotik', 'location', 'pricing']
    },
    {
      id: 'iot',
      label: 'Offline IoT, relays & alerts',
      service: 'iot',
      keywords: ['iot', 'smart', 'tuya', 'local', 'offline', 'relay', 'relays', 'esp32', 'esp8266', 'orange pi', 'orangepi', 'gpio', 'cctv', 'rtsp', 'gate', 'lock', 'solenoid', 'irrigation', 'valve', 'siren', 'earthquake', 'alarm', 'alert', 'dashboard', 'home automation'],
      answer: [
        "Most smart gadgets stop working the second your internet drops. Rey builds <strong>offline-first</strong> controls that stay on your local LAN:",
        "<ul><li><strong>Local Relays &amp; Microcontrollers:</strong> Tuya Local LAN (Port 6668), ESP32/ESP8266, and Orange Pi Zero 3 with optocoupled GPIO relays.</li><li><strong>Practical Facility Controls:</strong> CCTV-linked dashboard switches, 12V/24V DC solenoid gate locks, automated irrigation valves, and &lt;2s earthquake siren plus voice alerts.</li><li><strong>Custom Enclosures:</strong> Any board or relay can be fitted into a custom PETG case or 3D-printed rack tray.</li></ul>"
      ],
      links: [
        { label: 'IoT automation details', href: '/services/iot-automation/' },
        { label: 'Get an IoT quote', href: '/quote/?service=iot', primary: true }
      ],
      followups: ['solar', 'print-materials', 'pricing']
    },
    {
      id: 'print-materials',
      label: '3D print materials (PETG/PLA/TPU)',
      service: '3d-printing',
      keywords: ['3d', 'print', 'printing', 'pa-print', 'paprint', 'filament', 'material', 'materials', 'petg', 'pla', 'tpu', 'abs', 'heat', 'outdoor', 'car', 'strong', 'flexible', 'multicolor', 'multi-color', 'color', 'enclosure', 'rack', 'case', 'bracket', 'gear', 'pickleball', 'paddle', 'tag', 'tags', 'drone', 'keychain', 'batch'],
      answer: [
        "RM 3D runs Klipper-tuned CoreXY and multi-color printers with actively dried filament. Here's how to pick a material:",
        "<ul><li><strong>PETG (Workshop Favorite):</strong> Tough, UV-stable, handles up to ~75°C. Great for GenSan heat, electronics enclosures, rack trays, and outdoor or car parts.</li><li><strong>PLA:</strong> Crisp 0.12mm detail for display models, prototypes, and multi-color paddle or bag tags with no glue needed.</li><li><strong>TPU (95A):</strong> Flexible rubber-like filament for bumpers, vibration-damping feet, gaskets, and drone mounts.</li></ul>"
      ],
      links: [
        { label: 'See RM 3D workshop', href: '/3d-printing/' },
        { label: 'Request a 3D print quote', href: '/quote/?service=3d-printing', primary: true }
      ],
      followups: ['print-files', 'print-delivery', 'pricing']
    },
    {
      id: 'print-files',
      label: 'File formats & custom CAD',
      service: '3d-printing',
      keywords: ['file', 'files', 'stl', 'step', '3mf', 'obj', 'cad', 'design', 'model', 'modeling', 'custom cad', 'custom design', 'makerworld', 'printables', 'thingiverse', 'link', 'no file', 'broken part', 'replacement', 'measure'],
      answer: [
        "Already have a model? Send <strong>.STL, .STEP, .3MF, or .OBJ</strong>, or just paste a link from <strong>MakerWorld, Printables, or Thingiverse</strong>.",
        "No 3D file yet? That's totally fine. Rey does custom CAD for replacement parts, electronics cases (Orange Pi, ESP32, relays), rack mounts, and custom multi-color tags. Just share photos and rough measurements."
      ],
      links: [
        { label: 'Send file or idea', href: '/quote/?service=3d-printing', primary: true },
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
        "RM 3D is a home-based technical workshop in GenSan (no walk-in retail counter), with easy handoff options:",
        "<ul><li><strong>In GenSan:</strong> Maxim or Lalamove delivery, or scheduled mall/landmark meetups.</li><li><strong>Nationwide PH:</strong> Packed and shipped via J&amp;T Express or LBC.</li><li><strong>Turnaround:</strong> Depends on print time, drying/prep, and quantity (from 1 prototype to 10-100+ short-run batches). Rey always gives a realistic ETA with your quote.</li></ul>"
      ],
      links: [
        { label: 'Request a 3D print quote', href: '/quote/?service=3d-printing', primary: true }
      ],
      followups: ['print-materials', 'print-files', 'pricing']
    },
    {
      id: 'hardware',
      label: 'Existing hardware & support',
      service: 'other',
      keywords: ['hardware', 'existing', 'buy', 'parts', 'supply', 'provide', 'warranty', 'support', 'maintenance', 'after', 'documentation', 'handover', 'lock-in', 'own'],
      answer: [
        "Rey can work with <strong>hardware you already own</strong> (your current MikroTik, solar inverter, CCTV, or Tuya gear) or recommend exact parts to buy so you don't overspend.",
        "After handoff, you get clean local web dashboards instead of raw terminal commands, plus remote support whenever you need tweaks or upgrades later."
      ],
      links: [
        { label: 'See real build logs', href: '/builds/' },
        { label: 'Request a quote', href: '/quote/', primary: true }
      ],
      followups: ['services', 'location', 'about']
    },
    {
      id: 'about',
      label: 'Who is Rey? (Credentials & proof)',
      service: 'other',
      keywords: ['who', 'rey', 'donesa', 'about', 'engineer', 'ece', 'licensed', 'credential', 'experience', 'portfolio', 'proof', 'github', 'trust', 'legit', 'real', 'builds'],
      answer: [
        "<strong>Rey</strong> is a <strong>Licensed Electronics Engineer (ECE)</strong> based in General Santos City.",
        "Instead of stock mockups, every system on this site (the 5U 3D-printed network rack, the solar inverter cooling loop, and the DC UPS) runs 24/7 on his own live bench hardware, with build logs and open-source repos you can check out yourself."
      ],
      links: [
        { label: 'Read build logs', href: '/builds/' },
        { label: 'Portfolio (PDF)', href: '/portfolio/rmdonesa-portfolio.pdf' },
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
        "Want to talk directly with Rey? Pick whichever channel is easiest for you:",
        "<ul><li><strong>Quote Form (best for projects):</strong> Choose SMS/Call, Email, or Messenger reply right on the form.</li><li><strong>Facebook Messenger:</strong> Fastest for 3D print files, photos, and quick GenSan questions.</li><li><strong>Email:</strong> Listed at the bottom of the Quote page for detailed specs or remote jobs.</li></ul>"
      ],
      links: [
        { label: 'Open quote form', href: '/quote/', primary: true },
        { label: 'Facebook Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['pricing', 'location']
    }
  ]
};
