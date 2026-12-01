(function(){
  'use strict';

  var KEY = 'suncity_installed';
  var ua = navigator.userAgent || '';

  function flagGet(){ try { return localStorage.getItem(KEY) === '1'; } catch(e){ return false; } }
  function flagSet(){ try { localStorage.setItem(KEY, '1'); } catch(e){} }
  function flagDel(){ try { localStorage.removeItem(KEY); } catch(e){} }

  // অ্যাপ হিসেবে খোলা থাকলে কিছুই দেখাবে না
  function isStandalone(){
    try {
      return window.matchMedia('(display-mode: standalone)').matches ||
             window.matchMedia('(display-mode: fullscreen)').matches ||
             window.matchMedia('(display-mode: minimal-ui)').matches ||
             window.navigator.standalone === true;
    } catch(e){ return false; }
  }
  if (isStandalone()) return;

  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isMobile = isIOS || isAndroid;
  // Facebook / Messenger / Instagram / WhatsApp ইত্যাদির ভেতরের ব্রাউজার (এখানে ইনস্টল হয় না)
  var inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|MicroMessenger|Messenger|WhatsApp|Snapchat|TikTok|BytedanceWebview|; wv\)/i.test(ua) ||
              (isIOS && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));

  var deferredPrompt = null;
  var stripVisible = false;
  var installedNow = false;

  // ব্রাউজার ইনস্টল ইভেন্ট দিলে (মানে অ্যাপ ইনস্টল করা নেই)
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault();
    deferredPrompt = e;
    installedNow = false;
    flagDel(); // আগে ইনস্টল করে মুছে ফেললে পুরোনো ফ্ল্যাগ সরিয়ে দেয়
    showStrip();
  });

  window.addEventListener('appinstalled', function(){
    installedNow = true;
    flagSet();
    deferredPrompt = null;
    removeStrip();
  });

  function canShow(){
    if (installedNow || isStandalone()) return false;
    if (deferredPrompt) return true;
    // ইভেন্ট না এলেও মোবাইলে দেখাবে (ইনস্টলের পথ বলে দেবে)
    return isMobile && !flagGet();
  }

  function removeStrip(){
    var el = document.getElementById('suncity-install-strip');
    if (el) el.remove();
    stripVisible = false;
  }

  // কেটে দিলে ৩ সেকেন্ড পর আবার আসবে (যতক্ষণ ইনস্টল না হবে)
  function hideAndReturn(){
    removeStrip();
    setTimeout(function(){ if (canShow()) showStrip(); }, 3000);
  }

  function closeHelp(){
    var h = document.getElementById('suncity-install-help');
    if (h) h.remove();
  }

  function showHelp(){
    closeHelp();
    var msg, extraBtn = '';
    if (inApp && isIOS) {
      msg = 'এই ব্রাউজারে ইনস্টল হয় না।<br>১) ওপরে বা নিচে মেনু (⋯) চাপুন<br>২) <b>Safari-তে খুলুন</b> চাপুন<br>৩) Safari-তে Share (⬆) চাপুন<br>৪) <b>Add to Home Screen</b> চাপুন';
    } else if (inApp) {
      msg = 'এই ব্রাউজারে ইনস্টল হয় না। নিচের বাটনে চাপ দিয়ে Chrome-এ খুলুন, তারপর আবার <b>Install</b> চাপুন।<br><br>না খুললে ওপরের ডানের মেনু (⋮) থেকে <b>ব্রাউজারে খুলুন</b> চাপুন।';
      extraBtn = '<button id="suncity-open-chrome" style="margin-top:12px;width:100%;background:#ff7a00;color:#fff;border:0;border-radius:20px;padding:10px;font-weight:700;font-size:14px;cursor:pointer">Chrome-এ খুলুন</button>';
    } else if (isIOS) {
      msg = 'ইনস্টল করতে:<br>১) Safari-তে নিচের Share (⬆) বাটন চাপুন<br>২) <b>Add to Home Screen</b> চাপুন<br>৩) <b>Add</b> চাপুন';
    } else {
      msg = 'ইনস্টল করতে:<br>১) ব্রাউজারের মেনু (⋮) চাপুন<br>২) <b>Install app</b> অথবা <b>Add to Home screen</b> চাপুন';
    }
    var box = document.createElement('div');
    box.id = 'suncity-install-help';
    box.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font-family:inherit';
    box.innerHTML =
      '<div style="background:#0f2040;color:#fff;width:100%;max-width:430px;border-radius:18px 18px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));font-size:14px;line-height:1.6">' +
        '<div style="font-weight:700;font-size:16px;margin-bottom:8px">📱 Suncity অ্যাপ ইনস্টল</div>' +
        '<div>' + msg + '</div>' + extraBtn +
        '<button id="suncity-help-close" style="margin-top:12px;width:100%;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:20px;padding:10px;font-weight:700;font-size:14px;cursor:pointer">ঠিক আছে</button>' +
      '</div>';
    document.body.appendChild(box);
    box.onclick = function(ev){ if (ev.target === box) closeHelp(); };
    document.getElementById('suncity-help-close').onclick = closeHelp;
    var oc = document.getElementById('suncity-open-chrome');
    if (oc) oc.onclick = function(){
      var proto = location.protocol.replace(':', '');
      window.location.href = 'intent://' + location.host + location.pathname + location.search +
        '#Intent;scheme=' + proto + ';package=com.android.chrome;end';
    };
  }

  function showStrip(){
    if (stripVisible || !document.body) return;
    if (!canShow()) return;
    if (document.getElementById('suncity-install-strip')) return;

    stripVisible = true;
    var div = document.createElement('div');
    div.id = 'suncity-install-strip';

    // একদম সিম্পল ও ক্লিন ডিজাইন
    div.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#0f2040;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;font-family:inherit;box-shadow:0 2px 10px rgba(0,0,0,.3)';

    div.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;">' +
        '<span style="font-size:20px">📱</span>' +
        '<span style="font-weight:700;font-size:14px">Suncity অ্যাপটি ইনস্টল করুন</span>' +
      '</div>' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
        '<button id="suncity-install-btn" style="background:#ff7a00;color:#fff;border:0;border-radius:20px;padding:7px 16px;font-weight:700;font-size:13px;cursor:pointer">Install</button>' +
        '<button id="suncity-install-close" style="background:transparent;color:#9ca3af;border:0;font-size:22px;padding:0 5px;cursor:pointer">×</button>' +
      '</div>';

    document.body.prepend(div);

    document.getElementById('suncity-install-close').onclick = hideAndReturn;

    // ইনস্টল বাটনে ক্লিক করলে ব্রাউজারের সিকিউরিটি পপআপ আসবে
    document.getElementById('suncity-install-btn').onclick = async function(){
      if (!deferredPrompt) { showHelp(); return; }
      var p = deferredPrompt;
      deferredPrompt = null; // একটি ইভেন্ট একবারই ব্যবহার করা যায়
      try {
        p.prompt();
        var choice = await p.userChoice;
        if (choice && choice.outcome === 'accepted') {
          installedNow = true;
          flagSet();
          removeStrip();
          return;
        }
      } catch(e){}
      hideAndReturn();
    };
  }

  // ইভেন্ট দেরিতে বা একেবারেই না এলেও মোবাইলে স্ট্রিপ দেখাবে
  function boot(){
    setTimeout(function(){ if (canShow()) showStrip(); }, 2000);
  }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
