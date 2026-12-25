// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '../html/assets/portfolio/');
const { match } = require(dir + 'chat-match.js');
const win = {};
new Function('window', fs.readFileSync(dir + 'chat-kb.js', 'utf8'))(win);
const KB = win.RM_CHAT_KB;

const got = (q) => {
  const hit = match(q, KB);
  if (!hit) return 'fallback';
  return hit.topic ? hit.topic.id : hit.greeting ? 'greeting' : 'thanks';
};

const CASES = {
  'wifi-help': ['I paid but I have no internet on your pisowifi', 'nawala akong code sa wifi', 'dili mugana ang voucher', 'nakalimutan ko po yung code'],
  mikrotik: ['two internet lines, automatic switch when one dies', 'no internet on my pldt line', 'hinay kaayo among internet'],
  'guest-wifi': ['wifi for my cafe customers', 'voucher system for my resort'],
  warranty: ['do you have a warranty?', 'may warranty po ba', 'naa moy warranty', 'waranty'],
  payment: ['do you need a downpayment', 'how much deposit do you need', 'pwede po ba gcash'],
  'site-visit': ['do you charge for a site visit?', 'may bayad po ba ang pagpunta niyo'],
  hours: ['what are your working hours', 'anong oras kayo bukas'],
  pricing: ['magkano pa 3d print ng keychain', 'How much does a MikroTik setup cost?', 'pila', 'hm po'],
  'print-delivery': ['how long does a print take', 'pila ka adlaw mahuman ang print', 'can I pick it up at SM', 'do you ship to Cebu'],
  contact: ['what is your email address', 'unsay number ninyo'],
  iot: ['can I open my gate with my phone', 'not about wifi, about my gate lock'],
  solar: ['invertr too hot', 'umiinit po ang inverter ko'],
  greeting: ['hi', 'magandang umaga po', 'maayong buntag'],
  thanks: ['thank you so much', 'salamat kaayo'],
  fallback: ['do you install solar panels', 'can you make a website for my shop', 'is my personal information safe', 'what is the weather today', 'do you sell laptops'],
};
for (const [topic, questions] of Object.entries(CASES)) {
  test('chat answers with ' + topic, () => {
    for (const q of questions) assert.strictEqual(got(q), topic, q);
  });
}

test('every follow-up and greeting chip points to a real topic', () => {
  const ids = new Set(KB.topics.map((t) => t.id));
  assert.strictEqual(ids.size, KB.topics.length);
  for (const t of KB.topics) for (const f of t.followups) assert.ok(ids.has(f), t.id + ' -> ' + f);
  for (const g of Object.values(KB.greetings)) for (const c of g.chips) assert.ok(ids.has(c), c);
});
