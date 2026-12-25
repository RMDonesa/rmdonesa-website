/* Phone menu for the shared header (styles: studio.css, "Phone menu").
   Without JavaScript the header keeps its short list of links. */
(() => {
  const nav = document.querySelector('.site-header .nav-links');
  if (!nav || document.getElementById('rmNavToggle')) return;

  const LINKS = [
    ['/', 'Home'],
    ['/services/', 'Services'],
    ['/automation/', 'Automation'],
    ['/demos/', 'Demos'],
    ['/builds/', 'Builds'],
    ['/3d-printing/', '3D Printing'],
    ['/quote/', 'Request a Quote'],
  ];

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'rmNavToggle';
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'rmNavMenu');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Menu</span>';

  const menu = document.createElement('div');
  menu.id = 'rmNavMenu';
  menu.className = 'nav-menu';
  menu.hidden = true;
  const path = window.location.pathname.replace(/index\.(html|php)$/, '');
  for (const [href, label] of LINKS) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (path === href) a.setAttribute('aria-current', 'page');
    menu.appendChild(a);
  }

  nav.append(btn, menu);
  nav.classList.add('has-menu');

  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', () => setOpen(menu.hidden));
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
  nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); }
  });
})();
