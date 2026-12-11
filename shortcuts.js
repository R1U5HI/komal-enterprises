// === KOMAL ENTERPRISES - MASTER SHORTCUTS, POPUPS & MULTI-DELETE ENGINE ===
(function() {
  // 1. Auto-Close Toast Alert (2 सेकंड में अपने आप बंद होगा)
  window.alert = function(msg) {
    const old = document.getElementById('komalAutoToast');
    if (old) old.remove();
    const isErr = String(msg).includes('⚠️') || String(msg).includes('❌');
    const col = isErr ? '#dc2626' : '#16a34a';
    const box = document.createElement('div');
    box.id = 'komalAutoToast';
    box.className = 'no-print';
    box.style.cssText = `position:fixed; top:16px; left:50%; transform:translateX(-50%); background:#fdf4ef; border:2px solid #f3c3a0; border-top:5px solid ${col}; border-radius:14px; padding:12px 18px; width:92%; max-width:360px; box-shadow:0 10px 25px rgba(0,0,0,0.25); z-index:999999; text-align:center; cursor:pointer;`;
    box.onclick = () => box.remove();
    box.innerHTML = `<div style="font-size:10.5px; font-weight:800; color:${col}; margin-bottom:4px;">KOMAL ENTERPRISES</div><div style="font-size:14px; font-weight:700; color:#291004; white-space:pre-line;">${msg}</div>`;
    document.body.appendChild(box);
    setTimeout(() => { if (box && box.parentNode) box.remove(); }, 2000);
  };

  // 2. Keyboard Shortcuts
  const CUSTOM_SC_KEY = 'komal_custom_shortcuts_v1';
  function getCustomShortcuts() { try { return JSON.parse(localStorage.getItem(CUSTOM_SC_KEY) || '[]'); } catch (e) { return []; } }
  function runShortcutAction(act) {
    if (act === 'home') window.location.href = 'index.html';
    else if (act === 'sales') window.location.href = 'sales.html';
    else if (act === 'purchase') window.location.href = 'Purchase.html';
    else if (act === 'stock') window.location.href = 'stock.html';
    else if (act === 'statement') window.location.href = 's.html';
    else if (act === 'contacts') window.location.href = 'contacts.html';
    else if (act === 'record') window.location.href = 'record.html';
    else if (act === 'overview') window.location.href = 'overview.html';
    else if (act === 'tools') openThreeDotPopup();
    else if (act === 'newbill' && typeof resetBill === 'function') resetBill();
    else if (act === 'addrow' && typeof addRow === 'function') addRow();
    else if (act === 'save') {
      if (typeof saveBill === 'function') saveBill();
      else if (typeof savePurchaseBill === 'function') savePurchaseBill();
      else if (typeof saveStmtPayment === 'function') saveStmtPayment();
    }
    else if (act === 'print') { if (typeof saveAndPrint === 'function') saveAndPrint(); else window.print(); }
    else if (act === 'lock' && typeof window.lockShopApp === 'function') window.lockShopApp();
  }

  document.addEventListener('keydown', function(e) {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isTyping = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
    if (e.key === 'F1') { e.preventDefault(); if (window.openShortcutHelpModal) window.openShortcutHelpModal(); return; }

    for (const cs of getCustomShortcuts()) {
      const needAlt = cs.combo.startsWith('Alt+'), needCtrl = cs.combo.startsWith('Ctrl+');
      const mainKey = cs.combo.replace('Alt+', '').replace('Ctrl+', '').toLowerCase();
      if (e.altKey === needAlt && e.ctrlKey === needCtrl && e.key.toLowerCase() === mainKey) { e.preventDefault(); runShortcutAction(cs.action); return; }
    }

    if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); runShortcutAction('save'); return; }
    if (e.ctrlKey && e.key.toLowerCase() === 'p') { e.preventDefault(); runShortcutAction('print'); return; }

    if (e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'h' || k === 'm') { e.preventDefault(); runShortcutAction('home'); }
      else if (k === 'b') { e.preventDefault(); window.history.back(); }
      else if (k === 's') { e.preventDefault(); runShortcutAction('sales'); }
      else if (k === 'p') { e.preventDefault(); runShortcutAction('purchase'); }
      else if (k === 'i') { e.preventDefault(); runShortcutAction('stock'); }
      else if (k === 'c') { e.preventDefault(); runShortcutAction('contacts'); }
      else if (k === 'k') { e.preventDefault(); runShortcutAction('statement'); }
      else if (k === 'r') { e.preventDefault(); runShortcutAction('record'); }
      else if (k === 'o') { e.preventDefault(); runShortcutAction('overview'); }
      else if (k === 't' || e.key === '.') { e.preventDefault(); runShortcutAction('tools'); }
      else if (k === 'l') { e.preventDefault(); runShortcutAction('lock'); }
      else if (k === 'n') { e.preventDefault(); runShortcutAction('newbill'); }
      else if (k === 'a') { e.preventDefault(); runShortcutAction('addrow'); }
    }
    if (e.key === 'Escape') {
      const m0 = document.getElementById('komalShortcutModal'); if (m0) { m0.remove(); return; }
      const m1 = document.getElementById('komalDeleteModal'); if (m1) { m1.remove(); return; }
      const m2 = document.getElementById('komalThreeDotModal'); if (m2) { m2.remove(); return; }
      if (!isTyping && !window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') window.location.href = 'index.html';
    }
  });


  // 3. Floating Corner Three-Dot (⋮) Tools Button & Direct New Bill Handler
  window.addEventListener('DOMContentLoaded', function() {
    if (!document.getElementById('komalThreeDotBtn')) {
      const btn = document.createElement('button');
      btn.id = 'komalThreeDotBtn';
      btn.className = 'no-print';
      btn.type = 'button';
      btn.innerHTML = '⋮';
      btn.style.cssText = 'position:fixed; bottom:16px; right:16px; width:44px; height:44px; border-radius:50%; background:linear-gradient(135deg,#ff9900,#ea580c); color:#111827; border:2px solid #fff; font-size:21px; font-weight:900; cursor:pointer; z-index:2147483646; box-shadow:0 4px 12px rgba(0,0,0,0.28); display:flex; align-items:center; justify-content:center;';
      btn.onclick = openThreeDotPopup;
      document.body.appendChild(btn);
    }

    // Powered by Netlify बैज को जड़ से हटाएं (Shadow DOM सहित)
    function killNetlifyBadge() {
      document.querySelectorAll('*').forEach(el => {
        if (el.id === 'komalThreeDotBtn' || el.closest('#komalThreeDotModal') || el.closest('#komalDeleteModal')) return;
        const tag = el.tagName ? el.tagName.toLowerCase() : '';
        if (tag.includes('netlify') || (el.shadowRoot && el.shadowRoot.innerHTML.toLowerCase().includes('netlify'))) {
          el.remove();
        }
      });
    }
    killNetlifyBadge();
    setInterval(killNetlifyBadge, 500);

    // New Bill दबाते ही बिना किसी पॉपअप या सवाल के सीधा नया खाली बिल खोलें
    document.querySelectorAll('button').forEach(btn => {
      const oc = btn.getAttribute('onclick') || '';
      if (oc.includes('क्या आप नया खाली बिल खोलना चाहते हैं') || /new\s*bill/i.test(btn.innerText)) {
        btn.removeAttribute('onclick');
        btn.onclick = function() {
          sessionStorage.setItem('komal_unlocked_tab', 'yes');
          localStorage.removeItem('komal_view_bill');
          window.location.replace(window.location.pathname);
        };
      }
    });

    initPageSearchBarMultiDelete();
  });
  function openThreeDotPopup() {
    const old = document.getElementById('komalThreeDotModal');
    if (old) { old.remove(); return; }
    const ov = document.createElement('div');
    ov.id = 'komalThreeDotModal';
    ov.className = 'no-print';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index:99999; display:flex; justify-content:center; align-items:center; padding:14px;';
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.innerHTML = `
      <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #ff9900; border-radius:18px; padding:16px; width:100%; max-width:340px; box-shadow:0 12px 30px rgba(0,0,0,0.28);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1.5px solid #f3c3a0; padding-bottom:8px;">
          <strong style="font-size:15.5px; color:#291004;">⚙️ Komal Enterprises Tools</strong>
          <button type="button" onclick="document.getElementById('komalThreeDotModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:4px 9px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          <button type="button" onclick="window.performUndo && window.performUndo()" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #f3c3a0; background:#fff; font-weight:bold; font-size:13px; color:#291004; cursor:pointer;">↩ Undo Last Change (Ctrl+Z)</button>
          <button type="button" onclick="exportKomalBackup()" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #86efac; background:#f0fdf4; font-weight:bold; font-size:13px; color:#15803d; cursor:pointer;">💾 Full Backup Download करें</button>
          <button type="button" onclick="triggerKomalRestore()" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #93c5fd; background:#eff6ff; font-weight:bold; font-size:13px; color:#1d4ed8; cursor:pointer;">📂 Backup से डेटा Restore करें</button>
          <button type="button" onclick="document.getElementById('komalThreeDotModal').remove(); openSelectiveDeleteModal();" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #fca5a5; background:#fef2f2; font-weight:bold; font-size:13px; color:#b91c1c; cursor:pointer;">🗑️ चुनकर या All Data Delete करें</button>
          <button type="button" onclick="document.getElementById('komalThreeDotModal').remove(); openChangePinModal();" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #fdba74; background:#fff7ed; font-weight:bold; font-size:13px; color:#9a3412; cursor:pointer;">🔑 Security PIN बदलें</button>
          <button type="button" onclick="document.getElementById('komalThreeDotModal').remove(); openShortcutHelpModal();" style="display:${window.innerWidth > 768 ? 'block' : 'none'}; text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #f3c3a0; background:#fffaf7; font-weight:bold; font-size:13px; color:#7c2d12; cursor:pointer;">⌨️ Shortcuts देखें व नया जोड़ें (F1)</button>
          <button type="button" onclick="document.getElementById('komalThreeDotModal').remove(); if(window.lockShopApp) lockShopApp();" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #fca5a5; background:#fee2e2; font-weight:bold; font-size:13px; color:#dc2626; cursor:pointer;">🔒 ऐप तुरंत Lock करें</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
  }

  // 4. Global Category Delete & Inline PIN Modal
  window.openSelectiveDeleteModal = function() {
    const old = document.getElementById('komalDeleteModal'); if (old) old.remove();
    const sCnt = (JSON.parse(localStorage.getItem('komal_sales_history') || '[]')).length;
    const pCnt = (JSON.parse(localStorage.getItem('komal_Purchase_history') || '[]')).length;
    const stCnt = (JSON.parse(localStorage.getItem('komal_stock_v2') || '[]')).length;
    const payCnt = (JSON.parse(localStorage.getItem('komal_khata_payments') || '[]')).length;

    const ov = document.createElement('div');
    ov.id = 'komalDeleteModal';
    ov.className = 'no-print';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.55); z-index:100000; display:flex; justify-content:center; align-items:center; padding:14px;';
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.innerHTML = `
      <div id="kDelCard" style="background:#fdf4ef; border:2px solid #fca5a5; border-top:6px solid #dc2626; border-radius:18px; padding:16px; width:100%; max-width:340px; box-shadow:0 12px 30px rgba(0,0,0,0.3);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1.5px solid #f3c3a0; padding-bottom:8px;">
          <strong style="font-size:15.5px; color:#b91c1c;">🗑️ डेटा डिलीट मैनेजर</strong>
          <button type="button" onclick="document.getElementById('komalDeleteModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:4px 9px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <button type="button" onclick="document.querySelectorAll('.del-chk-opt').forEach(c=>c.checked=true)" style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">☑ Select All</button>
          <button type="button" onclick="document.querySelectorAll('.del-chk-opt').forEach(c=>c.checked=false)" style="background:#fff; color:#7c2d12; border:1px solid #f3c3a0; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">☐ Clear All</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:7px; margin-bottom:12px;">
          <label style="display:flex; justify-content:space-between; background:#fff; padding:8px 10px; border-radius:10px; border:1.5px solid #f3c3a0; font-weight:bold; font-size:13px; cursor:pointer;"><span><input type="checkbox" class="del-chk-opt" value="komal_sales_history" style="margin-right:8px;">🧾 Sales Bills</span><span>(${sCnt})</span></label>
          <label style="display:flex; justify-content:space-between; background:#fff; padding:8px 10px; border-radius:10px; border:1.5px solid #f3c3a0; font-weight:bold; font-size:13px; cursor:pointer;"><span><input type="checkbox" class="del-chk-opt" value="komal_Purchase_history" style="margin-right:8px;">🛒 Purchase Bills</span><span>(${pCnt})</span></label>
          <label style="display:flex; justify-content:space-between; background:#fff; padding:8px 10px; border-radius:10px; border:1.5px solid #f3c3a0; font-weight:bold; font-size:13px; cursor:pointer;"><span><input type="checkbox" class="del-chk-opt" value="komal_stock_v2" style="margin-right:8px;">📦 Stock Items</span><span>(${stCnt})</span></label>
          <label style="display:flex; justify-content:space-between; background:#fff; padding:8px 10px; border-radius:10px; border:1.5px solid #f3c3a0; font-weight:bold; font-size:13px; cursor:pointer;"><span><input type="checkbox" class="del-chk-opt" value="komal_khata_payments" style="margin-right:8px;">💰 Statement Payments</span><span>(${payCnt})</span></label>
        </div>
        <button type="button" onclick="executeSelectedDelete()" style="width:100%; background:#dc2626; color:#fff; border:none; padding:10px; border-radius:10px; font-weight:800; font-size:13.5px; cursor:pointer;">🗑️ चुने हुए डेटा को Delete करें</button>
      </div>`;
    document.body.appendChild(ov);
  };
  window.executeSelectedDelete = function() {
    const selected = Array.from(document.querySelectorAll('.del-chk-opt:checked')).map(c => c.value);
    if (selected.length === 0) { alert('⚠️ कृपया कम से कम एक विकल्प चुनें!'); return; }
    askInlinePinAndRun(`चुने हुए <strong>${selected.length}</strong> डेटा को पक्का डिलीट करने के लिए Security PIN डालें:`, () => {
      selected.forEach(k => localStorage.setItem(k, JSON.stringify([])));
      alert('✅ चुना गया डेटा सफलतापूर्वक डिलीट हो गया!');
      setTimeout(() => location.reload(), 900);
    });
  };

  window.askInlinePinAndRun = function(titleHtml, onVerified) {
    const old = document.getElementById('komalDeleteModal'); if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'komalDeleteModal';
    ov.className = 'no-print';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.55); z-index:100000; display:flex; justify-content:center; align-items:center; padding:14px;';
    ov.innerHTML = `
      <div style="background:#fdf4ef; border:2px solid #fca5a5; border-top:6px solid #dc2626; border-radius:18px; padding:16px; width:100%; max-width:340px; box-shadow:0 12px 30px rgba(0,0,0,0.3);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1.5px solid #f3c3a0; padding-bottom:8px;">
          <strong style="font-size:15.5px; color:#b91c1c;">🔐 Security PIN पुष्टि करें</strong>
          <button type="button" onclick="document.getElementById('komalDeleteModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:4px 9px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
        <div style="font-size:13.5px; font-weight:700; color:#291004; margin-bottom:12px; text-align:center;">${titleHtml}</div>
        <input type="password" id="kDelPinInp" inputmode="numeric" maxlength="8" placeholder="••••" style="width:100%; padding:10px; border:2px solid #dc2626; border-radius:10px; font-size:20px; letter-spacing:6px; text-align:center; font-weight:bold; margin-bottom:12px; background:#fff; color:#111827;">
        <div style="display:flex; gap:10px;">
          <button type="button" onclick="document.getElementById('komalDeleteModal').remove()" style="flex:1; background:#fff; color:#7c2d12; border:1.5px solid #f3c3a0; padding:9px; border-radius:10px; font-weight:800; cursor:pointer;">Cancel</button>
          <button type="button" id="kDelRunBtn" style="flex:1.4; background:#dc2626; color:#fff; border:none; padding:9px; border-radius:10px; font-weight:800; cursor:pointer;">🗑️ Confirm Delete</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const inp = document.getElementById('kDelPinInp');
    const go = () => {
      const saved = localStorage.getItem('komal_security_pin_v1') || '1234';
      if (inp.value !== saved) { inp.value = ''; inp.placeholder = '❌ गलत PIN'; inp.focus(); return; }
      ov.remove();
      if (onVerified) onVerified();
    };
    document.getElementById('kDelRunBtn').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => inp.focus(), 50);
  };

  window.openChangePinModal = function() {
    const old = document.getElementById('komalDeleteModal'); if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'komalDeleteModal';
    ov.className = 'no-print';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.55); z-index:100000; display:flex; justify-content:center; align-items:center; padding:14px;';
    ov.innerHTML = `
      <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #ff9900; border-radius:18px; padding:16px; width:100%; max-width:340px; box-shadow:0 12px 30px rgba(0,0,0,0.3);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1.5px solid #f3c3a0; padding-bottom:8px;">
          <strong style="font-size:15.5px; color:#9a3412;">🔑 Security PIN बदलें</strong>
          <button type="button" onclick="document.getElementById('komalDeleteModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:4px 9px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
        <input type="password" id="kOldPin" inputmode="numeric" placeholder="पुराना PIN (1234)" style="width:100%; padding:9px; border:1.5px solid #f3c3a0; border-radius:10px; font-size:15px; text-align:center; margin-bottom:8px; background:#fff;">
        <input type="password" id="kNewPin" inputmode="numeric" placeholder="नया 4-अंकों का PIN" style="width:100%; padding:9px; border:1.5px solid #ff9900; border-radius:10px; font-size:15px; text-align:center; margin-bottom:12px; background:#fff;">
        <button type="button" id="kSavePinBtn" style="width:100%; background:#ff9900; color:#111827; border:none; padding:10px; border-radius:10px; font-weight:800; cursor:pointer;">💾 नया PIN Save करें</button>
      </div>`;
    document.body.appendChild(ov);
    document.getElementById('kSavePinBtn').onclick = () => {
      const saved = localStorage.getItem('komal_security_pin_v1') || '1234';
      const op = document.getElementById('kOldPin').value;
      const np = document.getElementById('kNewPin').value.trim();
      if (op !== saved) { alert('❌ पुराना PIN गलत है!'); return; }
      if (np.length < 4) { alert('⚠️ नया PIN कम से कम 4 अंकों का रखें!'); return; }
      localStorage.setItem('komal_security_pin_v1', np);
      ov.remove();
      alert('✅ नया Security PIN सेव हो गया!');
    };
  };

  window.exportKomalBackup = function() {
    const data = {
      sales: JSON.parse(localStorage.getItem('komal_sales_history') || '[]'),
      purchase: JSON.parse(localStorage.getItem('komal_Purchase_history') || '[]'),
      stock: JSON.parse(localStorage.getItem('komal_stock_v2') || '[]'),
      payments: JSON.parse(localStorage.getItem('komal_khata_payments') || '[]')
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `Komal_Enterprises_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  window.triggerKomalRestore = function() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json';
    inp.onchange = function(e) {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (parsed.sales) localStorage.setItem('komal_sales_history', JSON.stringify(parsed.sales));
          if (parsed.purchase) localStorage.setItem('komal_Purchase_history', JSON.stringify(parsed.purchase));
          if (parsed.stock) localStorage.setItem('komal_stock_v2', JSON.stringify(parsed.stock));
          if (parsed.payments) localStorage.setItem('komal_khata_payments', JSON.stringify(parsed.payments));
          alert('✅ पूरा बैकअप Restore हो गया!'); setTimeout(() => location.reload(), 1000);
        } catch (err) { alert('❌ यह सही बैकअप फ़ाइल नहीं है!'); }
      };
      reader.readAsText(file);
    };
    inp.click();
  };
  // 5. SEARCH BAR THREE-DOT (⋮) MULTI-SELECT, DATE-WISE & CONTACT DELETE CONTROL
  function initPageSearchBarMultiDelete() {
    const p = window.location.pathname.toLowerCase();
    const isSalesHist = p.includes('sales%20history') || p.includes('sales history');
    const isPurHist = p.includes('purchase%20history') || p.includes('purchase history');
    const isStock = p.includes('stock');
    const isContacts = p.includes('contacts');
    const isRecord = p.includes('record');
    const isStmt = p.endsWith('/s.html') || p.endsWith('s.html');

    if (!isSalesHist && !isPurHist && !isStock && !isContacts && !isRecord && !isStmt) return;
    const searchInp = document.querySelector('.search-bar');
    if (!searchInp || document.getElementById('barThreeDotBtn')) return;

    const st = document.createElement('style');
    st.innerHTML = `.bill-bar button[onclick*="delete"], .party-card button[onclick*="delete"] { display:none !important; } .multi-del-chk { width:19px; height:19px; accent-color:#dc2626; cursor:pointer; margin-right:10px; flex-shrink:0; }`;
    document.head.appendChild(st);

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex; gap:8px; align-items:center; margin-bottom:14px;';
    searchInp.style.marginBottom = '0';
    searchInp.parentNode.insertBefore(wrap, searchInp);
    wrap.appendChild(searchInp);

    const dotBtn = document.createElement('button');
    dotBtn.id = 'barThreeDotBtn'; dotBtn.type = 'button'; dotBtn.title = 'Select / Date-Wise Delete'; dotBtn.innerHTML = '⋮';
    dotBtn.style.cssText = 'background:#fdf4ef; color:#9a3412; border:1.5px solid #f3c3a0; border-radius:12px; width:44px; height:43px; font-size:20px; font-weight:900; cursor:pointer; flex-shrink:0;';
    wrap.appendChild(dotBtn);

    const hasDateFilter = (isSalesHist || isPurHist);
    const bar = document.createElement('div');
    bar.id = 'multiSelectActionBar';
    bar.style.cssText = 'display:none; background:#fef2f2; border:1.5px solid #fca5a5; border-radius:12px; padding:10px 12px; margin-bottom:12px; flex-direction:column; gap:8px;';
    bar.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <div style="display:flex; gap:6px;">
          <button type="button" id="msAll" style="background:#fff; color:#7c2d12; border:1px solid #f3c3a0; padding:5px 10px; border-radius:8px; font-size:12px; font-weight:bold; cursor:pointer;">☑ Select All</button>
          <button type="button" id="msCan" style="background:#fff; color:#6b7280; border:1px solid #d1d5db; padding:5px 10px; border-radius:8px; font-size:12px; font-weight:bold; cursor:pointer;">✕ बंद करें</button>
        </div>
        <button type="button" id="msDel" style="background:#dc2626; color:#fff; border:none; padding:6px 13px; border-radius:8px; font-size:12.5px; font-weight:bold; cursor:pointer;">🗑️ चुने हुए Delete करें</button>
      </div>
      ${hasDateFilter ? `
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; border-top:1px dashed #fca5a5; padding-top:8px;">
        <span style="font-size:12px; font-weight:bold; color:#991b1b;">📅 Date-Wise:</span>
        <input type="date" id="msDateFrom" style="padding:4px 7px; border:1px solid #fca5a5; border-radius:6px; font-size:12px; font-weight:bold;">
        <span style="font-size:12px; font-weight:bold;">से</span>
        <input type="date" id="msDateTo" style="padding:4px 7px; border:1px solid #fca5a5; border-radius:6px; font-size:12px; font-weight:bold;">
        <button type="button" id="msDateDelBtn" style="background:#991b1b; color:#fff; border:none; padding:5px 11px; border-radius:7px; font-size:12px; font-weight:bold; cursor:pointer; margin-left:auto;">🗑️ इस तारीख के Delete करें</button>
      </div>` : ''}
    `;
    wrap.parentNode.insertBefore(bar, wrap.nextSibling);

    let mode = false;
    const sync = () => {
      document.querySelectorAll('.multi-del-chk').forEach(e => e.remove());
      if (!mode) return;
      document.querySelectorAll('.bill-bar, .party-card').forEach(row => {
        const b = row.querySelector('button[onclick*="delete"]');
        const oc = (b ? b.getAttribute('onclick') : row.getAttribute('onclick') || '');
        const m = oc.match(/'([^']+)'/);
        const titleEl = row.querySelector('strong, div > div:first-child');
        const labelTxt = titleEl ? titleEl.innerText.trim() : '';

        const c = document.createElement('input');
        c.type = 'checkbox';
        c.className = 'multi-del-chk';
        c.dataset.id = m ? m[1] : '';
        c.dataset.label = labelTxt;
        c.onclick = e => e.stopPropagation();
        row.insertBefore(c, row.firstChild);
      });
    };

    dotBtn.onclick = () => { mode = !mode; bar.style.display = mode ? 'flex' : 'none'; sync(); };
    document.getElementById('msCan').onclick = () => { mode = false; bar.style.display = 'none'; sync(); };
    document.getElementById('msAll').onclick = () => {
      const cs = document.querySelectorAll('.multi-del-chk');
      const all = cs.length > 0 && Array.from(cs).every(x => x.checked);
      cs.forEach(x => x.checked = !all);
    };

    if (hasDateFilter) {
      document.getElementById('msDateDelBtn').onclick = () => {
        const df = document.getElementById('msDateFrom').value;
        const dt = document.getElementById('msDateTo').value || df;
        if (!df) { alert('⚠️ कृपया तारीख चुनें!'); return; }
        const storeKey = isSalesHist ? 'komal_sales_history' : 'komal_Purchase_history';
        const list = JSON.parse(localStorage.getItem(storeKey) || '[]');
        const matchCnt = list.filter(b => b.date && b.date >= df && b.date <= dt).length;
        if (matchCnt === 0) { alert('⚠️ इस तारीख के बीच कोई बिल नहीं मिला!'); return; }

        askInlinePinAndRun(`<strong>${df}</strong> से <strong>${dt}</strong> तक के <strong>${matchCnt} बिल</strong> डिलीट करने के लिए Security PIN डालें:`, () => {
          const left = list.filter(b => !(b.date && b.date >= df && b.date <= dt));
          localStorage.setItem(storeKey, JSON.stringify(left));
          alert(`✅ ${matchCnt} बिल सफलतापूर्वक डिलीट हो गए!`);
          setTimeout(() => location.reload(), 900);
        });
      };
    }

    document.getElementById('msDel').onclick = () => {
      const chks = Array.from(document.querySelectorAll('.multi-del-chk:checked'));
      if (!chks.length) { alert('⚠️ कृपया कम से कम एक चुनें!'); return; }

      askInlinePinAndRun(`चुने हुए <strong>${chks.length}</strong> रिकॉर्ड को हमेशा के लिए हटाने के लिए Security PIN डालें:`, () => {
        if (isSalesHist || isPurHist || isStock) {
          const ids = new Set(chks.map(x => String(x.dataset.id)));
          const k = isSalesHist ? 'komal_sales_history' : (isPurHist ? 'komal_Purchase_history' : 'komal_stock_v2');
          const arr = JSON.parse(localStorage.getItem(k) || '[]');
          localStorage.setItem(k, JSON.stringify(arr.filter(it => !ids.has(String(it.id)))));
        } else if (isContacts || isRecord || isStmt) {
          const keys = chks.map(x => String(x.dataset.id).toLowerCase());
          const labels = chks.map(x => String(x.dataset.label).toLowerCase());
          const matchParty = (name, phone) => {
            const nm = String(name || '').trim().toLowerCase();
            const ph = String(phone || '').replace(/[^0-9]/g, '').slice(-10);
            return keys.some(k => (k.startsWith('ph_') && ph && k.slice(3) === ph) || (nm && k === nm)) || labels.some(lb => nm && lb.includes(nm));
          };
          ['komal_sales_history', 'komal_Purchase_history', 'komal_khata_payments'].forEach(sk => {
            const arr = JSON.parse(localStorage.getItem(sk) || '[]');
            localStorage.setItem(sk, JSON.stringify(arr.filter(item => !matchParty(item.partyName, item.partyMobile))));
          });
        }
        alert(`✅ ${chks.length} रिकॉर्ड हमेशा के लिए हट गए!`);
        setTimeout(() => location.reload(), 900);
      });
    };

    searchInp.addEventListener('input', () => { if (mode) setTimeout(sync, 60); });
    document.querySelectorAll('.tab-btn').forEach(tb => tb.addEventListener('click', () => { if (mode) setTimeout(sync, 60); }));
  }

  // Simple Enter Navigation (Enter से अगला बॉक्स, Shift+Enter से पिछला बॉक्स)
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' || e.ctrlKey || e.altKey) return;
    const el = e.target;
    if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'SELECT')) return;
    if (['button', 'submit', 'checkbox', 'radio', 'file'].includes(el.type)) return;
    const all = Array.from(document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([disabled]):not([readonly]), select:not([disabled])')).filter(x => x.offsetParent !== null);
    const idx = all.indexOf(el);
    if (idx === -1) return;
    e.preventDefault();
    const next = e.shiftKey ? all[idx - 1] : all[idx + 1];
    if (next) { next.focus(); if (next.select && next.tagName === 'INPUT' && next.type !== 'date') next.select(); }
  });

  // Shortcuts List & Custom Shortcut Modal (F1 या ⋮ मेनू से खुलेगा)
  window.openShortcutHelpModal = function() {
    const old = document.getElementById('komalShortcutModal'); if (old) { old.remove(); return; }
    const ov = document.createElement('div');
    ov.id = 'komalShortcutModal'; ov.className = 'no-print';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.55); z-index:2147483647; display:flex; justify-content:center; align-items:center; padding:14px;';
    ov.onclick = e => { if (e.target === ov) ov.remove(); };

    const builtIn = [
      ['Enter / Shift+Enter', 'अगले / पिछले बॉक्स पर जाएं'],
      ['Alt + T / Alt + .', 'Three-Dot Tools मेनू (⋮) खोलें'],
      ['Ctrl + S', 'बिल या पेमेंट Save करें'], ['Ctrl + P', 'Save & Print / PDF करें'],
      ['Alt + H / M', 'Home खोलें'], ['Alt + S', 'Sales खोलें'], ['Alt + P', 'Purchase खोलें'],
      ['Alt + I', 'Stock खोलें'], ['Alt + K', 'Statement खोलें'], ['Alt + C', 'Contacts खोलें'],
      ['Alt + R', 'Record खोलें'], ['Alt + O', 'Overview खोलें'], ['Alt + N', 'नया खाली बिल'],
      ['Alt + A', 'नई आइटम लाइन (+ Add Row)'], ['Alt + B', 'वापस (Back)'], ['Alt + L', 'ऐप Lock करें (🔒)']
    ];
    const customs = getCustomShortcuts();
    const rowsHtml = [
      ...customs.map((c, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 9px;background:#fff7ed;border:1.5px solid #ff9900;border-radius:8px;font-size:12px;"><b style="color:#9a3412;">⭐ ${c.label}</b><span><kbd style="background:#fff;border:1px solid #ff9900;padding:1px 6px;border-radius:5px;font-weight:900;">${c.combo}</kbd> <button type="button" onclick="removeCustomShortcut(${i})" style="background:#fee2e2;color:#dc2626;border:none;border-radius:5px;padding:1px 6px;margin-left:4px;cursor:pointer;font-weight:bold;">✕</button></span></div>`),
      ...builtIn.map(([k, d]) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 9px;background:#fff;border:1px solid #f3c3a0;border-radius:8px;font-size:12px;"><b style="color:#291004;">${d}</b><kbd style="background:#fff7ed;border:1.5px solid #ff9900;color:#9a3412;font-weight:900;padding:1px 7px;border-radius:6px;font-family:monospace;">${k}</kbd></div>`)
    ].join('');

    ov.innerHTML = `<div style="background:#fdf4ef;border:2px solid #f3c3a0;border-top:6px solid #ff9900;border-radius:18px;padding:15px;width:100%;max-width:400px;max-height:88vh;overflow-y:auto;box-shadow:0 12px 30px rgba(0,0,0,0.3);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1.5px solid #f3c3a0;padding-bottom:8px;">
        <strong style="font-size:15px;color:#291004;">⌨️ Shortcuts लिस्ट व Custom Key</strong>
        <button type="button" onclick="document.getElementById('komalShortcutModal').remove()" style="background:#fee2e2;color:#dc2626;border:none;border-radius:8px;padding:4px 9px;font-weight:bold;cursor:pointer;">✕</button>
      </div>
      <div style="background:#fff;border:1.5px solid #f3c3a0;border-radius:12px;padding:10px;margin-bottom:10px;">
        <div style="font-size:12px;font-weight:800;color:#7c2d12;margin-bottom:6px;">➕ अपना नया Shortcut जोड़ें:</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <select id="csMod" style="padding:5px;border:1px solid #f3c3a0;border-radius:7px;font-weight:bold;font-size:12px;"><option value="Alt+">Alt +</option><option value="Ctrl+">Ctrl +</option></select>
          <input type="text" id="csKey" maxlength="1" placeholder="Key (जैसे Q)" style="width:72px;padding:5px;border:1px solid #f3c3a0;border-radius:7px;text-align:center;font-weight:bold;font-size:12px;text-transform:uppercase;">
          <select id="csAct" style="flex:1;padding:5px;border:1px solid #f3c3a0;border-radius:7px;font-weight:bold;font-size:12px;">
            <option value="sales">Sales खोलें</option><option value="purchase">Purchase खोलें</option><option value="stock">Stock खोलें</option>
            <option value="statement">Statement खोलें</option><option value="contacts">Contacts खोलें</option><option value="record">Record खोलें</option>
            <option value="overview">Overview खोलें</option><option value="home">Home खोलें</option><option value="tools">Three-Dot Tools (⋮)</option>
            <option value="newbill">नया खाली बिल</option><option value="addrow">नई लाइन (+ Row)</option><option value="save">बिल Save करें</option>
            <option value="print">Save & Print</option><option value="lock">ऐप Lock करें</option>
          </select>
          <button type="button" id="csAddBtn" style="background:#ff9900;color:#111827;border:none;border-radius:7px;padding:5px 10px;font-weight:900;font-size:12px;cursor:pointer;">Save</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;">${rowsHtml}</div>
    </div>`;
    document.body.appendChild(ov);
    document.getElementById('csAddBtn').onclick = () => {
      const k = (document.getElementById('csKey').value || '').trim().toUpperCase();
      if (!k) { alert('⚠️ कृपया कोई 1 अक्षर या नंबर लिखें!'); return; }
      const sel = document.getElementById('csAct');
      const combo = document.getElementById('csMod').value + k;
      const arr = getCustomShortcuts().filter(x => x.combo !== combo);
      arr.push({ combo, action: sel.value, label: sel.options[sel.selectedIndex].text });
      localStorage.setItem(CUSTOM_SC_KEY, JSON.stringify(arr));
      alert(`✅ नया शॉर्टकट ${combo} सेव हो गया!`);
      openShortcutHelpModal();
    };
  };
  window.removeCustomShortcut = function(idx) {
    const arr = getCustomShortcuts(); arr.splice(idx, 1);
    localStorage.setItem(CUSTOM_SC_KEY, JSON.stringify(arr));
    openShortcutHelpModal();
  };

    // Global Mobile Background PDF Downloader (मोबाइल पर PDF या Print दबाने पर ब्राउज़र नहीं खुलेगा, सीधे Downloads में PDF सेव होगी)
  (function() {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) return;

    // 1. यदि कोई कोड मोबाइल पर blob: या pdf लिंक को नए ब्राउज़र टैब (window.open) में खोलने की कोशिश करे, तो उसे चुपचाप डाउनलोड करें
    const origOpen = window.open;
    window.open = function(url, target, features) {
      if (typeof url === 'string' && (url.startsWith('blob:') || url.toLowerCase().includes('.pdf'))) {
        const a = document.createElement('a');
        a.href = url;
        a.download = (document.title || 'Komal_Enterprises_Document').replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '_') + '.pdf';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => a.remove(), 1500);
        alert('✅ PDF सीधे आपके Downloads फोल्डर में सेव हो गई!');
        return null;
      }
      return origOpen.apply(this, arguments);
    };

    // 2. यदि मोबाइल पर Print (window.print) दबाया जाए, तो ब्राउज़र प्रिंट स्क्रीन की जगह सीधे बैकग्राउंड में PDF डाउनलोड करें
    const origPrint = window.print;
    window.print = function() {
      if (typeof html2pdf !== 'undefined') {
        const area = document.querySelector('#statementToPrint, #invoiceArea, #billArea, .container, main') || document.body;
        const fName = (document.title || 'Komal_Enterprises_Bill').replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '_') + '.pdf';
        alert('⏳ PDF बैकग्राउंड में तैयार हो रही है...');
        html2pdf().from(area).set({
          margin: 5,
          filename: fName,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, windowWidth: 780 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        }).outputPdf('blob').then(function(pdfBlob) {
          const url = URL.createObjectURL(pdfBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fName;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
          alert('✅ ' + fName + ' Downloads में सेव हो गई!');
        }).catch(function() {
          origPrint.call(window);
        });
      } else {
        origPrint.call(window);
      }
    };
  })();

    // 8. Sales Rate Protection (सुंदर Komal Enterprises कस्टम पॉपअप के साथ)
  (function() {
    if (!window.location.pathname.toLowerCase().includes('sales')) return;

    function getItemPurchaseRate(itemName) {
      const clean = String(itemName || '').trim().toLowerCase();
      if (!clean) return 0;

      try {
        const stock = JSON.parse(localStorage.getItem('komal_stock_v2') || '[]');
        const found = stock.find(s => String(s.name || s.itemName || s.product || s.item || '').trim().toLowerCase() === clean);
        if (found) {
          const pRate = Number(found.purchaseRate || found.buyRate || found.buyPrice || found.costPrice || found.purchasePrice || found.pRate || 0);
          if (pRate > 0) return pRate;
        }
      } catch (e) {}

      try {
        const purList = JSON.parse(localStorage.getItem('komal_Purchase_history') || '[]');
        for (let i = purList.length - 1; i >= 0; i--) {
          const items = purList[i].items || [];
          const match = items.find(it => String(it.name || it.itemName || it.item || it.product || '').trim().toLowerCase() === clean);
          if (match) {
            const r = Number(match.rate || match.price || match.purchaseRate || 0);
            if (r > 0) return r;
          }
        }
      } catch (e) {}

      return 0;
    }

    // सुंदर शाही नारंगी-पीच कस्टम चेतावनी पॉपअप
    function showRateWarningModal(itemName, buyRate, sellRate, onProceed, onCancel) {
      const old = document.getElementById('komalRateWarnModal');
      if (old) old.remove();

      const ov = document.createElement('div');
      ov.id = 'komalRateWarnModal';
      ov.className = 'no-print';
      ov.style.cssText = 'position:fixed; inset:0; background:rgba(41,16,4,0.55); z-index:2147483647; display:flex; justify-content:center; align-items:center; padding:16px;';
      ov.innerHTML = `
        <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #ff9900; border-radius:20px; padding:18px; width:100%; max-width:355px; box-shadow:0 14px 35px rgba(0,0,0,0.3); text-align:center;">
          <div style="font-size:34px; margin-bottom:4px;">⚠️</div>
          <h3 style="margin:0 0 6px 0; font-size:17px; font-weight:900; color:#9a3412;">Komal Enterprises चेतावनी</h3>
          <p style="margin:0 0 12px 0; font-size:13.5px; font-weight:700; color:#291004; line-height:1.45;">
            आप <strong style="color:#b45309;">"${itemName}"</strong> को बिना मुनाफ़े (ठीक खरीद रेट) पर बेच रहे हैं!
          </p>
          <div style="display:flex; justify-content:space-around; background:#ffffff; border:1.5px solid #f3c3a0; border-radius:12px; padding:10px; margin-bottom:14px;">
            <div>
              <div style="font-size:11px; font-weight:800; color:#7c2d12;">खरीद रेट (Purchase)</div>
              <div style="font-size:16px; font-weight:900; color:#111827;">₹ ${buyRate}</div>
            </div>
            <div style="width:1.5px; background:#f3c3a0;"></div>
            <div>
              <div style="font-size:11px; font-weight:800; color:#7c2d12;">बिक्री रेट (Sales)</div>
              <div style="font-size:16px; font-weight:900; color:#ea580c;">₹ ${sellRate}</div>
            </div>
          </div>
          <div style="display:flex; gap:10px;">
            <button type="button" id="kRateCancelBtn" style="flex:1; padding:10px; border-radius:12px; border:1.5px solid #fca5a5; background:#fee2e2; color:#b91c1c; font-weight:900; font-size:13px; cursor:pointer;">❌ रेट बदलें</button>
            <button type="button" id="kRateOkBtn" style="flex:1.2; padding:10px; border-radius:12px; border:none; background:linear-gradient(135deg,#ff9900,#f59e0b); color:#111827; font-weight:900; font-size:13px; cursor:pointer; box-shadow:0 4px 10px rgba(245,158,11,0.3);">✅ हाँ, बेचें</button>
          </div>
        </div>
      `;
      document.body.appendChild(ov);

      document.getElementById('kRateCancelBtn').onclick = () => { ov.remove(); if (onCancel) onCancel(); };
      document.getElementById('kRateOkBtn').onclick = () => { ov.remove(); if (onProceed) onProceed(); };
      setTimeout(() => document.getElementById('kRateCancelBtn').focus(), 50);
    }

    function validateRowRate(tr, isSaving, onSuccessAfterWarn) {
      if (!tr) return true;
      const textInp = tr.querySelector('input[type="text"], input[list], select');
      const numInps = Array.from(tr.querySelectorAll('input[type="number"]'));
      if (!textInp || numInps.length < 2) return true;

      const itemName = textInp.value;
      const buyRate = getItemPurchaseRate(itemName);
      if (!buyRate || buyRate <= 0) return true;

      const rateInp = numInps[1];
      const sellRate = Number(rateInp.value || 0);
      if (sellRate <= 0) return true;

      // 1. खरीद रेट से कम (नुकसान) -> बिल बिल्कुल बंद!
      if (sellRate < buyRate) {
        alert(`❌ रोक दिया गया! "${itemName}" का खरीद रेट ₹${buyRate} है। आप ₹${sellRate} में बिल नहीं बना सकते!`);
        rateInp.style.borderColor = '#dc2626';
        rateInp.style.background = '#fee2e2';
        if (!isSaving) {
          rateInp.value = '';
          setTimeout(() => rateInp.focus(), 50);
        }
        return false;
      }

      // 2. ठीक खरीद रेट के बराबर -> सुंदर कस्टम पॉपअप पूछेगा
      if (sellRate === buyRate) {
        const sig = `${itemName}_${sellRate}`;
        if (rateInp.dataset.warnConfirmed !== sig) {
          showRateWarningModal(
            itemName,
            buyRate,
            sellRate,
            () => {
              rateInp.dataset.warnConfirmed = sig;
              rateInp.style.borderColor = '#f59e0b';
              rateInp.style.background = '#fffbeb';
              if (onSuccessAfterWarn) onSuccessAfterWarn();
            },
            () => {
              rateInp.value = '';
              rateInp.style.borderColor = '#dc2626';
              setTimeout(() => rateInp.focus(), 50);
            }
          );
          return false;
        }
      }

      rateInp.style.borderColor = '';
      rateInp.style.background = '';
      return true;
    }

    document.addEventListener('change', function(e) {
      const tr = e.target && e.target.closest ? e.target.closest('tr') : null;
      if (tr) validateRowRate(tr, false);
    });

    window.addEventListener('DOMContentLoaded', function() {
      ['saveBill', 'saveAndPrint'].forEach(fnName => {
        const orig = window[fnName];
        if (typeof orig === 'function') {
          window[fnName] = function() {
            const self = this, args = arguments;
            const rows = Array.from(document.querySelectorAll('tbody tr'));
            for (const tr of rows) {
              if (!validateRowRate(tr, true, () => window[fnName].apply(self, args))) return;
            }
            return orig.apply(self, args);
          };
        }
      });
    });
  })();

    // 9. Main Page All Stock & Box-Based Low Stock Slide-Over Drawer
  (function() {
    const path = window.location.pathname.toLowerCase();
    const isHome = path.endsWith('index.html') || path === '/' || path.endsWith('/komal-enterprises/') || path.endsWith('/komal-enterprises');
    if (!isHome) return;

    function getAllStockSorted(boxLimit) {
      try {
        const list = JSON.parse(localStorage.getItem('komal_stock_v2') || '[]');
        return list.map(item => {
          const name = String(item.name || item.itemName || item.product || item.item || 'Unnamed Item').trim();
          const qty = Number(item.qty ?? item.stock ?? item.quantity ?? item.balQty ?? 0);
          const rate = Number(item.sellRate || item.saleRate || item.rate || item.price || 0);
          const boxSize = Number(item.boxSize || 0);
          // यदि आइटम बॉक्स वाला है तो boxLimit * boxSize से कम होने पर Low, वरना खुले माल के लिए 5 से कम होने पर Low
          const minQty = boxSize > 0 ? (boxLimit * boxSize) : 5;
          const isLow = (qty <= 0) || (qty < minQty);
          return { name, qty, rate, boxSize, isLow };
        }).filter(x => x.name).sort((a, b) => {
          if (a.isLow !== b.isLow) return a.isLow ? -1 : 1; // कम स्टॉक हमेशा सबसे ऊपर
          return a.qty - b.qty;
        });
      } catch (e) {
        return [];
      }
    }

    window.addEventListener('DOMContentLoaded', function() {
      let boxLimit = Number(localStorage.getItem('komal_low_box_limit') || 1);

      const triggerBtn = document.createElement('button');
      triggerBtn.id = 'komalLowStockTrigger';
      triggerBtn.className = 'no-print';
      triggerBtn.type = 'button';
      triggerBtn.style.cssText = 'position:fixed; bottom:16px; left:16px; z-index:2147483645; background:linear-gradient(135deg,#fff7ed,#ffedd5); color:#9a3412; border:2px solid #ff9900; border-radius:999px; padding:9px 15px; font-size:13px; font-weight:900; cursor:pointer; box-shadow:0 4px 14px rgba(41,16,4,0.22); display:flex; align-items:center; gap:7px;';
      document.body.appendChild(triggerBtn);

      const backdrop = document.createElement('div');
      backdrop.id = 'komalLowStockBackdrop';
      backdrop.className = 'no-print';
      backdrop.style.cssText = 'position:fixed; inset:0; background:rgba(41,16,4,0.45); z-index:2147483646; opacity:0; pointer-events:none; transition:opacity 0.28s ease;';

      const drawer = document.createElement('div');
      drawer.id = 'komalLowStockDrawer';
      drawer.className = 'no-print';
      drawer.style.cssText = 'position:fixed; top:0; right:0; width:90%; max-width:375px; height:100dvh; background:#fdf4ef; border-left:3px solid #ff9900; z-index:2147483647; transform:translateX(100%); transition:transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); display:flex; flex-direction:column; box-shadow:-8px 0 28px rgba(0,0,0,0.25); box-sizing:border-box;';

      drawer.innerHTML = `
        <div style="background:#ff9900; color:#111827; padding:14px 16px; display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:16px; font-weight:900;">📦 गोदाम स्टॉक (कम स्टॉक ऊपर)</strong>
          <button type="button" id="kCloseLowStock" style="background:#ffffff; color:#dc2626; border:none; border-radius:8px; padding:4px 10px; font-weight:900; font-size:14px; cursor:pointer;">✕</button>
        </div>
        <div style="padding:12px; background:#fffaf7; border-bottom:1.5px solid #f3c3a0; display:flex; flex-direction:column; gap:8px;">
          <input type="text" id="kLowStockSearch" placeholder="🔍 कोई भी प्रोडक्ट खोजें..." style="width:100%; box-sizing:border-box; padding:9px 12px; border:1.5px solid #f3c3a0; border-radius:10px; font-size:13.5px; font-weight:700; outline:none; background:#fff;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; font-weight:800; color:#7c2d12;">
            <span>कितने Box से कम लाल दिखाएं:</span>
            <div style="display:flex; align-items:center; gap:5px;">
              <input type="number" id="kLowBoxLimitInp" value="${boxLimit}" min="0" step="0.5" style="width:58px; padding:4px 6px; border:1.5px solid #ff9900; border-radius:7px; text-align:center; font-weight:900; font-size:13px;">
              <span>Box से कम</span>
            </div>
          </div>
        </div>
        <div id="kLowStockList" style="flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px;"></div>
        <div style="padding:10px 12px; background:#fff; border-top:1.5px solid #f3c3a0;">
          <a href="stock.html" style="display:block; text-align:center; background:linear-gradient(135deg,#ff9900,#f59e0b); color:#111827; text-decoration:none; padding:10px; border-radius:11px; font-weight:900; font-size:13.5px;">📦 पूरा Stock पेज खोलें</a>
        </div>
      `;

      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);

      const searchInp = document.getElementById('kLowStockSearch');
      const limitInp = document.getElementById('kLowBoxLimitInp');
      const listBox = document.getElementById('kLowStockList');

      function renderDrawer() {
        const items = getAllStockSorted(boxLimit);
        const lowCount = items.filter(x => x.isLow).length;
        triggerBtn.innerHTML = `📦 कम स्टॉक <span style="background:${lowCount > 0 ? '#dc2626' : '#16a34a'}; color:#fff; padding:2px 8px; border-radius:999px; font-size:12px;">${lowCount}</span>`;

        const q = (searchInp.value || '').trim().toLowerCase();
        const filtered = q ? items.filter(x => x.name.toLowerCase().includes(q)) : items;

        if (filtered.length === 0) {
          listBox.innerHTML = `<div style="text-align:center; padding:30px 12px; color:#7c2d12; font-weight:800; font-size:13.5px;">गोदाम में कोई प्रोडक्ट नहीं मिला।</div>`;
          return;
        }

        listBox.innerHTML = filtered.map(it => {
          const isZero = it.qty <= 0;
          const bTag = (it.boxSize > 0 && it.qty >= it.boxSize)
            ? ` (${Math.floor(it.qty / it.boxSize)}b${it.qty % it.boxSize > 0 ? '+' + (it.qty % it.boxSize) : ''})`
            : (it.boxSize > 0 ? ' (<1 Box)' : '');

          const cardBg = it.isLow ? '#fef2f2' : '#ffffff';
          const cardBorder = it.isLow ? '#fca5a5' : '#bbf7d0';
          const badgeBg = it.isLow ? '#fee2e2' : '#dcfce7';
          const badgeColor = it.isLow ? '#dc2626' : '#15803d';
          const badgeBorder = it.isLow ? '#fca5a5' : '#86efac';

          return `
            <div style="background:${cardBg}; border:1.5px solid ${cardBorder}; border-left:5px solid ${badgeColor}; border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div>
                <div style="font-size:14px; font-weight:900; color:${it.isLow ? '#991b1b' : '#291004'};">${it.isLow ? '🔴 ' : '🟢 '}${it.name}</div>
                ${it.rate > 0 ? `<div style="font-size:11.5px; font-weight:700; color:#7c2d12; margin-top:2px;">रेट: ₹ ${it.rate}${it.boxSize > 0 ? ' | 1 Box = ' + it.boxSize : ''}</div>` : ''}
              </div>
              <div style="background:${badgeBg}; color:${badgeColor}; border:1px solid ${badgeBorder}; padding:4px 10px; border-radius:8px; font-size:12.5px; font-weight:900; white-space:nowrap;">
                ${isZero ? '0 (ख़त्म)' : (it.isLow ? 'कम: ' : 'स्टॉक: ') + it.qty + bTag}
              </div>
            </div>
          `;
        }).join('');
      }

      function openDrawer() {
        renderDrawer();
        backdrop.style.opacity = '1';
        backdrop.style.pointerEvents = 'auto';
        drawer.style.transform = 'translateX(0)';
      }

      function closeDrawer() {
        backdrop.style.opacity = '0';
        backdrop.style.pointerEvents = 'none';
        drawer.style.transform = 'translateX(100%)';
      }

      triggerBtn.onclick = openDrawer;
      backdrop.onclick = closeDrawer;
      document.getElementById('kCloseLowStock').onclick = closeDrawer;
      searchInp.oninput = renderDrawer;
      limitInp.oninput = () => {
        boxLimit = Math.max(0, Number(limitInp.value || 0));
        localStorage.setItem('komal_low_box_limit', String(boxLimit));
        renderDrawer();
      };

      renderDrawer();
    });
  })();



})();
