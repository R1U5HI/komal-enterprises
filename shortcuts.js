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
  document.addEventListener('keydown', function(e) {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isTyping = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
    if (e.ctrlKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (typeof saveBill === 'function') saveBill();
      else if (typeof saveStmtPayment === 'function') saveStmtPayment();
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (typeof saveAndPrint === 'function') saveAndPrint();
      else window.print();
      return;
    }
    if (e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'h' || k === 'm') { e.preventDefault(); window.location.href = 'index.html'; }
      else if (k === 'b') { e.preventDefault(); window.history.back(); }
      else if (k === 's') { e.preventDefault(); window.location.href = 'sales.html'; }
      else if (k === 'p') { e.preventDefault(); window.location.href = 'Purchase.html'; }
      else if (k === 'c') { e.preventDefault(); window.location.href = 'contacts.html'; }
      else if (k === 'k') { e.preventDefault(); window.location.href = 's.html'; }
      else if (k === 'r') { e.preventDefault(); window.location.href = 'record.html'; }
      else if (k === 'o') { e.preventDefault(); window.location.href = 'overview.html'; }
      else if (k === 'n' && typeof resetBill === 'function') { e.preventDefault(); resetBill(); }
      else if (k === 'a' && typeof addRow === 'function') { e.preventDefault(); addRow(); }
    }
    if (e.key === 'Escape') {
      const m1 = document.getElementById('komalDeleteModal'); if (m1) { m1.remove(); return; }
      const m2 = document.getElementById('komalThreeDotModal'); if (m2) { m2.remove(); return; }
      if (!isTyping && !window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') {
        window.location.href = 'index.html';
      }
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
})();
