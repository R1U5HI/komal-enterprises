// Komal Enterprises — Main Admin PC Control + Limited Mobile Access + Live Activity Log + Recycle Bin
const IS_REAL_LIVE_SITE = (location.hostname === 'r1u5hi.github.io');

const FIREBASE_DB_URL = "https://komal-enterprises-23a72-default-rtdb" + ".asia-southeast1.firebasedatabase.app";
const ADMIN_MASTER_PIN = "1234";


const SYNC_KEYS = [
  'komal_sales_history',
  'komal_Purchase_history',
  'komal_stock_v2',
  'komal_khata_payments'
];

let isSyncing = false;

function getDeviceRole() {
  return localStorage.getItem('komal_device_role') || 'admin';
}


function getDeviceName() {
  let name = localStorage.getItem('komal_device_name');
  if (!name) {
    const isMob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    name = isMob ? ('Mobile-' + Math.floor(100 + Math.random() * 900)) : 'Office-PC';
    localStorage.setItem('komal_device_name', name);
  }
  return name;
}

function isAdminDevice() {
  return getDeviceRole() === 'admin';
}

async function recordActivity(actionType, details) {
  if (!FIREBASE_DB_URL) return;
  const cleanUrl = FIREBASE_DB_URL.replace(/\/+$/, '');
  const now = new Date();
  const timeStr = now.toLocaleDateString('en-IN') + ' ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const entry = {
    id: Date.now() + '_' + Math.floor(Math.random() * 999),
    device: getDeviceName(),
    role: isAdminDevice() ? '👑 Admin PC' : '📱 Mobile',
    action: actionType,
    details: details,
    time: timeStr,
    ts: Date.now()
  };

  try {
    const localLogs = JSON.parse(localStorage.getItem('komal_activity_logs')) || [];
    localLogs.unshift(entry);
    origSetItem.call(localStorage, 'komal_activity_logs', JSON.stringify(localLogs.slice(0, 200)));
  } catch (e) {}

  if (navigator.onLine) {
    try {
      await fetch(`${cleanUrl}/komal_multi_store/activityLogs/${entry.id}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
    } catch (e) {}
  }
}

function enforceMobileRestrictions() {
  if (isAdminDevice()) return;

  const hideDangerousButtons = () => {
    document.querySelectorAll('button, [onclick]').forEach(el => {
      const txt = (el.innerText || '').toLowerCase();
      const oc = (el.getAttribute('onclick') || '').toLowerCase();
      if (
        el.id === 'barThreeDotBtn' ||
        txt.includes('delete') || txt.includes('हटाएं') || txt.includes('डिलीट') ||
        oc.includes('delete') || oc.includes('removebill') || oc.includes('delstock') || oc.includes('delpay') || oc.includes('openselectivedeletemodal')
      ) {
        if (!el.classList.contains('del-row-btn')) {
          el.style.display = 'none';
        }
      }
    });

    if (window.location.pathname.toLowerCase().includes('stock')) {
      document.querySelectorAll('input').forEach(inp => {
        if (inp.id !== 'stockSearch' && inp.type !== 'search') {
          inp.setAttribute('readonly', true);
          inp.style.background = '#f3f4f6';
        }
      });
    }
  };

  hideDangerousButtons();
  setInterval(hideDangerousButtons, 800);
}
function renderControlBar() {
  const oldBar = document.getElementById('komalAdminControlBar');
  if (oldBar) oldBar.remove();

  setInterval(() => {
    const modal = document.getElementById('komalThreeDotModal');
    if (!modal || modal.querySelector('#komalSyncMenuSection')) return;

    const card = modal.querySelector('div');
    const listWrap = card ? card.querySelector('div:nth-child(2)') : modal;
    if (!listWrap) return;

    const sec = document.createElement('div');
    sec.id = 'komalSyncMenuSection';
    sec.style.cssText = 'margin-top:6px; padding-top:8px; border-top:1.5px dashed #f3c3a0; display:flex; flex-direction:column; gap:7px;';

    const isOnline = navigator.onLine;
    const roleLabel = isAdminDevice() ? `👑 ${getDeviceName()} (Admin PC)` : `📱 ${getDeviceName()} (Limited)`;

    sec.innerHTML = `
      <div style="background:#fff; padding:8px 11px; border-radius:10px; border:1.5px solid #f3c3a0; font-size:12.5px; font-weight:800; color:#291004; display:flex; justify-content:space-between; align-items:center;">
        <span>${roleLabel}</span>
        <span id="komalSyncDot" style="color:${isOnline ? '#16a34a' : '#dc2626'}; font-weight:900;">${isOnline ? '● Live Sync' : '● Offline'}</span>
      </div>
      ${isAdminDevice() ? `
        <button type="button" id="openLogBtn" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #ff9900; background:linear-gradient(135deg,#fff7ed,#ffedd5); font-weight:800; font-size:13px; color:#9a3412; cursor:pointer;">📋 Live Activity Log (सबकी हरकतें देखें)</button>
        <button type="button" id="openRecycleBtn" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #86efac; background:linear-gradient(135deg,#f0fdf4,#dcfce7); font-weight:800; font-size:13px; color:#15803d; cursor:pointer;">♻️ Recycle Bin (डिलीट डेटा वापस लाएं)</button>
      ` : ''}
      <button type="button" id="switchRoleBtn" style="text-align:left; padding:9px 11px; border-radius:10px; border:1.5px solid #fdba74; background:#fff; font-weight:800; font-size:13px; color:#7c2d12; cursor:pointer;">⚙️ Admin / Device Role सेट करें</button>
    `;
    listWrap.appendChild(sec);

    sec.querySelector('#switchRoleBtn').onclick = () => {
      modal.remove();
      const box = document.createElement('div');
      box.id = 'komalRoleSetupModal';
      box.className = 'no-print';
      box.style.cssText = 'position:fixed; inset:0; background:rgba(41,16,4,0.55); backdrop-filter:blur(2px); z-index:100000; display:flex; justify-content:center; align-items:center; padding:14px;';
      box.onclick = e => { if (e.target === box) box.remove(); };
      box.innerHTML = `
        <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #ff9900; border-radius:18px; padding:18px; width:100%; max-width:345px; box-shadow:0 14px 32px rgba(41,16,4,0.28); font-family:system-ui,sans-serif;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1.5px solid #f3c3a0; padding-bottom:8px;">
            <strong style="font-size:15.5px; color:#291004;">⚙️ Device Role & Name</strong>
            <button type="button" onclick="document.getElementById('komalRoleSetupModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:4px 9px; font-weight:bold; cursor:pointer;">✕</button>
          </div>
          <div style="background:#fff; border:1.5px solid #f3c3a0; border-radius:10px; padding:8px 10px; font-size:12.5px; font-weight:800; color:#7c2d12; margin-bottom:10px; text-align:center;">
            वर्तमान: ${roleLabel}
          </div>
          <label style="display:block; font-size:12px; font-weight:800; color:#7c2d12; margin-bottom:4px;">डिवाइस का नाम:</label>
          <input type="text" id="kDevNameInp" value="${getDeviceName()}" placeholder="जैसे: Main-PC या Mobile-1" style="width:100%; box-sizing:border-box; padding:9px 11px; border:1.5px solid #f3c3a0; border-radius:10px; font-size:14px; font-weight:bold; color:#291004; margin-bottom:10px; background:#fff;">
          <label style="display:block; font-size:12px; font-weight:800; color:#7c2d12; margin-bottom:4px;">Admin Master PIN (केवल Main PC के लिए):</label>
          <input type="password" id="kAdminPinInp" inputmode="numeric" placeholder="••••" style="width:100%; box-sizing:border-box; padding:9px; border:2px solid #ff9900; border-radius:10px; font-size:18px; letter-spacing:5px; text-align:center; font-weight:bold; color:#291004; margin-bottom:12px; background:#fff;">
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button type="button" id="setAdminBtn" style="padding:10px; background:linear-gradient(135deg,#16a34a,#15803d); color:#fff; border:none; border-radius:10px; font-weight:800; font-size:13.5px; cursor:pointer; box-shadow:0 3px 8px rgba(21,128,61,0.25);">👑 Main Admin PC बनाएं</button>
            <button type="button" id="setMobileBtn" style="padding:9px; background:linear-gradient(135deg,#ff9900,#f59e0b); color:#111827; border:none; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer;">📱 Limited Mobile Mode रखें</button>
          </div>
        </div>
      `;
      document.body.appendChild(box);

      document.getElementById('setAdminBtn').onclick = () => {
        const pin = document.getElementById('kAdminPinInp').value.trim();
        const nm = document.getElementById('kDevNameInp').value.trim() || 'Main-Admin-PC';
        if (pin !== ADMIN_MASTER_PIN) {
          alert('❌ गलत Admin PIN!');
          return;
        }
        localStorage.setItem('komal_device_role', 'admin');
        localStorage.setItem('komal_device_name', nm);
        recordActivity('👑 Admin Activated', `${nm} को Main Admin बनाया गया`);
        box.remove();
        alert('✅ अब यह डिवाइस Main Admin Controller बन गया है!');
        setTimeout(() => location.reload(), 800);
      };

      document.getElementById('setMobileBtn').onclick = () => {
        const nm = document.getElementById('kDevNameInp').value.trim() || getDeviceName();
        localStorage.setItem('komal_device_role', 'mobile');
        localStorage.setItem('komal_device_name', nm);
        box.remove();
        alert('✅ Limited Mobile Mode व नाम सेव हो गया!');
        setTimeout(() => location.reload(), 800);
      };
    };

      const logBtn = sec.querySelector('#openLogBtn');
    if (logBtn) {
      logBtn.onclick = async () => {
        modal.remove();
        const logModal = document.createElement('div');
        logModal.id = 'komalActivityLogModal';
        logModal.className = 'no-print';
        logModal.style.cssText = 'position:fixed; inset:0; background:rgba(41,16,4,0.58); backdrop-filter:blur(2px); z-index:100000; display:flex; align-items:center; justify-content:center; padding:12px;';
        logModal.onclick = e => { if (e.target === logModal) logModal.remove(); };
        logModal.innerHTML = `
          <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #ff9900; width:100%; max-width:650px; max-height:84vh; border-radius:18px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 14px 35px rgba(41,16,4,0.3); font-family:system-ui,sans-serif;">
            <div style="background:#fff7ed; border-bottom:1.5px solid #f3c3a0; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="color:#291004; font-size:15px;">📋 Live Activity Log (मोबाइल व PC रिकॉर्ड)</strong>
              <div style="display:flex; gap:6px; align-items:center;">
                <button type="button" id="clearAllLogsBtn" style="background:#dc2626; color:#fff; border:none; border-radius:8px; padding:5px 10px; font-size:12px; font-weight:800; cursor:pointer;">🗑️ Logs साफ़ करें</button>
                <button type="button" onclick="document.getElementById('komalActivityLogModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:5px 11px; font-weight:bold; cursor:pointer;">✕</button>
              </div>
            </div>
            <div id="logListArea" style="padding:12px; overflow-y:auto; flex:1; font-size:13px; color:#291004;">लोड हो रहा है...</div>
          </div>
        `;
        document.body.appendChild(logModal);

              document.getElementById('clearAllLogsBtn').onclick = () => {
          const runClear = async () => {
            origSetItem.call(localStorage, 'komal_activity_logs', JSON.stringify([]));
            if (navigator.onLine) {
              try {
                const cleanUrl = FIREBASE_DB_URL.replace(/\/+$/, '');
                await fetch(`${cleanUrl}/komal_multi_store/activityLogs.json`, { method: 'DELETE' });
              } catch (e) {}
            }
            const areaEl = document.getElementById('logListArea');
            if (areaEl) areaEl.innerHTML = '<div style="background:#fff; border:1.5px solid #f3c3a0; border-radius:12px; padding:20px; text-align:center; color:#7c2d12; font-weight:700;">सारे Activity Logs साफ़ कर दिए गए हैं।</div>';
            alert('✅ सारे Activity Logs सफलतापूर्वक साफ़ हो गए!');
          };

          if (typeof window.askInlinePinAndRun === 'function') {
            window.askInlinePinAndRun('सारे <strong>Activity Logs</strong> साफ़ करने के लिए Security PIN डालें:', runClear);
          } else {
            runClear();
          }
        };


        let logs = JSON.parse(localStorage.getItem('komal_activity_logs')) || [];
        if (navigator.onLine) {
          try {
            const cleanUrl = FIREBASE_DB_URL.replace(/\/+$/, '');
            const r = await fetch(`${cleanUrl}/komal_multi_store/activityLogs.json?t=${Date.now()}`);
            const data = await r.json();
            if (data) logs = Object.values(data).sort((a, b) => (b.ts || 0) - (a.ts || 0));
          } catch (e) {}
        }

        const area = document.getElementById('logListArea');
        if (!logs.length) {
          area.innerHTML = '<div style="background:#fff; border:1.5px solid #f3c3a0; border-radius:12px; padding:20px; text-align:center; color:#7c2d12; font-weight:700;">अभी तक कोई गतिविधि दर्ज नहीं हुई है।</div>';
          return;
        }
        area.innerHTML = logs.map(l => `
          <div style="background:#fff; border:1.5px solid #f3c3a0; border-left:5px solid ${l.role.includes('Admin') ? '#16a34a' : '#ff9900'}; border-radius:12px; padding:9px 12px; margin-bottom:8px; box-shadow:0 2px 6px rgba(41,16,4,0.06);">
            <div style="display:flex; justify-content:space-between; align-items:center; font-weight:800; color:#291004; flex-wrap:wrap; gap:4px;">
              <span>${l.role} (${l.device}) — <span style="color:#ea580c;">${l.action}</span></span>
              <span style="font-size:11.5px; color:#9a3412; background:#fff7ed; padding:2px 7px; border-radius:6px; border:1px solid #fed7aa;">${l.time}</span>
            </div>
            <div style="margin-top:5px; color:#431407; font-weight:600;">${l.details}</div>
          </div>
        `).join('');
      };
    }

    const recBtn = sec.querySelector('#openRecycleBtn');
    if (recBtn) {
      recBtn.onclick = () => {
        modal.remove();
        const rModal = document.createElement('div');
        rModal.id = 'komalRecycleModal';
        rModal.className = 'no-print';
        rModal.style.cssText = 'position:fixed; inset:0; background:rgba(41,16,4,0.58); backdrop-filter:blur(2px); z-index:100000; display:flex; align-items:center; justify-content:center; padding:12px;';
        rModal.onclick = e => { if (e.target === rModal) rModal.remove(); };
        rModal.innerHTML = `
          <div style="background:#fdf4ef; border:2px solid #f3c3a0; border-top:6px solid #16a34a; width:100%; max-width:660px; max-height:85vh; border-radius:18px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 14px 35px rgba(41,16,4,0.3); font-family:system-ui,sans-serif;">
            <div style="background:#f0fdf4; border-bottom:1.5px solid #86efac; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="color:#15803d; font-size:15px;">♻️ Recycle Bin (चुनकर Restore / Delete करें)</strong>
              <div style="display:flex; gap:6px; align-items:center;">
                <button type="button" id="binThreeDotBtn" title="Select / Date-Wise Options" style="background:#fff; color:#15803d; border:1.5px solid #86efac; border-radius:9px; width:34px; height:32px; font-size:18px; font-weight:900; cursor:pointer;">⋮</button>
                <button type="button" onclick="document.getElementById('komalRecycleModal').remove()" style="background:#fee2e2; color:#dc2626; border:none; border-radius:8px; padding:5px 11px; font-weight:bold; cursor:pointer;">✕</button>
              </div>
            </div>
            <div id="binActionBar" style="display:none; background:#fff7ed; border-bottom:1.5px solid #fed7aa; padding:10px 14px; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <div style="display:flex; gap:6px;">
                  <button type="button" id="binSelAllBtn" style="background:#fff; color:#7c2d12; border:1px solid #f3c3a0; padding:5px 10px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">☑ Select All</button>
                  <button type="button" id="binCloseBarBtn" style="background:#fff; color:#6b7280; border:1px solid #d1d5db; padding:5px 10px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">✕ बंद</button>
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" id="binBulkRestoreBtn" style="background:#16a34a; color:#fff; border:none; padding:6px 12px; border-radius:8px; font-size:12.5px; font-weight:800; cursor:pointer;">♻️ चुने हुए Restore करें</button>
                  <button type="button" id="binBulkPermDelBtn" style="background:#dc2626; color:#fff; border:none; padding:6px 12px; border-radius:8px; font-size:12.5px; font-weight:800; cursor:pointer;">🗑️ हमेशा Delete करें</button>
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; border-top:1px dashed #fed7aa; padding-top:8px;">
                <span style="font-size:12px; font-weight:800; color:#9a3412;">📅 Date-Wise:</span>
                <input type="date" id="binDateFrom" style="padding:4px 7px; border:1px solid #fdba74; border-radius:6px; font-size:12px; font-weight:bold;">
                <span style="font-size:12px; font-weight:bold;">से</span>
                <input type="date" id="binDateTo" style="padding:4px 7px; border:1px solid #fdba74; border-radius:6px; font-size:12px; font-weight:bold;">
                <button type="button" id="binDateRestoreBtn" style="background:#15803d; color:#fff; border:none; padding:5px 10px; border-radius:7px; font-size:11.5px; font-weight:800; cursor:pointer; margin-left:auto;">♻️ इस तारीख के Restore</button>
              </div>
            </div>
            <div id="recycleListArea" style="padding:12px; overflow-y:auto; flex:1; font-size:13px; color:#291004;"></div>
          </div>
        `;
        document.body.appendChild(rModal);

        let selectMode = false;
        const actionBar = document.getElementById('binActionBar');

            const restoreEntries = async (indices) => {
          const binArr = JSON.parse(localStorage.getItem('komal_recycle_bin') || '[]');
          const delSet = getDeletedSet();
          const idxSet = new Set(indices);
          let count = 0;

          binArr.forEach((entry, i) => {
            const actualObj = entry && (entry.item || entry.data);
            if (idxSet.has(i) && actualObj && entry.storeKey) {
              const idStr = String(actualObj.id);
              delSet.delete(idStr);
              const targetArr = getArr(entry.storeKey).filter(x => String(x.id) !== idStr);
              targetArr.unshift({ ...actualObj, _ts: Date.now() + 5000 });
              origSetItem.call(localStorage, entry.storeKey, JSON.stringify(targetArr));
              count++;
            }
          });

          saveDeletedSet(delSet);
          const remaining = binArr.filter((_, i) => !idxSet.has(i));
          origSetItem.call(localStorage, 'komal_recycle_bin', JSON.stringify(remaining));

          if (count > 0) {
            recordActivity('♻️ Bulk Restored', `Recycle Bin से ${count} रिकॉर्ड वापस Restore किए गए`);
            if (FIREBASE_DB_URL && navigator.onLine) {
              try {
                const cleanUrl = FIREBASE_DB_URL.replace(/\/+$/, '');
                await fetch(`${cleanUrl}/komal_v2_cloud/deletedIds.json`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(Array.from(delSet).slice(-500))
                });
              } catch (e) {}
            }
             alert(`✅ ${count} रिकॉर्ड सफलतापूर्वक वापस Restore हो गए!`);
             if (IS_REAL_LIVE_SITE) await syncNow(true);
             window.location.reload();
             return;
          }
          renderBinList();
        };

        const renderBinList = () => {
          const bin = JSON.parse(localStorage.getItem('komal_recycle_bin') || '[]');
          const area = document.getElementById('recycleListArea');
          if (!bin.length) {
            area.innerHTML = '<div style="background:#fff; border:1.5px solid #f3c3a0; border-radius:12px; padding:20px; text-align:center; color:#7c2d12; font-weight:700;">Recycle Bin खाली है—कोई डिलीट डेटा नहीं है।</div>';
            return;
          }
          area.innerHTML = bin.map((b, idx) => {
            const it = b.item || {};
            const typeName = b.storeKey.includes('sales') ? '🧾 Sales Bill' : b.storeKey.includes('Purchase') ? '🛒 Purchase Bill' : b.storeKey.includes('khata') ? '💰 Payment' : '📦 Stock';
            return `
              <div style="background:#fff; border:1.5px solid #f3c3a0; border-left:5px solid #16a34a; border-radius:12px; padding:10px 12px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
                <div style="display:flex; align-items:center; gap:10px;">
                  ${selectMode ? `<input type="checkbox" class="bin-chk" data-idx="${idx}" style="width:19px; height:19px; accent-color:#16a34a; cursor:pointer; flex-shrink:0;">` : ''}
                  <div>
                    <div style="font-weight:800; color:#291004;">${typeName} — #${it.billNo || it.id} (${it.partyName || it.name || '-'})</div>
                    <div style="font-size:12px; color:#7c2d12; margin-top:2px;">बिल तारीख: <strong>${it.date || '-'}</strong> | राशि: <strong>₹${it.grandTotal || it.amount || it.sellRate || 0}</strong></div>
                    <div style="font-size:11px; color:#9a3412;">डिलीट समय: ${b.deletedAt}</div>
                  </div>
                </div>
                ${!selectMode ? `<button type="button" data-idx="${idx}" class="k-restore-btn" style="background:#16a34a; color:#fff; border:none; border-radius:9px; padding:7px 13px; font-weight:800; font-size:12.5px; cursor:pointer; flex-shrink:0;">♻️ Restore</button>` : ''}
              </div>
            `;
          }).join('');

          area.querySelectorAll('.k-restore-btn').forEach(btn => {
            btn.onclick = () => restoreEntries([Number(btn.getAttribute('data-idx'))]);
          });
        };

        document.getElementById('binThreeDotBtn').onclick = () => {
          selectMode = !selectMode;
          actionBar.style.display = selectMode ? 'flex' : 'none';
          renderBinList();
        };

        document.getElementById('binCloseBarBtn').onclick = () => {
          selectMode = false;
          actionBar.style.display = 'none';
          renderBinList();
        };

        document.getElementById('binSelAllBtn').onclick = () => {
          const chks = document.querySelectorAll('.bin-chk');
          const allChecked = chks.length > 0 && Array.from(chks).every(c => c.checked);
          chks.forEach(c => c.checked = !allChecked);
        };

        document.getElementById('binBulkRestoreBtn').onclick = () => {
          const selected = Array.from(document.querySelectorAll('.bin-chk:checked')).map(c => Number(c.dataset.idx));
          if (!selected.length) { alert('⚠️ कृपया कम से कम एक आइटम चुनें!'); return; }
          restoreEntries(selected);
        };

        document.getElementById('binBulkPermDelBtn').onclick = () => {
          const selected = new Set(Array.from(document.querySelectorAll('.bin-chk:checked')).map(c => Number(c.dataset.idx)));
          if (!selected.size) { alert('⚠️ कृपया कम से कम एक आइटम चुनें!'); return; }
          const pin = prompt(`चुने हुए ${selected.size} आइटम हमेशा के लिए मिटाने हेतु Admin PIN डालें:`);
          if (pin !== ADMIN_MASTER_PIN) { alert('❌ गलत Admin PIN!'); return; }
          const binArr = JSON.parse(localStorage.getItem('komal_recycle_bin') || '[]');
          const remaining = binArr.filter((_, i) => !selected.has(i));
          origSetItem.call(localStorage, 'komal_recycle_bin', JSON.stringify(remaining));
          recordActivity('🔥 Permanent Delete', `Recycle Bin से ${selected.size} रिकॉर्ड हमेशा के लिए मिटाए गए`);
          alert(`✅ ${selected.size} आइटम हमेशा के लिए हटा दिए गए!`);
          renderBinList();
        };

        document.getElementById('binDateRestoreBtn').onclick = () => {
          const df = document.getElementById('binDateFrom').value;
          const dt = document.getElementById('binDateTo').value || df;
          if (!df) { alert('⚠️ कृपया तारीख चुनें!'); return; }
          const binArr = JSON.parse(localStorage.getItem('komal_recycle_bin') || '[]');
          const matchedIndices = [];
          binArr.forEach((b, i) => {
            const d = b.item && b.item.date;
            if (d && d >= df && d <= dt) matchedIndices.push(i);
          });
          if (!matchedIndices.length) { alert('⚠️ इस तारीख के बीच कोई डिलीट बिल नहीं मिला!'); return; }
          restoreEntries(matchedIndices);
        };

        renderBinList();
      };
    }
  }, 300);
}
function getArr(k) {
  try { return JSON.parse(localStorage.getItem(k)) || []; }
  catch (e) { return []; }
}

function getDeletedSet() {
  try { return new Set(JSON.parse(localStorage.getItem('komal_deleted_ids')) || []); }
  catch (e) { return new Set(); }
}

function saveDeletedSet(setObj) {
  origSetItem.call(localStorage, 'komal_deleted_ids', JSON.stringify(Array.from(setObj).slice(-500)));
}

function smartMergeItems(localArr, remoteMap, deletedSet) {
  const combined = new Map();
  if (remoteMap && typeof remoteMap === 'object') {
    Object.values(remoteMap).forEach(item => {
      if (item && item.id !== undefined && !deletedSet.has(String(item.id))) {
        combined.set(String(item.id), item);
      }
    });
  }
  (localArr || []).forEach(item => {
    if (item && item.id !== undefined && !deletedSet.has(String(item.id))) {
      const idStr = String(item.id);
      const existing = combined.get(idStr);
      if (!existing || (item._ts || 0) >= (existing._ts || 0)) {
        combined.set(idStr, item);
      }
    }
  });
  return Array.from(combined.values());
}

async function syncNow(forcePush = false) {
  if (!IS_REAL_LIVE_SITE || !FIREBASE_DB_URL || isSyncing) return;
  const dot = document.getElementById('komalSyncDot');
  if (!navigator.onLine) {
    if (dot) { dot.innerText = '● Offline'; dot.style.color = '#dc2626'; }
    return;
  }
  isSyncing = true;
  const cleanUrl = FIREBASE_DB_URL.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanUrl}/komal_v2_cloud.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      if (dot) { dot.innerText = `● Err ${res.status}`; dot.style.color = '#dc2626'; }
      isSyncing = false;
      return;
    }
    const remoteRoot = (await res.json()) || {};
    const deletedSet = getDeletedSet();

    if (!forcePush && Array.isArray(remoteRoot.deletedIds)) {
      remoteRoot.deletedIds.forEach(id => deletedSet.add(String(id)));
    }

    let changedLocal = false;
    let needUpload = forcePush;
    const uploadPayload = {
      deletedIds: Array.from(deletedSet).slice(-500),
      updatedAt: Date.now()
    };

    for (const k of SYNC_KEYS) {
      const locArr = getArr(k);
      const remArr = Array.isArray(remoteRoot[k]) ? remoteRoot[k] : [];
      const combined = new Map();

      if (!forcePush) {
        remArr.forEach(item => {
          if (item && item.id !== undefined && !deletedSet.has(String(item.id))) {
            combined.set(String(item.id), item);
          }
        });
      }

      locArr.forEach(item => {
        if (item && item.id !== undefined && !deletedSet.has(String(item.id))) {
          const idStr = String(item.id);
          const ex = combined.get(idStr);
          if (!ex || (item._ts || 0) >= (ex._ts || 0)) {
            combined.set(idStr, item);
          }
        }
      });

      const mergedArr = Array.from(combined.values());
      uploadPayload[k] = mergedArr;

      if (JSON.stringify(mergedArr) !== JSON.stringify(locArr)) {
        origSetItem.call(localStorage, k, JSON.stringify(mergedArr));
        changedLocal = true;
      }
      if (JSON.stringify(mergedArr) !== JSON.stringify(remArr)) {
        needUpload = true;
      }
    }

    saveDeletedSet(deletedSet);

    if (needUpload) {
      const cleanBody = JSON.stringify(uploadPayload, (k, v) => (v === undefined || Number.isNaN(v) ? null : v));
      const putRes = await fetch(`${cleanUrl}/komal_v2_cloud.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: cleanBody
      });
      if (!putRes.ok) {
        if (dot) { dot.innerText = `● ${putRes.status}`; }
        isSyncing = false;
        return;
      }
    }

    if (dot) { dot.innerText = '● Live Sync'; dot.style.color = '#16a34a'; }

    if (changedLocal && !forcePush) {
      window.dispatchEvent(new Event('komal-cloud-updated'));
      const page = window.location.pathname.toLowerCase();
      if (page.includes('history') || page.includes('stock') || page.includes('overview') || page.includes('statement') || page.includes('s.html') || page.includes('record')) {
        setTimeout(() => window.location.reload(), 300);
      }
    }
  } catch (e) {
    if (dot) { dot.innerText = '● ' + (e && e.message ? e.message.slice(0, 22) : 'Err'); dot.style.color = '#ea580c'; }
  } finally {
    isSyncing = false;
  }
}

const origSetItem = Storage.prototype.setItem;
localStorage.setItem = function(key, val) {
  if (SYNC_KEYS.includes(key) && !isSyncing) {
    try {
      const prevRaw = localStorage.getItem(key);
      if (typeof window.__recordUndoState === 'function' && !window.__isUndoingOrRestoring) {
        window.__recordUndoState(key, prevRaw);
      }

      const oldArr = getArr(key);
      const newArr = JSON.parse(val) || [];
      const oldMap = new Map(oldArr.map(x => [String(x.id), x]));
      const newIds = new Set(newArr.map(x => String(x.id)));
      const deletedItems = oldArr.filter(x => x && x.id !== undefined && !newIds.has(String(x.id)));

      if (deletedItems.length > 0 && !isAdminDevice()) {
        recordActivity('🚫 Blocked Delete Attempt', `मोबाइल ने ${key} से रिकॉर्ड डिलीट करने की कोशिश की`);
        alert('🔒 सुरक्षा चेतावनी: केवल Main Admin PC ही रिकॉर्ड डिलीट कर सकता है!');
        return;
      }

      if (deletedItems.length > 0 && isAdminDevice() && !window.__isUndoingOrRestoring) {
        const delSet = getDeletedSet();
        const bin = JSON.parse(localStorage.getItem('komal_recycle_bin') || '[]');
        deletedItems.forEach(d => {
          delSet.add(String(d.id));
          bin.unshift({
            binId: Date.now() + '_' + Math.floor(Math.random() * 999),
            storeKey: key,
            item: d,
            deletedBy: getDeviceName(),
            deletedAt: new Date().toLocaleString('en-IN')
          });
          recordActivity('🗑️ Moved to Recycle Bin', `${key} से #${d.billNo || d.id} (${d.partyName || d.name || ''}) Recycle Bin में गया`);
        });
        origSetItem.call(localStorage, 'komal_recycle_bin', JSON.stringify(bin.slice(0, 150)));
        saveDeletedSet(delSet);
      }

      const cleanDelSet = getDeletedSet();
      let delChanged = false;
      newArr.forEach(item => {
        if (item && item.id !== undefined && cleanDelSet.has(String(item.id))) {
          cleanDelSet.delete(String(item.id));
          delChanged = true;
        }
      });
      if (delChanged) saveDeletedSet(cleanDelSet);

      newArr.forEach(item => {
        const idStr = String(item.id);
        const oldItem = oldMap.get(idStr);
        if (!oldItem && !window.__isUndoingOrRestoring) {
          const label = key.includes('sales') ? 'Sales Bill' : key.includes('Purchase') ? 'Purchase Bill' : key.includes('khata') ? 'Payment Entry' : 'Stock Item';
          recordActivity(`➕ New ${label}`, `बिल/ID: #${item.billNo || item.id} | पार्टी/नाम: ${item.partyName || item.name || '-'}`);
        }
      });

      const stamped = newArr.map(item => ({
        ...item,
        _ts: item._ts || Date.now(),
        _by: item._by || getDeviceName()
      }));
      origSetItem.call(this, key, JSON.stringify(stamped));
      if (IS_REAL_LIVE_SITE) setTimeout(() => syncNow(Boolean(window.__isUndoingOrRestoring)), 300);
      return;
    } catch (e) {}
  }
  origSetItem.apply(this, arguments);
};


window.addEventListener('DOMContentLoaded', () => {
  renderControlBar();
  enforceMobileRestrictions();
  syncNow();
  setInterval(() => syncNow(), 3000);
});
