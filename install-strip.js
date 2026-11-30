(function(){
  // Install করা থাকলে আর দেখাবে না
  if (window.matchMedia('(display-mode: standalone)').matches) return;
  if (localStorage.getItem('suncity_installed') === '1') return;

  let deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', (e)=>{
    e.preventDefault();
    deferredPrompt = e;
  });

  function showStrip(){
    if (document.getElementById('suncity-install-strip')) return;
    // Install হয়ে গেলে দেখাবে না
    if (localStorage.getItem('suncity_installed') === '1') return;

    const div = document.createElement('div');
    div.id = 'suncity-install-strip';
    div.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#0f2040;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;font-family:inherit;box-shadow:0 2px 10px rgba(0,0,0,.3)';
    div.innerHTML = '<span style="font-weight:700">📱 <b style="color:#fff">sun</b><b style="color:#ff7a00">city</b> অ্যাপ Install করো</span><button id="suncity-install-btn" style="background:#ff7a00;color:#fff;border:0;border-radius:20px;padding:8px 16px;font-weight:700">Install</button><button id="suncity-install-close" style="background:transparent;color:#fff;border:0;font-size:18px">×</button>';
    document.body.prepend(div);

    // কাটলেও স্থায়ীভাবে যাবে না - 30 সেকেন্ড পরে আবার আসবে
    document.getElementById('suncity-install-close').onclick = ()=>{
      div.remove();
      setTimeout(showStrip, 30000);
    };

    document.getElementById('suncity-install-btn').onclick = async ()=>{
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          localStorage.setItem('suncity_installed','1');
          div.remove();
        } else {
          // Decline করলেও আবার আসবে
          setTimeout(showStrip, 30000);
        }
        deferredPrompt = null;
      } else {
        alert('Chrome এর উপরের 3 ডট > Install app > Install এ চাপ দাও');
        setTimeout(showStrip, 30000);
      }
    };
  }

  // প্রতিবার পেজ খুললে / লগইন করলে আবার আসবে
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ()=> setTimeout(showStrip, 800));
  } else {
    setTimeout(showStrip, 800);
  }

  // Install হয়ে গেলেই শুধু আর আসবে না
  window.addEventListener('appinstalled', ()=>{
    localStorage.setItem('suncity_installed','1');
    const el = document.getElementById('suncity-install-strip');
    if (el) el.remove();
  });
})();
