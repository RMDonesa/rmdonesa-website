/* DNS & Connection Cache Reset utility logic */
(function () {
  'use strict';

  let activeInternalUrl = '';

  function initDnsReset() {
    const ua = navigator.userAgent;
    let os = 'Desktop';
    let browser = 'Unknown';
    let cmd = '';
    let steps = [];
    let browserNote = '';
    activeInternalUrl = '';

    const isMac = /Macintosh|Mac OS X/i.test(ua);
    const isWin = /Windows/i.test(ua);
    const isLinux = /Linux/i.test(ua) && !/Android/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);

    const isEdge = /Edg\//i.test(ua);
    const isChrome = /Chrome\//i.test(ua) && !isEdge;
    const isFirefox = /Firefox\//i.test(ua);
    const isSafari = /Safari\//i.test(ua) && !isChrome && !isEdge;

    if (isMac) {
      os = 'macOS';
      steps = [
        'Press <kbd>Cmd + Space</kbd>, type <strong>Terminal</strong>, and press <strong>Enter</strong>.',
        'Click <strong>Copy Command</strong> above.',
        'Paste into Terminal (<kbd>Cmd + V</kbd>), press <strong>Enter</strong>, and enter your Mac password if prompted.',
      ];
      if (isEdge) {
        cmd = 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder; killall "Microsoft Edge" 2>/dev/null; sleep 1; open -a "Microsoft Edge"';
      } else if (isChrome) {
        cmd = 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder; killall "Google Chrome" 2>/dev/null; sleep 1; open -a "Google Chrome"';
      } else {
        cmd = 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder';
      }
    } else if (isWin) {
      os = 'Windows';
      steps = [
        'Press <kbd>Win + R</kbd>, type <strong>cmd</strong>, and press <kbd>Ctrl + Shift + Enter</kbd> (Run as Admin).',
        'Click <strong>Copy Command</strong> above.',
        'Right-click inside Command Prompt to paste, then press <strong>Enter</strong>.',
      ];
      if (isEdge) {
        cmd = 'ipconfig /flushdns && taskkill /F /IM msedge.exe /T 2>nul & timeout /t 1 /nobreak >nul & start msedge';
      } else if (isChrome) {
        cmd = 'ipconfig /flushdns && taskkill /F /IM chrome.exe /T 2>nul & timeout /t 1 /nobreak >nul & start chrome';
      } else {
        cmd = 'ipconfig /flushdns';
      }
    } else if (isLinux) {
      os = 'Linux';
      steps = [
        'Open Terminal (<kbd>Ctrl + Alt + T</kbd>).',
        'Copy and paste the command below, then press <strong>Enter</strong>.',
      ];
      cmd = 'sudo resolvectl flush-caches || sudo systemd-resolve --flush-caches';
    } else if (isAndroid || isIOS) {
      os = isAndroid ? 'Android' : 'iOS';
      steps = [
        'Swipe down notifications / Control Center.',
        'Toggle <strong>Airplane Mode ON</strong> for 5 seconds, then turn it <strong>OFF</strong>.',
        'Force-quit your browser and app from the switcher, then reopen.',
      ];
      cmd = '# Mobile devices do not run terminal DNS commands directly.\n# Toggling Airplane Mode forces a fresh DHCP lease and clears DNS tables.';
    }

    if (isEdge) {
      browser = 'Microsoft Edge';
      activeInternalUrl = 'edge://net-internals/#sockets';
      browserNote = 'Edge keeps active socket pools and DNS caches in memory even after an OS flush. Open the URL below in a new tab, then click <strong>Flush socket pools</strong> and <strong>Clear host cache</strong>.';
    } else if (isChrome) {
      browser = 'Google Chrome';
      activeInternalUrl = 'chrome://net-internals/#sockets';
      browserNote = 'Chrome keeps independent socket pools and DNS caches in memory. Open the URL below in a new tab, then click <strong>Flush socket pools</strong> and <strong>Clear host cache</strong>.';
    } else if (isFirefox) {
      browser = 'Mozilla Firefox';
      browserNote = 'Firefox maintains an internal cache that expires every 60 seconds. Fully quit and reopen Firefox to clear it immediately.';
    } else if (isSafari) {
      browser = 'Apple Safari';
      browserNote = 'Safari uses macOS native resolver (<code>mDNSResponder</code>). Running Step 1 clears Safari automatically.';
    } else {
      browserNote = 'Restart your browser after flushing your OS resolver to clear any in-memory sockets.';
    }

    document.getElementById('client-os-text').textContent = os;
    document.getElementById('client-browser-text').textContent = browser;
    document.getElementById('os-flush-command').textContent = cmd;
    document.getElementById('os-steps-list').innerHTML = steps.map((s) => `<li>${s}</li>`).join('');
    document.getElementById('browser-instructions-text').innerHTML = browserNote;

    const urlBox = document.getElementById('browser-url-box');
    const urlEl = document.getElementById('browser-internal-url');
    if (activeInternalUrl) {
      urlBox.hidden = false;
      urlEl.textContent = activeInternalUrl;
    } else {
      urlBox.hidden = true;
    }

    runDnsProbes();
  }

  function testProbeTarget(url, ledId, rttId) {
    const led = document.getElementById(ledId);
    const rtt = document.getElementById(rttId);
    rtt.textContent = 'Probing...';
    led.className = 'probe-led is-wait';

    const start = performance.now();
    fetch(url, { mode: 'no-cors', cache: 'no-store' })
      .then(() => {
        const elapsed = Math.round(performance.now() - start);
        rtt.textContent = `${elapsed} ms (OK)`;
        led.className = 'probe-led is-ok';
      })
      .catch(() => {
        rtt.textContent = 'Sinkholed / Blocked';
        led.className = 'probe-led is-fail';
      });
  }

  function runDnsProbes() {
    const t = Date.now();
    testProbeTarget(`https://discord.com/favicon.ico?${t}`, 'probe-discord-led', 'probe-discord-rtt');
    testProbeTarget(`https://1.1.1.1/cdn-cgi/trace?${t}`, 'probe-cf-led', 'probe-cf-rtt');
    testProbeTarget(`https://www.google.com/favicon.ico?${t}`, 'probe-google-led', 'probe-google-rtt');
  }

  document.addEventListener('DOMContentLoaded', () => {
    initDnsReset();

    const retestBtn = document.getElementById('btn-retest');
    const copyDnsBtn = document.getElementById('btn-copy-dns');
    const copyUrlBtn = document.getElementById('btn-copy-url');
    const toast = document.getElementById('copy-toast');

    retestBtn.addEventListener('click', runDnsProbes);

    copyDnsBtn.addEventListener('click', () => {
      const text = document.getElementById('os-flush-command').textContent;
      navigator.clipboard.writeText(text).then(() => {
        toast.textContent = 'Command copied to clipboard.';
        setTimeout(() => { toast.textContent = ''; }, 2500);
      });
    });

    copyUrlBtn.addEventListener('click', () => {
      if (!activeInternalUrl) return;
      navigator.clipboard.writeText(activeInternalUrl).then(() => {
        copyUrlBtn.textContent = 'Copied';
        setTimeout(() => { copyUrlBtn.textContent = 'Copy URL'; }, 2000);
      });
    });
  });
})();
