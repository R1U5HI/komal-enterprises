(function() {
  const TRACKED = ['komal_sales_history', 'komal_Purchase_history', 'komal_stock_v2', 'komal_khata_payments'];
  const UNDO_STORAGE_KEY = 'komal_undo_stack_v1';

  function getStack() {
    try { return JSON.parse(localStorage.getItem(UNDO_STORAGE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function saveStack(arr) {
    try { Storage.prototype.setItem.call(localStorage, UNDO_STORAGE_KEY, JSON.stringify(arr.slice(-15))); }
    catch (e) {}
  }

  // Backup hook jo cloud-sync ke saath milkar chalega
  window.__recordUndoState = function(key, prevVal) {
    if (!TRACKED.includes(key) || prevVal === null) return;
    const stack = getStack();
    if (stack.length > 0 && stack[stack.length - 1].prev === prevVal) return;
    stack.push({ key, prev: prevVal });
    saveStack(stack);
  };

  window.performUndo = function() {
    const stack = getStack();
    if (stack.length === 0) {
      alert('⚠️ Undo करने के लिए कोई पिछला बदलाव नहीं है!');
      return;
    }
    const last = stack.pop();
    saveStack(stack);
    window.__isUndoingOrRestoring = true;
    localStorage.setItem(last.key, last.prev);
    window.__isUndoingOrRestoring = false;
    alert('✅ पिछला बदलाव वापस (Undo) हो गया!');
    setTimeout(() => location.reload(), 600);
  };

  document.addEventListener('keydown', function(e) {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (e.ctrlKey && e.key.toLowerCase() === 'z' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      window.performUndo();
    }
  });
})();
