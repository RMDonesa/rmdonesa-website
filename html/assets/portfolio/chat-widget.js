/* Lightweight humanized FAQ chat widget for rmdonesa.com */
(() => {
  const KB = window.RM_CHAT_KB;
  const MATCH = window.RM_CHAT_MATCH;
  const AI = window.RM_CHAT_AI; // answers typed questions when it is switched on
  if (!KB || !MATCH || document.getElementById('rmChatLauncher')) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const topicMap = new Map(KB.topics.map((t) => [t.id, t]));

  function detectPageContext() {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('/3d-printing') || p.includes('/petg-enclosures')) return '3d-printing';
    if (p.includes('/quote')) return 'quote';
    if (p.includes('/automation') || p.includes('/services') || p.includes('/builds')) return 'automation';
    return 'default';
  }

  function defaultServiceForPage() {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('3d-printing') || p.includes('petg-enclosures')) return '3d-printing';
    if (p.includes('solar')) return 'solar';
    if (p.includes('mikrotik') || p.includes('failover')) return 'mikrotik';
    if (p.includes('iot') || p.includes('siren') || p.includes('orange-pi')) return 'iot';
    return 'other';
  }

  // The conversation follows the visitor from page to page, in this tab only.
  const LOG_KEY = 'rmChatLog';
  let log = [];
  try { log = JSON.parse(sessionStorage.getItem(LOG_KEY)) || []; } catch { /* storage blocked */ }
  function remember(kind, value) {
    log = [...log, [kind, value]].slice(-20);
    save();
  }
  function save() {
    try { sessionStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch { /* storage blocked */ }
  }

  function awayNow() {
    const hour = (new Date().getUTCHours() + 8) % 24; // Philippine time
    return hour < 9 || hour >= 18;
  }

  const launcher = document.createElement('button');
  launcher.id = 'rmChatLauncher';
  launcher.type = 'button';
  launcher.className = 'rm-chat-launcher';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'rmChatPanel');
  launcher.innerHTML =
    '<span class="rm-chat-dot" aria-hidden="true"></span>' +
    '<svg class="rm-chat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    '<span>Ask Rey</span>';

  const panel = document.createElement('section');
  panel.id = 'rmChatPanel';
  panel.className = 'rm-chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', "Rey's Workshop Desk");
  panel.hidden = true;
  panel.innerHTML =
    '<div class="rm-chat-head">' +
      '<div class="rm-chat-id"><div class="rm-chat-avatar" aria-hidden="true">RM</div>' +
        '<div><div class="rm-chat-title">Rey\'s Workshop Desk</div>' +
        '<div class="rm-chat-sub"><span class="rm-chat-dot" aria-hidden="true"></span><span>Quick answers, GenSan</span></div></div></div>' +
      '<div class="rm-chat-head-actions">' +
        '<button type="button" class="rm-chat-icon-btn" id="rmChatReset" title="Start over" aria-label="Start over">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>' +
        '<button type="button" class="rm-chat-icon-btn" id="rmChatClose" title="Close" aria-label="Close chat">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>' +
      '</div></div>' +
    '<div class="rm-chat-body" id="rmChatBody" aria-live="polite"></div>' +
    '<form class="rm-chat-form" id="rmChatForm" autocomplete="off">' +
      '<input class="rm-chat-input" id="rmChatInput" type="text" maxlength="500" placeholder="Ask about solar, MikroTik, 3D prints..." aria-label="Type your question">' +
      '<button class="rm-chat-send" type="submit">Send</button></form>';

  document.body.append(launcher, panel);

  const bodyEl = panel.querySelector('#rmChatBody');
  const formEl = panel.querySelector('#rmChatForm');
  const inputEl = panel.querySelector('#rmChatInput');
  let initialized = false, pending = null;

  // Show the start of an answer (and the question above it), not its last line.
  function showFrom(el) {
    bodyEl.scrollTop += el.getBoundingClientRect().top - bodyEl.getBoundingClientRect().top - 12;
  }

  function appendUserMsg(text) {
    const wrap = document.createElement('div');
    wrap.className = 'rm-msg rm-msg--user';
    const bubble = document.createElement('div');
    bubble.className = 'rm-bubble';
    bubble.textContent = text;
    wrap.appendChild(bubble);
    bodyEl.appendChild(wrap);
    showFrom(wrap);
  }

  function appendBotMsg(paragraphs, links, chipIds) {
    const wrap = document.createElement('div');
    wrap.className = 'rm-msg rm-msg--bot';
    const bubble = document.createElement('div');
    bubble.className = 'rm-bubble';
    for (const html of paragraphs) {
      if (html.trim().startsWith('<ul')) bubble.insertAdjacentHTML('beforeend', html);
      else { const p = document.createElement('p'); p.innerHTML = html; bubble.appendChild(p); }
    }
    wrap.appendChild(bubble);

    if (links && links.length) {
      const linkRow = document.createElement('div');
      linkRow.className = 'rm-msg-links';
      for (const item of links) {
        const a = document.createElement('a');
        a.href = item.href;
        a.textContent = item.label;
        a.className = item.primary ? 'rm-cta-link' : 'rm-cta-link rm-cta-link--ghost';
        if (item.external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.addEventListener('click', () => {
          if (item.details) { try { sessionStorage.setItem('rmQuoteDetails', item.details); } catch { /* storage blocked */ } }
          if (!item.external && a.pathname === window.location.pathname) closePanel(false);
        });
        linkRow.appendChild(a);
      }
      wrap.appendChild(linkRow);
    }

    if (chipIds && chipIds.length) {
      const row = document.createElement('div');
      row.className = 'rm-chips';
      for (const id of chipIds) {
        const topic = topicMap.get(id);
        if (!topic) continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rm-chip';
        btn.textContent = topic.label;
        btn.addEventListener('click', () => handleTopicClick(topic));
        row.appendChild(btn);
      }
      wrap.appendChild(row);
    }
    const asked = bodyEl.querySelector('.rm-msg--user:last-child');
    bodyEl.appendChild(wrap);
    showFrom(asked || wrap);
  }

  // Finish the answer still being "typed" before anything new happens.
  function flushPending() {
    if (!pending) return;
    const { timer, typing, renderFn } = pending;
    clearTimeout(timer);
    typing.remove();
    pending = null;
    renderFn();
  }

  function respondWithPace(renderFn) {
    if (reducedMotion) { renderFn(); return; }
    pending = { typing: typingBubble(), renderFn, timer: setTimeout(flushPending, 260) };
  }

  function typingBubble() {
    const typing = document.createElement('div');
    typing.className = 'rm-msg rm-msg--bot';
    typing.innerHTML = '<div class="rm-bubble rm-typing" aria-label="Typing"><span></span><span></span><span></span></div>';
    bodyEl.appendChild(typing);
    return typing;
  }

  function greet() {
    const g = KB.greetings[detectPageContext()] || KB.greetings.default;
    appendBotMsg(g.text, null, g.chips);
  }

  function reset() {
    if (pending) { clearTimeout(pending.timer); pending = null; }
    log = [];
    try { sessionStorage.removeItem(LOG_KEY); } catch { /* storage blocked */ }
    bodyEl.innerHTML = '';
    greet();
  }

  function answerTopic(topic) { appendBotMsg(topic.answer, topic.links, topic.followups); }

  function answerText(query) {
    const hit = MATCH.match(query, KB);
    if (hit && hit.topic) { answerTopic(hit.topic); return; }
    if (hit && hit.greeting) {
      const g = KB.greetings[detectPageContext()] || KB.greetings.default;
      appendBotMsg(['Hey! Good to have you here. What are you looking to build or print?'], null, g.chips);
      return;
    }
    const quoteHref = '/quote/?service=' + defaultServiceForPage();
    if (hit && hit.thanks) {
      appendBotMsg(["You're welcome! When you're ready, send the quote form or message Rey directly."], [
        { label: 'Request a quote', href: quoteHref, primary: true },
        { label: 'Messenger', href: KB.messengerBase, external: true }
      ], ['services', 'contact']);
      return;
    }
    unsure(query);
  }

  function unsure(query) {
    const quoteHref = '/quote/?service=' + defaultServiceForPage();
    appendBotMsg([
      "I don't have a sure answer for that, and I'd rather not guess.",
      awayNow()
        ? 'Send it to Rey and he will reply when he is back, between <strong>9 AM and 6 PM</strong> Philippine time:'
        : 'Send it straight to Rey, or tap a topic below:'
    ], [
      { label: 'Send to Rey', href: quoteHref, primary: true, details: query },
      { label: 'Ask on Messenger', href: KB.messengerBase + '?text=' + encodeURIComponent('Hi Rey! Quick question from rmdonesa.com: ' + query), external: true }
    ], ['services', 'pricing', 'wifi-help', 'contact']);
  }

  function ask(kind, value, shown, renderFn) {
    flushPending();
    remember(kind, value);
    appendUserMsg(shown);
    respondWithPace(renderFn);
  }
  function handleTopicClick(topic) { ask('topic', topic.id, topic.label, () => answerTopic(topic)); }
  function handleFreeText(raw) {
    const query = raw.trim();
    if (!query) return;
    if (!AI || !AI.on) { ask('text', query, query, () => answerText(query)); return; }
    flushPending();
    const earlier = log.filter(([kind]) => kind === 'text').map(([, text]) => text).slice(-4);
    remember('text', query);
    const entry = log[log.length - 1];
    appendUserMsg(query);
    // Until the AI answers, the ready-made answer is what a new question or a failure brings up.
    const mine = { typing: typingBubble(), renderFn: () => answerText(query), timer: null };
    pending = mine;
    AI.ask(query, earlier, mine.typing).then((result) => {
      if (pending !== mine) return;
      if (result) {
        entry[2] = result;
        save();
        mine.renderFn = () => answerAi(query, result);
      }
      flushPending();
    });
  }

  function answerAi(query, result) {
    if (result.status === 'unsure') { unsure(query); return; }
    const ids = result.status === 'wifi_help' ? ['wifi-help'] : result.topics;
    const first = topicMap.get(ids[0]);
    const text = String(result.reply).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    appendBotMsg([text], first && first.links, first ? first.followups : ['services', 'contact']);
  }

  function restore() {
    greet();
    for (const [kind, value, result] of log) {
      const topic = kind === 'topic' ? topicMap.get(value) : null;
      if (kind === 'topic' && !topic) continue;
      appendUserMsg(topic ? topic.label : String(value));
      if (topic) answerTopic(topic);
      else if (result) answerAi(String(value), result);
      else answerText(String(value));
    }
  }

  function openPanel() {
    panel.hidden = false;
    if (!initialized) {
      restore();
      initialized = true;
      if (AI) AI.start(panel);
    }
    requestAnimationFrame(() => panel.classList.add('is-open'));
    launcher.setAttribute('aria-expanded', 'true');
    setTimeout(() => inputEl.focus(), 60);
  }

  function closePanel(refocus = true) {
    panel.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, reducedMotion ? 0 : 220);
    if (refocus) launcher.focus();
  }

  launcher.addEventListener('click', openPanel);
  panel.querySelector('#rmChatClose').addEventListener('click', () => closePanel());
  panel.querySelector('#rmChatReset').addEventListener('click', () => { reset(); inputEl.focus(); });
  formEl.addEventListener('submit', (e) => { e.preventDefault(); const v = inputEl.value; inputEl.value = ''; handleFreeText(v); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel(); });
  document.addEventListener('click', (e) => {
    if (!panel.classList.contains('is-open')) return;
    if (!panel.contains(e.target) && !launcher.contains(e.target) && e.target.isConnected) closePanel(false);
  });
})();
