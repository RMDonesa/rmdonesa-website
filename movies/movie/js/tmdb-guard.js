// Loads the TMDB token, then the app, and shows a banner when TMDB can't be reached.
// - tmdb-config.js is fetched with a cache-buster, so a deploy never leaves a stale/missing token.
// - The app script only starts after the token is in place (no "Bearer undefined" requests).
// - A rejected token (HTTP 401) or a failed load shows a visible error instead of empty rows.
(function () {
  var APP_SRC = 'movie/js/app_updated5.js';
  var CONFIG_SRC = 'movie/js/tmdb-config.js';
  var TMDB_HOST = 'api.themoviedb.org';
  var shown = false;

  function showError(msg) {
    if (shown) return;
    shown = true;
    var box = document.createElement('div');
    box.id = 'tmdb-error';
    box.setAttribute('role', 'alert');
    box.style.cssText =
      'margin:16px 4%;padding:14px 16px;border-radius:8px;' +
      'background:#2a1214;border:1px solid var(--NetflixRed,#e50914);' +
      'color:#f5d0d2;font-size:.95rem;line-height:1.5';
    box.innerHTML = '<strong>Movies could not load.</strong> ' + msg +
      ' <button type="button" style="margin-left:8px;padding:4px 12px;border-radius:6px;' +
      'border:1px solid #f5d0d2;background:none;color:#fff;cursor:pointer">Reload</button>';
    box.querySelector('button').onclick = function () { location.reload(); };
    var host = document.querySelector('.container') || document.body;
    host.insertBefore(box, host.firstChild);
  }

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function fail(msg) { onReady(function () { showError(msg); }); }

  // Watch TMDB responses: a 401 means the token is missing or no longer valid.
  var origFetch = window.fetch;
  window.fetch = function (input) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    return origFetch.apply(this, arguments).then(function (res) {
      if (res.status === 401 && url.indexOf(TMDB_HOST) !== -1) {
        fail('The movie database rejected the site key. Please try again later.');
      }
      return res;
    });
  };
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    if (String(url).indexOf(TMDB_HOST) !== -1) {
      this.addEventListener('load', function () {
        if (this.status === 401) fail('The movie database rejected the site key. Please try again later.');
      });
    }
    return origOpen.apply(this, arguments);
  };

  function load(src, done, onErr) {
    var s = document.createElement('script');
    s.src = src + '?v=' + Date.now();
    s.onload = done;
    s.onerror = onErr;
    document.head.appendChild(s);
  }

  load(CONFIG_SRC, function () {
    if (!window.TMDB_TOKEN) {
      fail('The site key is missing. Please try again later.');
      return;
    }
    load(APP_SRC, null, function () { fail('The app script did not load. Check your connection.'); });
  }, function () {
    fail('The site key could not be loaded. Check your connection.');
  });
})();
