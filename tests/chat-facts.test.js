const test = require('node:test');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
test('the AI chat has the same facts as the chat buttons', () => {
  execFileSync(process.execPath, [path.join(__dirname, '../scripts/build-chat-facts.js'), '--check']);
});
