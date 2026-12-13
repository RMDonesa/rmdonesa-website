// Login gate for redtop pages without their own login screen (generator, template, audit).
// Uses the same server session as the viewer (/redtop/viewer/auth.php). Reloads the page after login.
(function () {
  // Pages outside /redtop/ set data-auth on the script tag to use their own login endpoint.
  const AUTH = document.currentScript?.dataset.auth || '/redtop/viewer/auth.php';
  const post = (body) =>
    fetch(AUTH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then((r) => r.json());

  function showGate() {
    const wrap = document.createElement('div');
    wrap.style.cssText =
      'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(0,0,0,.6);font-family:system-ui,sans-serif;color-scheme:light dark';
    wrap.innerHTML =
      '<form style="background:Canvas;color:CanvasText;padding:24px;border-radius:12px;width:min(320px,90vw);' +
      'box-shadow:0 8px 32px rgba(0,0,0,.4)">' +
      '<h2 style="margin:0 0 12px;font-size:1.2rem">Voucher login</h2>' +
      '<input type="password" autocomplete="current-password" placeholder="Password" required ' +
      'style="width:100%;box-sizing:border-box;padding:10px;font-size:1rem;border-radius:8px;border:1px solid GrayText">' +
      '<p role="alert" style="color:#d33;min-height:1.2em;margin:8px 0;font-size:.9rem"></p>' +
      '<button type="submit" style="width:100%;padding:10px;font-size:1rem;border-radius:8px;border:0;' +
      'background:#0d6efd;color:#fff;cursor:pointer">Log in</button></form>';
    const form = wrap.querySelector('form');
    const input = wrap.querySelector('input');
    const msg = wrap.querySelector('[role=alert]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      msg.textContent = '';
      post({ password: input.value })
        .then((d) => (d.success ? location.reload() : (msg.textContent = 'Wrong password')))
        .catch(() => (msg.textContent = 'Server error, try again.'));
    });
    document.body.appendChild(wrap);
    input.focus();
  }

  function check() {
    post({ action: 'status' })
      .then((d) => { if (!d.success) showGate(); })
      .catch(showGate);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
  else check();
})();
