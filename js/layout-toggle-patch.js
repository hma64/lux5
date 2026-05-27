/**
 * layout-toggle-patch.js
 * ─────────────────────────────────────────────────────────────────────────────
 * INSTRUCTIONS:
 *   Add this import at the TOP of both js/catalog-page.js and js/index-page.js:
 *
 *     import { initLayoutToggle } from './layout-toggle-patch.js';
 *
 *   Then call it AFTER your products are rendered:
 *
 *     initLayoutToggle();
 *
 *   That's it. The grid/list buttons in the HTML will start working.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const LS_KEY = 'lux_layout_pref';

export function initLayoutToggle() {
  const gridBtn   = document.getElementById('layoutGrid');
  const listBtn   = document.getElementById('layoutList');
  const container = document.getElementById('productsContainer');

  if (!gridBtn || !listBtn || !container) return;

  // Restore saved preference
  const saved = localStorage.getItem(LS_KEY) || 'grid';
  applyLayout(saved);

  gridBtn.addEventListener('click', () => {
    applyLayout('grid');
    localStorage.setItem(LS_KEY, 'grid');
  });

  listBtn.addEventListener('click', () => {
    applyLayout('list');
    localStorage.setItem(LS_KEY, 'list');
  });

  function applyLayout(mode) {
    if (mode === 'list') {
      container.classList.add('layout-list');
      container.classList.remove('layout-grid');
      listBtn.classList.add('active');
      gridBtn.classList.remove('active');
    } else {
      container.classList.add('layout-grid');
      container.classList.remove('layout-list');
      gridBtn.classList.add('active');
      listBtn.classList.remove('active');
    }
  }
}
