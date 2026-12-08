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

  const params = new URLSearchParams(window.location.search);
  const preset = (params.get('service') || '').toLowerCase();
  const validServices = ['solar', 'mikrotik', 'iot', '3d-printing', 'other'];
  if (serviceEl && validServices.includes(preset)) {
    serviceEl.value = preset;
  }
  const detailsEl = document.getElementById('details');
  const presetDetails = (params.get('details') || '').trim();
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

  function buildMessengerSummary(quoteId, serviceLabel, payload) {
    const snippet = payload.details.length > 240
      ? payload.details.slice(0, 237).trimEnd() + '...'
      : payload.details;
    const lines = [
      'Hi! I just submitted Quote #' + quoteId + ' on rmdonesa.com',
      'Service: ' + serviceLabel,
      'Name: ' + payload.name,
      'Location: ' + payload.location,
      'Details: ' + snippet,
    ];
    return lines.join('\n');
  }

  function renderMessengerSuccess(msg, quoteId, serviceLabel, payload) {
    const summary = buildMessengerSummary(quoteId, serviceLabel, payload);
    const messengerHref = MESSENGER_BASE + '?text=' + encodeURIComponent(summary);

    statusEl.className = 'form-status is-visible is-ok';
    statusEl.textContent = '';

    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = msg;
    statusEl.appendChild(p);

    const actions = document.createElement('div');
    actions.className = 'messenger-handoff';

    const openLink = document.createElement('a');
    openLink.href = messengerHref;
    openLink.target = '_blank';
    openLink.rel = 'noopener';
    openLink.className = 'btn btn-primary';
    openLink.textContent = 'Continue in Messenger →';
    actions.appendChild(openLink);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-outline';
    copyBtn.textContent = 'Copy quote message';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summary);
        copyBtn.textContent = 'Copied! Paste in Messenger';
      } catch {
        const ta = document.createElement('textarea');
        ta.value = summary;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copyBtn.textContent = 'Copied! Paste in Messenger';
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy quote message';
      }, 3000);
    });
    actions.appendChild(copyBtn);

    statusEl.appendChild(actions);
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
    const token = (fd.get('cf-turnstile-response') || '').toString().trim();
    if (!token) {
      setStatus('is-err', 'Please wait for the verification check to finish, then try again.');
      return;
    }

    const serviceLabel = serviceEl && serviceEl.selectedOptions[0]
      ? serviceEl.selectedOptions[0].textContent.trim()
      : (fd.get('service') || '').toString().trim();

    const payload = {
      service: (fd.get('service') || '').toString().trim(),
      location: (fd.get('location') || '').toString().trim(),
      name: (fd.get('name') || '').toString().trim(),
      phone: (fd.get('phone') || '').toString().trim(),
      email: (fd.get('email') || '').toString().trim(),
      contact_pref: (fd.get('contact_pref') || '').toString().trim(),
      details: (fd.get('details') || '').toString().trim(),
      website: (fd.get('website') || '').toString(),
      source_page: document.referrer || window.location.href,
      'cf-turnstile-response': token,
    };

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
        if (payload.contact_pref === 'Messenger' && data.id) {
          renderMessengerSuccess(okMsg, data.id, serviceLabel, payload);
        } else {
          setStatus('is-ok', okMsg);
        }
        form.reset();
        if (serviceEl && validServices.includes(preset)) {
          serviceEl.value = preset;
        }
        syncContactRequirements();
        resetTurnstile();
      } else {
        setStatus('is-err', data.error || 'Could not send request. Please try again or email rmdonesa@gmail.com.');
        resetTurnstile();
      }
    } catch {
      setStatus('is-err', 'Network error while sending. Please try again or email rmdonesa@gmail.com.');
      resetTurnstile();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Quote Request';
    }
  });
})();
