(function(){
  if (window.matchMedia('(display-mode: standalone)').matches) return;
  if (localStorage.getItem('suncity_installed')) return;
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e)=>{
    e.preventDefault();
    deferredPrompt = e;
    showStrip();
  });
  function showStrip(){
    if (document.getElementById('suncity-install-strip')) return;
    const div = document.createElement('div');
    div.id = 'suncity-install-strip';
    div.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#0f2040;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;font-family:inherit;box-shadow:0 2px 10px rgba(0,0,0,.3)';
    div.innerHTML = '<span style="font-weight:700">📱 <b style="color:#fff">sun</b><b style="color:#ff7a00">city</b> অ্যাপ Install করো</span><button id="suncity-install-btn" style="background:#ff7a00;color:#fff;border:0;border-radius:20px;padding:8px 16px;font-weight:700">Install</button><button id="suncity-install-close" style="background:transparent;color:#fff;border:0;font-size:18px">×</button>';
    document.body.prepend(div);
    document.getElementById('suncity-install-close').onclick = ()=> div.remove();
    document.getElementById('suncity-install-btn').onclick = async ()=>{
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') { localStorage.setItem('suncity_installed','1'); div.remove(); }
        deferredPrompt = null;
      } else {
        alert('Chrome এর উপরের 3 ডট > Install app > Install এ চাপ দাও');
      }
    };
  }
  setTimeout(()=>{ if(deferredPrompt) showStrip(); }, 1000);
  window.addEventListener('appinstalled', ()=>{ localStorage.setItem('suncity_installed','1'); const el=document.getElementById('suncity-install-strip'); if(el) el.remove(); });
})();
