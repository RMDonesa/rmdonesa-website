(() => {
  const form = document.getElementById('quoteForm');
  const statusEl = document.getElementById('quoteStatus');
  const submitBtn = document.getElementById('quoteSubmit');
  const serviceEl = document.getElementById('service');
  if (!form || !statusEl || !submitBtn) return;

  const params = new URLSearchParams(window.location.search);
  const preset = (params.get('service') || '').toLowerCase();
  const validServices = ['solar', 'mikrotik', 'iot', '3d-printing', 'other'];
  if (serviceEl && validServices.includes(preset)) {
    serviceEl.value = preset;
  }

  function setStatus(kind, msg) {
    statusEl.className = 'form-status is-visible ' + kind;
    statusEl.textContent = msg;
  }

  function resetTurnstile() {
    if (window.turnstile && typeof window.turnstile.reset === 'function') {
      window.turnstile.reset();
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const fd = new FormData(form);
    const token = (fd.get('cf-turnstile-response') || '').toString().trim();
    if (!token) {
      setStatus('is-err', 'Please wait for the verification check to finish, then try again.');
      return;
    }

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
        setStatus('is-ok', data.message || 'Quote request received. I will get back to you shortly.');
        form.reset();
        if (serviceEl && validServices.includes(preset)) {
          serviceEl.value = preset;
        }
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
