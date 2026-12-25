(() => {
  const form = document.getElementById('quoteForm');
  const statusEl = document.getElementById('quoteStatus');
  const submitBtn = document.getElementById('quoteSubmit');
  const serviceEl = document.getElementById('service');
  const prefEl = document.getElementById('contact_pref');
  const phoneEl = document.getElementById('phone');
  const emailEl = document.getElementById('email');
  const phoneReq = document.getElementById('phoneReq');
  const phoneOpt = document.getElementById('phoneOpt');
  const emailReq = document.getElementById('emailReq');
  const emailOpt = document.getElementById('emailOpt');
  const contactHint = document.getElementById('contactHint');
  if (!form || !statusEl || !submitBtn) return;

  const MESSENGER_BASE = 'https://m.me/RMDigitalGSC';
  const CHECK_WAIT_MS = 10000; // after this, a missing Turnstile check counts as blocked
  let checkFailed = false;
  window.rmQuoteCheckFailed = () => { checkFailed = true; return true; };
  window.rmQuoteCheckOk = () => { checkFailed = false; };

  const params = new URLSearchParams(window.location.search);
  const preset = (params.get('service') || '').toLowerCase();
  const validServices = ['solar', 'mikrotik', 'iot', '3d-printing', 'other'];
  if (serviceEl && validServices.includes(preset)) {
    serviceEl.value = preset;
  }
  const detailsEl = document.getElementById('details');
  // A question typed in the chat arrives through sessionStorage, not the address bar.
  let chatDetails = '';
  try {
    chatDetails = sessionStorage.getItem('rmQuoteDetails') || '';
    sessionStorage.removeItem('rmQuoteDetails');
  } catch { /* storage blocked */ }
  const presetDetails = (chatDetails || params.get('details') || '').trim();
  if (detailsEl && presetDetails && !detailsEl.value) {
    detailsEl.value = presetDetails.slice(0, 1000);
  }

  function setRequired(input, reqEl, optEl, isReq) {
    if (!input) return;
    input.required = isReq;
    if (reqEl) reqEl.hidden = !isReq;
    if (optEl) optEl.hidden = isReq;
  }

  function syncContactRequirements() {
    const pref = prefEl ? prefEl.value : 'SMS / Call';
    if (pref === 'Email') {
      setRequired(phoneEl, phoneReq, phoneOpt, false);
      setRequired(emailEl, emailReq, emailOpt, true);
      if (contactHint) {
        contactHint.hidden = true;
        contactHint.textContent = '';
      }
    } else if (pref === 'Messenger') {
      setRequired(phoneEl, phoneReq, phoneOpt, false);
      setRequired(emailEl, emailReq, emailOpt, false);
      if (contactHint) {
        contactHint.textContent = 'Phone and email are optional. After submitting, tap the button to open our RM 3D Print GenSan Messenger chat with your quote ID.';
        contactHint.hidden = false;
      }
    } else {
      setRequired(phoneEl, phoneReq, phoneOpt, true);
      setRequired(emailEl, emailReq, emailOpt, false);
      if (contactHint) {
        contactHint.hidden = true;
        contactHint.textContent = '';
      }
    }
  }

  if (prefEl) {
    prefEl.addEventListener('change', syncContactRequirements);
  }
  syncContactRequirements();

  function setStatus(kind, msg) {
    statusEl.className = 'form-status is-visible ' + kind;
    statusEl.textContent = msg;
  }

  function buildSummary(quoteId, serviceLabel, payload) {
    const snippet = payload.details.length > 240
      ? payload.details.slice(0, 237).trimEnd() + '...'
      : payload.details;
    return [
      quoteId ? 'Hi! I just submitted Quote #' + quoteId + ' on rmdonesa.com' : 'Hi! I would like a quote (from rmdonesa.com)',
      'Service: ' + serviceLabel,
      'Name: ' + payload.name,
      'Location: ' + payload.location,
      'Details: ' + snippet,
    ].join('\n');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
  }

  // Message plus buttons that carry the typed request to Messenger (or email).
  function renderHandoff(kind, msg, summary, withEmail) {
    setStatus(kind, '');
    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = msg;

    const actions = document.createElement('div');
    actions.className = 'messenger-handoff';
    const addLink = (label, href, cls) => {
      const a = document.createElement('a');
      a.href = href;
      a.className = 'btn ' + cls;
      a.textContent = label;
      if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
      actions.appendChild(a);
    };
    addLink('Continue in Messenger', MESSENGER_BASE + '?text=' + encodeURIComponent(summary), 'btn-primary');
    const mail = document.querySelector('.alt-contact a[href^="mailto:"]');
    if (withEmail && mail) {
      addLink('Send by email', mail.getAttribute('href') + '?subject=' + encodeURIComponent('Quote request') + '&body=' + encodeURIComponent(summary), 'btn-outline');
    }
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-outline';
    copyBtn.textContent = 'Copy quote message';
    copyBtn.addEventListener('click', async () => {
      await copyText(summary);
      copyBtn.textContent = 'Copied! Paste in Messenger';
      setTimeout(() => { copyBtn.textContent = 'Copy quote message'; }, 3000);
    });
    actions.appendChild(copyBtn);
    statusEl.append(p, actions);
  }

  function resetTurnstile() {
    if (window.turnstile && typeof window.turnstile.reset === 'function') {
      window.turnstile.reset();
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncContactRequirements();
    if (!form.reportValidity()) return;

    const fd = new FormData(form);
    const val = (key) => (fd.get(key) || '').toString().trim();
    const blank = ['name', 'location', 'details'].find((key) => !val(key));
    if (blank) {
      setStatus('is-err', 'Please fill in your name, location, and project details.');
      form.elements[blank].focus();
      return;
    }

    const serviceLabel = serviceEl ? serviceEl.selectedOptions[0].textContent.trim() : val('service');
    const token = val('cf-turnstile-response');
    const payload = {
      service: val('service'),
      location: val('location'),
      name: val('name'),
      phone: val('phone'),
      email: val('email'),
      contact_pref: val('contact_pref'),
      details: val('details'),
      website: (fd.get('website') || '').toString(),
      source_page: document.referrer || window.location.origin + window.location.pathname,
      'cf-turnstile-response': token,
    };

    if (!token) {
      if (checkFailed || performance.now() > CHECK_WAIT_MS) {
        renderHandoff('is-err', 'The verification check is not loading on your connection. Please send your request this way instead. What you typed is already filled in.', buildSummary('', serviceLabel, payload), true);
      } else {
        setStatus('is-err', 'The verification check is still loading. Please try again in a few seconds.');
      }
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    setStatus('is-busy', 'Sending your quote request…');

    try {
      const res = await fetch('/quote/submit.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        const okMsg = data.message || 'Quote request received. I will get back to you shortly.';
        if (data.handoff) renderHandoff('is-ok', okMsg, buildSummary(data.id, serviceLabel, payload), false);
        else setStatus('is-ok', okMsg);
        form.reset();
        if (serviceEl && validServices.includes(preset)) serviceEl.value = preset;
        syncContactRequirements();
      } else if (data.handoff || res.status >= 500 || !data.error) {
        renderHandoff('is-err', data.error || 'Your request could not be sent. Please send it this way instead.', buildSummary('', serviceLabel, payload), true);
      } else {
        setStatus('is-err', data.error);
      }
    } catch {
      renderHandoff('is-err', 'Network error while sending. Please try again, or send it this way.', buildSummary('', serviceLabel, payload), true);
    } finally {
      resetTurnstile();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Quote Request';
    }
  });
})();
