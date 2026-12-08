/* Lightweight humanized FAQ chat widget for rmdonesa.com */
(() => {
  const KB = window.RM_CHAT_KB;
  if (!KB || document.getElementById('rmChatLauncher')) return;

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

  function matchTopic(query) {
    const clean = query.toLowerCase().replace(/[^a-z0-9&\-\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return null;
    if (/^(hi|hello|hey|yo|good morning|good afternoon|good evening|kumusta|musta|boss|sir)\b/.test(clean) && clean.split(' ').length <= 3) return { greetingReply: true };
    if (/^(thanks|thank you|salamat|ty|thx)\b/.test(clean) && clean.split(' ').length <= 4) return { thanksReply: true };

    const words = clean.split(' ').filter((w) => w.length > 1);
    const hasPricingIntent = /\b(magkano|how much|price|pricing|cost|rate|rates|presyo|paquote|quote|estimate|budget|bayad|minimum|moq)\b/.test(clean);
    let best = null, bestScore = 0;
    for (const topic of KB.topics) {
      let score = 0;
      if (topic.id === 'pricing' && hasPricingIntent) score += 8;
      for (const kw of topic.keywords) {
        if (clean === kw) score += 10;
        else if (kw.includes(' ') && clean.includes(kw)) score += 7;
        else if (words.includes(kw)) score += 5;
        else if (!kw.includes(' ') && kw.length >= 4 && words.some((w) => w.length >= 4 && (w.startsWith(kw) || kw.startsWith(w)))) score += 2.5;
      }
      if (score > bestScore) { bestScore = score; best = topic; }
    }
    return bestScore >= 2.5 ? best : null;
  }

  const launcher = document.createElement('button');
  launcher.id = 'rmChatLauncher';
  launcher.type = 'button';
  launcher.className = 'rm-chat-launcher';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'rmChatPanel');
  launcher.setAttribute('aria-label', "Open Rey's quick-answer desk");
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
    '<header class="rm-chat-head">' +
      '<div class="rm-chat-id"><div class="rm-chat-avatar" aria-hidden="true">RM</div>' +
        '<div><div class="rm-chat-title">Rey\'s Workshop Desk</div>' +
        '<div class="rm-chat-sub"><span class="rm-chat-dot" aria-hidden="true"></span><span>Quick answers, GenSan</span></div></div></div>' +
      '<div class="rm-chat-head-actions">' +
        '<button type="button" class="rm-chat-icon-btn" id="rmChatReset" title="Start over" aria-label="Start over">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>' +
        '<button type="button" class="rm-chat-icon-btn" id="rmChatClose" title="Close" aria-label="Close chat">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>' +
      '</div></header>' +
    '<div class="rm-chat-body" id="rmChatBody" aria-live="polite"></div>' +
    '<form class="rm-chat-form" id="rmChatForm" autocomplete="off">' +
      '<input class="rm-chat-input" id="rmChatInput" type="text" placeholder="Ask about solar, MikroTik, 3D prints..." aria-label="Type your question">' +
      '<button class="rm-chat-send" type="submit">Send</button></form>';

  document.body.append(launcher, panel);

  const bodyEl = panel.querySelector('#rmChatBody');
  const formEl = panel.querySelector('#rmChatForm');
  const inputEl = panel.querySelector('#rmChatInput');
  let initialized = false, typingTimer = null;

  const scrollBottom = () => { bodyEl.scrollTop = bodyEl.scrollHeight; };

  function appendUserMsg(text) {
    const wrap = document.createElement('div');
    wrap.className = 'rm-msg rm-msg--user';
    const bubble = document.createElement('div');
    bubble.className = 'rm-bubble';
    bubble.textContent = text;
    wrap.appendChild(bubble);
    bodyEl.appendChild(wrap);
    scrollBottom();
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
    bodyEl.appendChild(wrap);
    scrollBottom();
  }

  function respondWithPace(renderFn) {
    if (typingTimer) clearTimeout(typingTimer);
    if (reducedMotion) { renderFn(); return; }
    const typing = document.createElement('div');
    typing.className = 'rm-msg rm-msg--bot';
    typing.innerHTML = '<div class="rm-bubble rm-typing" aria-label="Typing"><span></span><span></span><span></span></div>';
    bodyEl.appendChild(typing);
    scrollBottom();
    typingTimer = setTimeout(() => { typing.remove(); renderFn(); }, 260);
  }

  function greet() {
    bodyEl.innerHTML = '';
    const g = KB.greetings[detectPageContext()] || KB.greetings.default;
    appendBotMsg(g.text, null, g.chips);
    initialized = true;
  }

  function handleTopicClick(topic) {
    appendUserMsg(topic.label);
    respondWithPace(() => appendBotMsg(topic.answer, topic.links, topic.followups));
  }

  function handleFreeText(raw) {
    const query = raw.trim();
    if (!query) return;
    appendUserMsg(query);
    const hit = matchTopic(query);
    respondWithPace(() => {
      if (hit && hit.greetingReply) {
        const g = KB.greetings[detectPageContext()] || KB.greetings.default;
        appendBotMsg(["Hey! Good to have you here. What are you looking to build or print?"], null, g.chips);
        return;
      }
      if (hit && hit.thanksReply) {
        appendBotMsg(
          ["You're welcome! Whenever you're ready to share your setup or 3D file, just hit the quote form or message Rey directly."],
          [
            { label: 'Request a quote', href: '/quote/?service=' + defaultServiceForPage(), primary: true },
            { label: 'Messenger', href: KB.messengerBase, external: true }
          ],
          ['services', 'contact']
        );
        return;
      }
      if (hit) { appendBotMsg(hit.answer, hit.links, hit.followups); return; }

      const service = defaultServiceForPage();
      const quoteHref = '/quote/?service=' + encodeURIComponent(service) + '&details=' + encodeURIComponent(query);
      const msgHref = KB.messengerBase + '?text=' + encodeURIComponent('Hi Rey! Quick question from rmdonesa.com: ' + query);
      appendBotMsg(
        [
          "Good question! That's a bit specific for my quick-answer sheet, and I'd rather not guess on specs or pricing.",
          "Send that exact question straight to Rey (it will pre-fill on the quote form), or tap a topic below:"
        ],
        [
          { label: 'Send to Rey', href: quoteHref, primary: true },
          { label: 'Ask on Messenger', href: msgHref, external: true }
        ],
        ['services', 'pricing', 'location', 'contact']
      );
    });
  }

  function openPanel() {
    if (!initialized) greet();
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    launcher.setAttribute('aria-expanded', 'true');
    setTimeout(() => inputEl.focus(), 60);
  }

  function closePanel() {
    panel.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, reducedMotion ? 0 : 220);
    launcher.focus();
  }

  launcher.addEventListener('click', openPanel);
  panel.querySelector('#rmChatClose').addEventListener('click', closePanel);
  panel.querySelector('#rmChatReset').addEventListener('click', () => { greet(); inputEl.focus(); });
  formEl.addEventListener('submit', (e) => { e.preventDefault(); const v = inputEl.value; inputEl.value = ''; handleFreeText(v); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel(); });
  document.addEventListener('click', (e) => {
    if (!panel.classList.contains('is-open')) return;
    if (!panel.contains(e.target) && !launcher.contains(e.target)) closePanel();
  });
})();
