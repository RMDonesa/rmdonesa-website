#!/usr/bin/env node
// Makes lib/chat_facts.json (what the AI chat may say) from html/assets/portfolio/chat-kb.js.
// Usage: node scripts/build-chat-facts.js          write the file
//        node scripts/build-chat-facts.js --check  exit 1 if it is out of date
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const win = {};
new Function('window', fs.readFileSync(path.join(root, 'html/assets/portfolio/chat-kb.js'), 'utf8'))(win);
const plain = (html) => html.replace(/<\/li>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const facts = win.RM_CHAT_KB.topics.map((t) => ({ id: t.id, question: t.label, answer: t.answer.map(plain).join(' ') }));
const text = JSON.stringify(facts, null, 1) + '\n';
const file = path.join(root, 'lib/chat_facts.json');
if (process.argv.includes('--check')) {
  const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (now !== text) { console.error('lib/chat_facts.json is out of date: run node scripts/build-chat-facts.js'); process.exit(1); }
} else {
  fs.writeFileSync(file, text);
  console.log(`${facts.length} topics written`);
}
