/* Suncity install strip (v2.1: the button always says Install, one tap installs)
   - shows a small "Get the Suncity app" bar on phones until the app is installed
   - the x button hides it for the current visit only; it comes back on the next visit and again after a login
   - it never shows inside the installed app, and never again once the app was installed
   Put this file next to index.html and add one line before </body>:
   <script src="install-strip.js"></script>
*/
(function () {
  if (window.__istV2) return;
  window.__istV2 = true;

  var INSTALLED = 'sc_installed';      // remembered forever on this browser
  var CLOSED = 'sc_ist_closed';        // remembered for this visit only (sessionStorage)

  function lsGetRaw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSetRaw(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  // the old version remembered the x press forever, so forget that
  try { localStorage.removeItem('sc_install_hide'); } catch (e) {}

  function standalone() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true || !!window.Capacitor;
  }
  function installed() { return lsGetRaw(INSTALLED) === '1' || standalone(); }
  if (standalone()) { lsSetRaw(INSTALLED, '1'); return; }

  var ua = navigator.userAgent;
  var ios = /iphone|ipad|ipod/i.test(ua);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(ua);
  function bn() { try { return JSON.parse(localStorage.getItem('sc_lang')) === 'BN'; } catch (e) { return false; } }
  function T(en, b) { return bn() ? b : en; }

  // catch the browser's install offer (Android Chrome) in case the page did not already
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__bip = e; render(); });
  window.addEventListener('bip', function () { render(); });
  window.addEventListener('appinstalled', function () { lsSetRaw(INSTALLED, '1'); window.__bip = null; remove(); });

  var css = document.createElement('style');
  css.textContent =
    '.istrip2{display:flex;align-items:center;gap:10px;background:var(--soft,#FFF0E4);color:var(--ink,#17233A);border-bottom:1px solid var(--line,#E8EAF0);padding:9px 14px;font-size:13px;line-height:1.3;font-family:inherit}' +
    '.istrip2 img{width:34px;height:34px;border-radius:9px;flex:none}' +
    '.istrip2 .itx{flex:1;min-width:0}.istrip2 .itx b{display:block;font-size:13px}.istrip2 .itx span{color:var(--muted,#6E7B8E);font-size:12px}' +
    '.istrip2 .ibtn{background:var(--orange,#FF6A00);color:#fff;border:0;border-radius:99px;padding:7px 14px;font-weight:700;font-size:12px;white-space:nowrap;cursor:pointer;font-family:inherit}' +
    '.istrip2 .ix{background:none;border:0;font-size:20px;line-height:1;color:var(--muted,#6E7B8E);padding:2px 4px;cursor:pointer}' +
    '.ist2-ov{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.5);display:flex;align-items:flex-start;justify-content:center;padding:70px 12px 12px}' +
    '.ist2-pn{width:100%;max-width:406px;max-height:78vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#17233A);border:1px solid var(--line,#E8EAF0);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:14px}' +
    '.ist2-pn .hd{display:flex;align-items:center;justify-content:space-between}.ist2-pn .hd b{font-size:17px}' +
    '.ist2-pn .cl{background:var(--chip,#F1F4F8);color:inherit;border:0;border-radius:99px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}' +
    '.ist2-pn .wn{background:#FFE9EA;color:#9B1C20;border-radius:10px;padding:8px 10px;font-size:12px}' +
    '.ist2-pn .done{background:none;border:0;color:var(--muted,#6E7B8E);text-decoration:underline;font-size:12px;cursor:pointer;font-family:inherit;align-self:center}' +
    '.ist2-pn ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px}' +
    '@media (min-width:900px){.istrip2{display:none}}';
  document.head.appendChild(css);

  var strip = document.createElement('div');
  strip.className = 'istrip2';
  var visible = true;

  function remove() { visible = false; if (strip.parentNode) strip.parentNode.removeChild(strip); }

  function openHow() {
    var steps = ios
      ? [T('Open this page in Safari.', 'এই পেজটা Safari তে খুলুন।'),
         T('Tap the Share button (a square with an arrow) at the bottom.', 'নিচের শেয়ার বাটনে (তীর সহ চার কোনা) চাপুন।'),
         T('Scroll down and tap "Add to Home Screen".', 'নিচে স্ক্রল করে "Add to Home Screen" এ চাপুন।'),
         T('Tap "Add". The Suncity icon appears on your home screen.', '"Add" চাপুন। হোম স্ক্রিনে সানসিটি আইকন চলে আসবে।')]
      : [T('Open this page in Chrome.', 'এই পেজটা Chrome এ খুলুন।'),
         T('Tap the ⋮ menu at the top right.', 'ওপরে ডানের ⋮ মেনুতে চাপুন।'),
         T('Tap "Install app" or "Add to Home screen".', '"Install app" বা "Add to Home screen" এ চাপুন।'),
         T('Tap "Install". The Suncity icon appears on your home screen.', '"Install" চাপুন। হোম স্ক্রিনে সানসিটি আইকন চলে আসবে।')];
    var ov = document.createElement('div');
    ov.className = 'ist2-ov';
    var html = '<div class="ist2-pn"><div class="hd"><b></b><button class="cl"></button></div>';
    if (inApp) html += '<div class="wn"></div>';
    html += '<ol>' + steps.map(function () { return '<li></li>'; }).join('') + '</ol><button class="done"></button></div>';
    ov.innerHTML = html;
    ov.querySelector('b').textContent = T('Install Suncity', 'সানসিটি ইনস্টল করুন');
    ov.querySelector('.cl').textContent = T('Close', 'বন্ধ');
    ov.querySelector('.done').textContent = T('I have already installed it', 'আমি ইনস্টল করে ফেলেছি');
    if (inApp) ov.querySelector('.wn').textContent = T('You are inside the Facebook / Messenger browser. Tap the ⋮ or ⋯ menu and choose "Open in browser" first.', 'আপনি ফেসবুক/মেসেঞ্জারের ব্রাউজারে আছেন। আগে ⋮ বা ⋯ মেনু চেপে "Open in browser" বেছে নিন।');
    var lis = ov.querySelectorAll('li');
    for (var i = 0; i < lis.length; i++) lis[i].textContent = steps[i];
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.cl').addEventListener('click', close);
    ov.querySelector('.done').addEventListener('click', function () { lsSetRaw(INSTALLED, '1'); close(); remove(); });
    document.body.appendChild(ov);
  }

  function install() {
    var e = window.__bip;
    if (!e) { openHow(); return; }
    e.prompt();
    Promise.resolve(e.userChoice).catch(function () {}).then(function () { window.__bip = null; render(); });
  }

  var lastLang = null;
  function render() {
    if (!visible) return;
    lastLang = bn();
    strip.innerHTML = '<img src="icon-192.png" alt=""><div class="itx"><b></b><span></span></div><button class="ibtn"></button><button class="ix" aria-label="Close">×</button>';
    strip.querySelector('b').textContent = T('Get the Suncity app', 'সানসিটি অ্যাপ নিন');
    strip.querySelector('span').textContent = T('Opens full screen from your home screen', 'হোম স্ক্রিন থেকে ফুল স্ক্রিনে খোলে');
    var btn = strip.querySelector('.ibtn');
    btn.textContent = T('Install', 'ইনস্টল');
    // one tap: install straight away when the browser allows it, otherwise show the short steps
    btn.addEventListener('click', function () { if (window.__bip) install(); else openHow(); });
    // the x hides the bar for this visit only
    strip.querySelector('.ix').addEventListener('click', function () { ssSet(CLOSED, '1'); remove(); });
  }

  function mount() {
    var h = document.querySelector('header');
    if (!h) return false;
    if (strip.parentNode !== h.parentNode || strip.previousElementSibling !== h) h.insertAdjacentElement('afterend', strip);
    return true;
  }

  function show() {
    if (installed()) return;
    visible = true;
    render();
    var tries = 0;
    var iv = setInterval(function () { if (mount() || ++tries > 80) clearInterval(iv); }, 250);
  }

  // login detection: the shop keeps its login in localStorage under a key like sb-xxxx-auth-token
  function signedIn() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.+-auth-token$/.test(k)) {
          var v = JSON.parse(localStorage.getItem(k));
          return !!(v && (v.access_token || (v.currentSession && v.currentSession.access_token)));
        }
      }
    } catch (e) {}
    return false;
  }

  var wasIn = signedIn();
  setInterval(function () {
    // remove the bar of the old version if it is still pasted in index.html
    var old = document.querySelectorAll('.istrip');
    for (var i = 0; i < old.length; i++) if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);

    if (installed()) { remove(); return; }
    var now = signedIn();
    if (now && !wasIn) { ssDel(CLOSED); if (!visible || !strip.parentNode) show(); }   // came back after a login
    wasIn = now;
    if (visible && strip.parentNode && bn() !== lastLang) render();                     // keep the language in step
  }, 1000);

  if (ssGet(CLOSED) !== '1') show(); else visible = false;
})();
