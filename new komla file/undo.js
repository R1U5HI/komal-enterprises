(function() {
  const TRACKED = ['komal_sales_history', 'komal_Purchase_history', 'komal_stock_v2', 'komal_khata_payments'];
  const stack = [];
  const origSet = localStorage.setItem.bind(localStorage);

  localStorage.setItem = function(key, val) {
    if (TRACKED.includes(key)) {
      const prev = localStorage.getItem(key);
      if (prev !== null && prev !== val) {
        stack.push({ key, prev });
        if (stack.length > 25) stack.shift();
      }
    }
    origSet(key, val);
  };

  window.performUndo = function() {
    if (stack.length === 0) return;
    const last = stack.pop();
    origSet(last.key, last.prev);
    location.reload();
  };

  document.addEventListener('keydown', function(e) {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (e.ctrlKey && e.key.toLowerCase() === 'z' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      window.performUndo();
    }
  });
})();
