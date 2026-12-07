// === KOMAL ENTERPRISES - MOBILE & DESKTOP RESPONSIVE SECURITY LOCK ===
(function() {
  const PIN_KEY = 'komal_security_pin_v1';
  const UNLOCK_KEY = 'komal_unlocked_tab';
  const DEFAULT_PIN = '1234';
  let idleTimer = null;

  function getSavedPin() {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN;
  }

  window.encryptShopData = function(plain) {
    try {
      return 'ENC_' + btoa(unescape(encodeURIComponent(plain)));
    } catch (e) {
      return plain;
    }
  };

  window.decryptShopData = function(cipher) {
    try {
      if (typeof cipher === 'string' && cipher.startsWith('ENC_')) {
        return decodeURIComponent(escape(atob(cipher.slice(4))));
      }
      return cipher;
    } catch (e) {
      return cipher;
    }
  };

  window.lockShopApp = function() {
    sessionStorage.removeItem(UNLOCK_KEY);
    if (document.getElementById('komalLockScreen')) return;

    const ov = document.createElement('div');
    ov.id = 'komalLockScreen';
    ov.style.cssText = 'position:fixed; inset:0; width:100%; height:100dvh; background:#fbd3b3; z-index:2147483647; display:flex; justify-content:center; align-items:center; padding:14px; overflow-y:auto; box-sizing:border-box;';
    ov.innerHTML = `
      <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #ff9900; border-radius:18px; padding:22px 18px; width:92%; max-width:340px; text-align:center; box-shadow:0 12px 30px rgba(0,0,0,0.28); box-sizing:border-box; margin:auto;">
        <div style="font-size:36px; margin-bottom:4px;">🔐</div>
        <h2 style="color:#291004; font-size:19px; font-weight:800; margin:0 0 4px 0;">Komal Enterprises</h2>
        <p style="color:#7c2d12; font-size:12.5px; margin:0 0 14px 0;">ऐप खोलने के लिए Security PIN डालें</p>
        <input type="password" id="unlockPinInput" inputmode="numeric" pattern="[0-9]*" maxlength="8" placeholder="••••" style="width:100%; box-sizing:border-box; text-align:center; font-size:22px; letter-spacing:6px; padding:10px; border:2px solid #ff9900; border-radius:12px; margin-bottom:12px; background:#ffffff; color:#111827; outline:none;">
        <button type="button" id="unlockSubmitBtn" style="width:100%; box-sizing:border-box; background:linear-gradient(135deg,#ff9900,#ea580c); color:#111827; border:none; padding:11px; border-radius:12px; font-weight:800; font-size:15px; cursor:pointer; box-shadow:0 4px 10px rgba(234,88,12,0.25);">🔓 Unlock करें</button>
      </div>
    `;

    (document.body || document.documentElement).appendChild(ov);

    const inp = document.getElementById('unlockPinInput');
    const btn = document.getElementById('unlockSubmitBtn');

        function tryUnlock() {
      if (inp.value === getSavedPin()) {
        sessionStorage.setItem(UNLOCK_KEY, 'yes');
        localStorage.setItem('komal_unlock_until', String(Date.now() + 5 * 60 * 60 * 1000));
        ov.remove();
      } else {
        inp.value = '';
        inp.placeholder = '❌ गलत PIN';
        inp.style.borderColor = '#dc2626';
        inp.focus();
      }
    }

    btn.onclick = tryUnlock;
    inp.addEventListener('keydown', function(e) { if (e.key === 'Enter') tryUnlock(); });
    setTimeout(function() { inp.focus(); }, 100);
  };

  // जब 🔒 Lock बटन दबाया जाए तो तुरंत लॉक करें
  const origLock = window.lockShopApp;
  window.lockShopApp = function() {
    localStorage.removeItem('komal_unlock_until');
    origLock();
  };

  const unlockUntil = Number(localStorage.getItem('komal_unlock_until') || 0);
  if (Date.now() > unlockUntil) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', window.lockShopApp);
    } else {
      window.lockShopApp();
    }
  }
})();
