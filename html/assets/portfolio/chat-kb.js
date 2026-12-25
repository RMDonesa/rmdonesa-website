/* Humanized FAQ knowledge base for rmdonesa.com */
window.RM_CHAT_KB = {
  messengerBase: 'https://m.me/RMDigitalGSC',

  greetings: {
    '3d-printing': {
      text: [
        "Hey! Looking to get a part printed or prototyped?",
        "Ask me about PETG prints, file formats, GenSan or nationwide shipping, or how Rey quotes print jobs."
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
      chips: ['pricing', 'payment', 'warranty', 'site-visit']
    },
    default: {
      text: [
        "Hey! Welcome to Rey's workshop desk.",
        "Whether you need solar or IoT automation, a cleaner MikroTik setup, or functional 3D printing in GenSan, tap a topic below or just ask."
      ],
      chips: ['demos', 'services', 'pricing', 'location']
    }
  },

  // Asked often enough to look like a topic, but there is no confirmed answer: hand over to Rey.
  unknown: ['install cctv', 'cctv cameras', 'camera cctv', 'my cctv', 'kayo ng cctv', 'mo ug cctv', 'install solar', 'kayo ng solar', 'how many panels',
    'website', 'laptop', 'laptops', 'aircon', 'tarpaulin', 'food safe', 'metal or resin', 'biggest size', 'pisowifi machine', 'pisowifi machines', 'extend wifi', 'wifi reach',
    'electrical wiring', 'hiring', 'receipt', 'invoice', 'cancel', 'personal information', 'weather', 'joke', 'are you an ai'],

  topics: [
    {
      id: 'wifi-help',
      label: 'Problem with RM Pisowifi?',
      service: 'other',
      keywords: ['wifi problem', 'pisowifi problem', 'lost code', 'coin slot', 'nawala code', 'refund'],
      answer: [
        "<strong>Using RM Pisowifi?</strong> Message the RM Pisowifi page for a lost code, a coin that gave no code, or no internet after paying. Tell them which vendo, how much and what time.",
        "<strong>Is it your own internet at home or in your shop?</strong> Rey can look at that as a network job."
      ],
      links: [
        { label: 'Message RM Pisowifi', href: 'https://m.me/RMInquire', external: true, primary: true },
        { label: 'Help with my own network', href: '/quote/?service=mikrotik' }
      ],
      followups: ['mikrotik', 'guest-wifi', 'contact']
    },
    {
      id: 'warranty',
      label: 'Is there a warranty?',
      service: 'other',
      first: true,
      keywords: ['warranty', 'garantiya', 'guarantee', 'after a month', 'breaks after', 'fails after', 'stops working after'],
      answer: ["Yes. Rey's work has a <strong>3-month warranty</strong> that starts at handover. What it covers for your job is written in your quote. <strong>3D prints</strong> have a 3-day warranty for print defects. Load-bearing use is not covered."],
      links: [{ label: 'Request a quote', href: '/quote/', primary: true }],
      followups: ['payment', 'hardware', 'contact']
    },
    {
      id: 'payment',
      label: 'How does payment work?',
      service: 'other',
      first: true,
      keywords: ['payment', 'downpayment', 'ng down', 'down', 'deposit', 'gcash', 'maya', 'bank transfer', 'installment', 'installments', 'hulugan', 'upfront', 'pay everything', 'how do i pay', 'pay you'],
      answer: ["You pay <strong>50% to start and 50% at handover</strong>. For <strong>3D prints</strong> it is a 40% downpayment before printing. The amounts and ways to pay are in your quote, before any work starts."],
      links: [{ label: 'Request a quote', href: '/quote/', primary: true }],
      followups: ['pricing', 'warranty', 'site-visit']
    },
    {
      id: 'site-visit',
      label: 'Do you visit the site?',
      service: 'other',
      first: true,
      keywords: ['site visit', 'site inspection', 'inspection', 'ocular', 'come look', 'come to my', 'can you come', 'pagpunta', 'punta dito', 'moadto', 'charge for a visit', 'visit fee', 'visit free', 'libre ang visit', 'schedule'],
      answer: ["Rey prefers to <strong>start online</strong>: a chat or call with clear photos often covers it. If the job needs a visit, it is <strong>free</strong> around GenSan and Polomolok, depending on his schedule. Farther away, Rey can help remotely when the job allows it."],
      links: [
        { label: 'Request a quote', href: '/quote/', primary: true },
        { label: 'Send photos on Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['location', 'payment', 'hours']
    },
    {
      id: 'hours',
      label: 'When do you reply?',
      service: 'other',
      first: true,
      keywords: ['hours', 'working hours', 'are you open', 'open on', 'open today', 'open tonight', 'what time', 'anong oras', 'unsa oras', 'bukas', 'available', 'reply', 'nagrereply', 'response time', 'kailan po kayo', 'sunday', 'sundays'],
      answer: ["Rey replies between <strong>9 AM and 6 PM, Philippine time</strong>. You can send your request any time and he will see it when he is back."],
      links: [
        { label: 'Send a request', href: '/quote/', primary: true },
        { label: 'Messenger', href: 'https://m.me/RMDigitalGSC', external: true }
      ],
      followups: ['site-visit', 'pricing', 'contact']
    },
    {
      id: 'demos',
      label: 'Can I try a demo?',
      service: 'other',
      keywords: ['demo', 'demos', 'simulation', 'simulator', 'preview', 'sample', 'see an example', 'example first', 'what does it look like', 'show me', '~try', 'makita', '~dashboard'],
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
      keywords: ['service', 'services', 'serbisyo', 'what do you do', 'what can you do', 'what can you build', 'what do you offer', 'capabilities', 'ginagawa niyo', 'mga ginagawa', 'ginabuhat', 'ginahimo', '~offer', '~projects'],
      answer: [
        "Rey is a licensed Electronics Engineer in General Santos City. He builds and tests everything on his own equipment first:",
        "<ul><li><strong>Solar:</strong> one screen for your inverter and battery, fans that start when it runs hot, and backup power for your router.</li><li><strong>Internet and Wi-Fi:</strong> backup internet that takes over by itself, smoother calls and games, and guest vouchers.</li><li><strong>Smart devices:</strong> lights, gates, pumps and alarms that keep working without internet.</li><li><strong>3D printing:</strong> replacement parts, cases, brackets and tags.</li></ul>"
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
      keywords: ['price', 'pricing', 'cost', 'rate', 'how much', 'magkano', 'presyo', 'quote', 'paquote', 'estimate', 'budget', 'minimum', 'moq', 'pila', 'tagpila', 'mag order', 'how to order'],
      answer: [
        "Everything is <strong>quote-only</strong> since no two setups or 3D parts are the same. <strong>3D prints</strong> have a ₱150 minimum order, because every print needs preparation. For something smaller, just send a message.",
        "Estimates are free. Just tell Rey what you're trying to fix or build, whether you're in GenSan or remote, and drop any model numbers or STL/STEP links if it's a print."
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
      keywords: ['location', 'located', 'where are you', 'where', 'gensan', 'general santos', 'polomolok', 'koronadal', 'alabel', 'region 12', 'region xii', 'soccsksargen', 'mindanao', 'davao', 'manila', 'cebu', 'remote', 'remotely', 'onsite', 'saan', 'nasaan', 'taga saan', 'taga', 'asa', 'asa mo', 'dapit', 'address', '~visit'],
      answer: [
        "Rey is based in <strong>General Santos City, South Cotabato</strong>.",
        "<ul><li><strong>On-site work:</strong> GenSan and Polomolok, for homes, boarding houses, cafes, and solar setups.</li><li><strong>Farther away:</strong> not served on-site for now, but Rey can help remotely when the job allows it.</li><li><strong>Remote work (PH &amp; worldwide):</strong> MikroTik RouterOS scripting, multi-WAN failover, WireGuard VPNs, and self-hosted Docker/Flask dashboards.</li><li><strong>3D printing:</strong> Maxim or Lalamove delivery and mall meetups in GenSan, plus J&amp;T Express or LBC nationwide.</li></ul>"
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
      keywords: ['solar', 'inverter', 'goodwe', 'lifepo4', 'battery', 'bms', 'cooling', 'overheating', 'umiinit', 'init kaayo', 'sobrang init', 'too hot', 'temperature', 'ups', 'brownout', 'blackout', 'outage', 'direct dc', '~fan', '~power', '~init', '~hot'],
      answer: [
        "Rey connects your inverter and battery to one screen on your phone, then lets the system act by itself:",
        "<ul><li><strong>Cooling:</strong> fans start when the inverter gets hot. On Rey's own system the hottest reading dropped by about 15°C.</li><li><strong>Warnings:</strong> alerts for low battery, brownouts and inverter faults.</li><li><strong>Backup:</strong> your router and network stay on through a brownout.</li></ul>"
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
      keywords: ['compatible', 'compatibility', 'my inverter', 'inverter brand', 'inverter model', 'ano pong inverter', 'anong inverter', 'supported', 'deye', 'growatt', 'solis', 'sungrow', 'huawei', 'srne', 'sofar', 'luxpower', 'victron', '~work with', '~brand', '~inverter'],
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
      keywords: ['clean', 'cleaning', 'dirty', 'dust', 'dusty', 'dirt', 'wash', 'hugaw', 'limpyo', 'linisin', 'maglinis', 'madumi', 'low output', 'solar output', 'lower than last year', 'panel health', 'my panels', 'mppt', '~panel', '~solar'],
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
      keywords: ['mikrotik', 'routeros', 'failover', 'multi wan', 'multiwan', 'dual wan', 'two internet', 'automatic switch', 'pldt', 'converge', 'dito', 'starlink', 'isp', 'internet', 'lag', 'lags', 'ping', 'slow', 'bagal', 'mabagal', 'hinay', 'bufferbloat', 'cake', 'fq codel', 'juanfi', 'pisowifi', 'pisowifi business', 'vpn', 'wireguard', 'tailscale', 'winbox', 'firewall', '~router', '~wifi', '~games', '~dula'],
      answer: [
        "Rey sets up MikroTik routers on-site around GenSan, or remotely anywhere:",
        "<ul><li><strong>Backup internet:</strong> a second line takes over in under 15 seconds when the main one fails.</li><li><strong>Less lag:</strong> calls and games stay smooth while others download.</li><li><strong>Guest Wi-Fi:</strong> vouchers, JuanFi coin vendo and a login page with your name.</li><li><strong>Remote access:</strong> safe VPN access, and simple buttons for reboots and switching lines.</li></ul>"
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
      keywords: ['hotspot', 'voucher', 'vouchers', 'guest', 'guests', 'guest wifi', 'boarding house', 'hotel', 'inn', 'resort', 'dorm', 'apartment', 'tenant', 'tenants', 'cafe', 'captive portal', 'login page', 'share wifi', 'asking for the password', 'wifi na may code', 'hogging', '~wifi', '~password'],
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
      keywords: ['iot', 'smart home', 'smart switch', 'smart switches', 'tuya', 'relay', 'relays', 'esp32', 'esp8266', 'orange pi', 'gpio', 'gate', 'door lock', 'solenoid', 'irrigation', 'watering', 'valve', 'siren', 'earthquake', 'lindol', 'linog', 'smoke alarm', 'fire alarm', 'alarm', 'home automation', 'work without internet', 'motion', '~smart', '~offline', '~lock', '~farm', '~light'],
      answer: [
        "Many smart gadgets stop working when the internet drops. Rey's setups run on your own network, so they keep going:",
        "<ul><li><strong>Switches:</strong> lights, fans, pumps and gates from one screen.</li><li><strong>Safety:</strong> loud sirens for earthquake alerts, and spoken warnings for smoke alarms.</li><li><strong>Farms and gardens:</strong> watering by soil moisture, with a safety timer.</li><li><strong>Cases:</strong> each controller can get its own 3D-printed box.</li></ul>"
      ],
      links: [
        { label: 'IoT automation details', href: '/services/iot-automation/' },
        { label: 'Get an IoT quote', href: '/quote/?service=iot', primary: true }
      ],
      followups: ['solar', 'print-materials', 'pricing']
    },
    {
      id: 'print-materials',
      label: '3D print material (PETG)',
      service: '3d-printing',
      keywords: ['3d print', '3d printing', '3d', 'print', 'prints', 'printing', 'filament', 'material', 'materials', 'petg', 'pla', 'tpu', 'abs', 'asa', 'nylon', 'resin', 'rubber', 'outdoors', 'flexible', 'multicolor', 'enclosure', 'bracket', 'gear', 'pickleball', 'bag tag', 'keychain', 'keychains', 'nameplate', '~case', '~rack', '~strong', '~color'],
      answer: [
        "Rey prints in <strong>PETG only</strong>, not in PLA, TPU, ABS or resin. PETG is tough and handles up to ~75°C, so it suits electronics enclosures, rack trays and other indoor parts. Outdoors it is fine only in the shade: direct sun or a parked car can get too hot for it.",
        "Tags and nameplates can have several colors, with no glue needed. PETG is firm, so it does not suit parts that must be soft like rubber."
      ],
      links: [
        { label: 'See RM 3D workshop', href: '/3d-printing/' },
        { label: 'Request a 3D print quote', href: '/quote/?service=3d-printing', primary: true }
      ],
      followups: ['print-files', 'print-delivery', 'pricing']
    },
    {
      id: 'print-files',
      label: 'File formats & simple designs',
      service: '3d-printing',
      keywords: ['file', 'files', '3d file', 'stl', 'step', '3mf', 'obj', 'cad', 'custom design', 'makerworld', 'printables', 'thingiverse', 'no file', 'broken part', 'broken', 'replacement', 'kapalit', 'piyesa', 'sira', 'naguba', 'magpagawa', 'magpabuhat', 'measure', 'photo of', 'picture lang', '~design', '~print'],
      answer: [
        "Already have a model? Send <strong>.STL, .STEP, .3MF, or .OBJ</strong>, or just paste a link from <strong>MakerWorld, Printables, or Thingiverse</strong>.",
        "No 3D file yet? Rey accepts simple custom designs and small changes to a file. He does not do major edits or complex new designs. Share photos and rough measurements so he can check."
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
      keywords: ['delivery', 'deliver', 'madeliver', 'shipping', 'ship', 'do you ship', 'courier', 'maxim', 'lalamove', 'meetup', 'meet up', 'pickup', 'pick up', 'pick it up', 'j&t', 'jnt', 'lbc', 'turnaround', 'lead time', 'how long', 'gaano katagal', 'pila ka adlaw', 'matatapos', 'mahuman', 'rush', 'magpadala', 'shop i can visit', '~print', '~days'],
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
      keywords: ['existing router', 'existing', 'my own router', 'luma kong', 'buy the parts', 'already have', 'do i need to buy', 'maintenance', 'documentation', 'handover', '~hardware', '~parts', '~buy', '~router'],
      answer: [
        "Rey can work with <strong>hardware you already own</strong> (your MikroTik, inverter, CCTV or Tuya gear) or recommend the exact parts to buy, so you don't overspend.",
        "After handover you get a simple web page to control things, a 3-month warranty, and remote help when you need changes later."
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
      keywords: ['who are you', 'who is rey', 'rey', 'donesa', 'engineer', 'licensed', 'license', 'credential', 'experience', 'portfolio', 'proof', 'github', 'trust', 'legit', 'scam', 'tinuod', '~real'],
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
      keywords: ['contact', 'contact number', 'phone number', 'number ninyo', 'number niyo', 'may number', 'talk to', 'makausap', 'makastorya', 'real person', 'human', 'call', 'sms', 'email', 'email address', 'messenger', 'facebook', 'fb', 'inquire', 'inquiry', '~number', '~message', '~chat'],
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
