(function(){
  // অ্যাপ অলরেডি ইনস্টল থাকলে কিছুই দেখাবে না
  if (window.matchMedia('(display-mode: standalone)').matches) return;
  if (localStorage.getItem('suncity_installed') === '1') return;

  let deferredPrompt = null;
  let stripVisible = false;

  // ব্রাউজার রেডি হলে ইনস্টল ব্যানার দেখাবে
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); 
    deferredPrompt = e;
    showStrip();
  });

  function showStrip(){
    if (stripVisible) return;
    if (localStorage.getItem('suncity_installed') === '1') return;

    stripVisible = true;
    const div = document.createElement('div');
    div.id = 'suncity-install-strip';
    
    // একদম সিম্পল ও ক্লিন ডিজাইন
    div.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#0f2040;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;font-family:inherit;box-shadow:0 2px 10px rgba(0,0,0,.3)';
    
    div.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="font-size:20px">📱</span>
        <span style="font-weight:700;font-size:14px">Suncity অ্যাপটি ইনস্টল করুন</span>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        <button id="suncity-install-btn" style="background:#ff7a00;color:#fff;border:0;border-radius:20px;padding:7px 16px;font-weight:700;font-size:13px;cursor:pointer">Install</button>
        <button id="suncity-install-close" style="background:transparent;color:#9ca3af;border:0;font-size:22px;padding:0 5px;cursor:pointer">×</button>
      </div>
    `;
    
    document.body.prepend(div);

    // কেটে দিলে ৩ সেকেন্ড পর আবার আসবে (যতক্ষণ ইনস্টল না হবে)
    document.getElementById('suncity-install-close').onclick = () => {
      div.remove();
      stripVisible = false;
      setTimeout(() => { 
        if (localStorage.getItem('suncity_installed') !== '1' && deferredPrompt) {
          showStrip(); 
        }
      }, 3000);
    };

    // ইনস্টল বাটনে ক্লিক করলে ব্রাউজারের সিকিউরিটি পপআপ আসবে
    document.getElementById('suncity-install-btn').onclick = async () => {
      if (!deferredPrompt) {
        alert("আপনার ব্রাউজার ইনস্টলেশন সাপোর্ট করছে না। ব্রাউজারের মেনু (৩ ডট) থেকে 'Add to Home Screen' এ ক্লিক করুন।");
        return;
      }
      
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        localStorage.setItem('suncity_installed', '1');
        div.remove();
        stripVisible = false;
      } else {
        div.remove();
        stripVisible = false;
      }
      deferredPrompt = null;
    };
  }

  // ইনস্টল সফল হলে
  window.addEventListener('appinstalled', () => {
    localStorage.setItem('suncity_installed', '1');
    const el = document.getElementById('suncity-install-strip');
    if (el) el.remove();
    stripVisible = false;
    deferredPrompt = null;
  });
})();
