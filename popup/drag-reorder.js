/*
 * List reordering for the extension popup.
 * Lets rows (direct children with data-reorder-id) be dragged within their list, or moved with ArrowUp and
 * ArrowDown on a focused .pcs-handle, and reports the new order of ids. Used by the sidebar sections and
 * the two app rail lists.
 * Globals: PCS.enableReorder.
 * Doc: docs/notes/popup/drag-reorder.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  function rows(list) {
    return [...list.querySelectorAll(':scope > [data-reorder-id]')];
  }

  function currentOrder(list) {
    return rows(list).map(row => row.dataset.reorderId);
  }

  function rowOf(list, node) {
    const row = node.closest('[data-reorder-id]');
    return row && row.parentElement === list ? row : null;
  }

  PCS.enableReorder = function (list, onReorder) {
    let dragged = null;
    let startOrder = '';

    list.addEventListener('dragstart', event => {
      const row = rowOf(list, event.target);
      if (!row) return;
      dragged = row;
      startOrder = currentOrder(list).join(',');
      row.classList.add('pcs-dragging');
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', row.dataset.reorderId);
    });

    list.addEventListener('dragover', event => {
      if (!dragged) return;
      event.preventDefault();
      const over = rowOf(list, event.target);
      if (!over || over === dragged) return;
      const box = over.getBoundingClientRect();
      const after = event.clientY > box.top + box.height / 2;
      list.insertBefore(dragged, after ? over.nextSibling : over);
    });

    list.addEventListener('drop', event => event.preventDefault());

    list.addEventListener('dragend', () => {
      if (!dragged) return;
      dragged.classList.remove('pcs-dragging');
      dragged = null;
      const order = currentOrder(list);
      if (order.join(',') !== startOrder) onReorder(order);
    });

    list.addEventListener('keydown', event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      const handle = event.target.closest('.pcs-handle');
      if (!handle) return;
      const row = rowOf(list, handle);
      if (!row) return;
      const target = event.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
      if (!target) return;
      event.preventDefault();
      list.insertBefore(row, event.key === 'ArrowUp' ? target : target.nextSibling);
      handle.focus();
      onReorder(currentOrder(list));
    });
  };
})();
