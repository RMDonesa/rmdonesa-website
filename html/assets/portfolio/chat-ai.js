/* AI answers for the "Ask Rey" chat. Server: /chat/ask.php. ask() gives null whenever the
   ready-made answers should be used instead (off, limit reached, no connection, too slow). */
(() => {
  const URL = '/chat/ask.php';
  const SITE_KEY = '0x4AAAAAAGkZp-7qpBgvmLpa';
  const PASS_KEY = 'rmChatPass';
  const ANSWER_MS = 20000;
  const CHECK_MS = 60000; // the visitor may have to tick a box

  const AI = { on: false, start, ask };
  window.RM_CHAT_AI = AI;

  function pass(value) {
    try {
      if (value) sessionStorage.setItem(PASS_KEY, value);
      return sessionStorage.getItem(PASS_KEY) || '';
    } catch { return value || ''; }
  }

  async function call(body) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), ANSWER_MS);
    try {
      const res = await fetch(URL, body
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal }
        : { signal: stop.signal });
      return res.ok ? await res.json() : {};
    } catch { return {}; } finally { clearTimeout(timer); }
  }

  // Runs when the chat opens: if the AI is on, say so before anything is typed.
  async function start(panel) {
    if ((await call()).on !== true) return;
    AI.on = true;
    const note = document.createElement('p');
    note.className = 'rm-chat-note';
    note.innerHTML = 'Typed questions are answered by an AI and can be wrong. Please leave out personal details. <a href="/privacy/">Privacy</a>';
    panel.querySelector('.rm-chat-form').before(note);
  }

  function loadCheck() {
    return new Promise((resolve, reject) => {
      if (window.turnstile) { resolve(); return; }
      // The quote page already loads this script.
      let script = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        document.head.appendChild(script);
      }
      script.addEventListener('error', reject);
      const until = Date.now() + 10000;
      (function wait() {
        if (window.turnstile) resolve();
        else if (Date.now() > until) reject(new Error('blocked'));
        else setTimeout(wait, 100);
      })();
    });
  }

  async function humanCheck(bubble) {
    const box = document.createElement('div');
    box.className = 'rm-chat-check';
    bubble.appendChild(box);
    try {
      await loadCheck();
      return await new Promise((resolve) => {
        setTimeout(() => resolve(''), CHECK_MS);
        window.turnstile.render(box, {
          sitekey: SITE_KEY, action: 'chat', theme: 'dark', size: 'flexible', appearance: 'interaction-only',
          callback: resolve, 'error-callback': () => { resolve(''); return true; }
        });
      });
    } catch { return ''; }
  }

  async function ask(question, earlier, bubble) {
    let data = await call({ question, earlier, pass: pass() });
    if (data.check) {
      const token = await humanCheck(bubble);
      if (!token || !bubble.isConnected) return null;
      data = await call({ question, earlier, token });
    }
    if (data.pass) pass(data.pass);
    if (!data.ok || typeof data.reply !== 'string' || !Array.isArray(data.topics)) return null;
    return { status: data.status, topics: data.topics, reply: data.reply };
  }
})();
