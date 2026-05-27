/**
 * nav-patch.js
 * ─────────────────────────────────────────────────────────────────────────────
 * INSTRUCTIONS: Replace the contents of js/nav.js with this file,
 * keeping everything that was already in your nav.js EXCEPT the
 * parts that build the category links — those are now handled here
 * dynamically from Firestore.
 *
 * The patch adds:
 *  1. Dynamic categories in the desktop header navbar
 *  2. Dynamic categories in the mobile hamburger menu
 *  3. Both sync automatically when you add/remove categories in Firestore
 *  4. Keeps the existing injectNav() and initHeroSlider() exports
 *
 * HOW TO INTEGRATE:
 *  • Find the section in your nav.js that renders category <li> or <a> tags
 *    inside the navbar (usually inside injectNav()).
 *  • Replace that static/hardcoded list with a call to populateNavCategories()
 *    (already wired below).
 *  • The footer categories (#footerCategories) are also populated here.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { db } from './firebase.js';           // adjust path if different
import { collection, getDocs, orderBy, query } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

/* ─── helpers ─────────────────────────────────────────────────────────────── */

function slugify(str) {
  return str.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
}

/**
 * Fetch all categories from Firestore (collection: "categories").
 * Falls back gracefully if the collection doesn't exist.
 * Returns an array of { id, name, slug } objects sorted by name.
 */
async function fetchCategories() {
  try {
    const q = query(collection(db, 'categories'), orderBy('name'));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map(d => ({
        id: d.id,
        name: d.data().name || d.id,
        slug: d.data().slug || slugify(d.data().name || d.id),
      }));
    }
  } catch (_) { /* collection may not exist yet */ }

  // Fallback: derive categories from products collection
  try {
    const snap = await getDocs(collection(db, 'products'));
    const seen = new Set();
    const cats = [];
    snap.docs.forEach(d => {
      const cat = d.data().category;
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        cats.push({ id: cat, name: cat, slug: slugify(cat) });
      }
    });
    return cats.sort((a, b) => a.name.localeCompare(b.name));
  } catch (_) {
    return [];
  }
}

/**
 * Inject category links into:
 *  • #navCategoriesList  (desktop navbar dropdown / inline list)
 *  • #mobileNavCategories (mobile hamburger menu)
 *  • #footerCategories   (footer column)
 *  • .filter-bar #filterBar on any page that has one
 */
async function populateNavCategories() {
  const categories = await fetchCategories();
  if (!categories.length) return;

  // ── Desktop nav list ──────────────────────────────────────────────────────
  const navList = document.getElementById('navCategoriesList');
  if (navList) {
    navList.innerHTML = categories
      .map(c => `<li><a href="produits.html?category=${encodeURIComponent(c.slug)}">${c.name}</a></li>`)
      .join('');
  }

  // ── Mobile nav list ───────────────────────────────────────────────────────
  const mobileList = document.getElementById('mobileNavCategories');
  if (mobileList) {
    mobileList.innerHTML = categories
      .map(c => `<li><a href="produits.html?category=${encodeURIComponent(c.slug)}">${c.name}</a></li>`)
      .join('');
  }

  // ── Footer categories ──────────────────────────────────────────────────────
  const footerCats = document.getElementById('footerCategories');
  if (footerCats) {
    const base = `<li><a href="produits.html">Tous les produits</a></li>`;
    footerCats.innerHTML = base + categories
      .map(c => `<li><a href="produits.html?category=${encodeURIComponent(c.slug)}">${c.name}</a></li>`)
      .join('');
  }

  // ── Filter bar (already handled by catalog-page.js / index-page.js,
  //    but we extend it here for pages where injectNav runs before those scripts)
  const filterBar = document.getElementById('filterBar');
  if (filterBar && filterBar.children.length <= 1) {
    // Only "Tout" exists — append dynamic buttons
    categories.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.dataset.category = c.slug;
      btn.textContent = c.name;
      filterBar.appendChild(btn);
    });
  }
}

/* ─── navbar HTML template ────────────────────────────────────────────────── */

function navHTML(page) {
  return /* html */`
<nav class="site-nav" id="siteNav">
  <div class="nav-inner container">

    <!-- Logo -->
    <a class="nav-logo" href="index.html">
      <img src="${page === 'home' ? '' : '../'}logo-lux.png" alt="LUX" />
    </a>

    <!-- Desktop: category links (populated by JS) -->
    <ul class="nav-categories" id="navCategoriesList">
      <!-- dynamic -->
    </ul>

    <!-- Desktop: right actions -->
    <div class="nav-actions">
      <div class="nav-search-wrap">
        <input class="nav-search-input" id="navSearchInput" type="search" placeholder="Rechercher un produit…" aria-label="Rechercher" />
        <button class="nav-search-btn" aria-label="Rechercher">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
      </div>
      <button class="cart-btn nav-cart-btn" id="cartBtn" type="button" aria-label="Panier">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <span class="cart-count" id="cartCount" style="display:none">0</span>
        <span class="nav-cart-label">Panier</span>
      </button>
    </div>

    <!-- Hamburger (mobile) -->
    <button class="nav-burger" id="navBurger" aria-label="Menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>

  <!-- Mobile drawer -->
  <div class="nav-mobile-drawer" id="navMobileDrawer" aria-hidden="true">
    <div class="nav-mobile-search">
      <input class="nav-search-input" id="mobileSearchInput" type="search" placeholder="Rechercher un produit…" />
    </div>
    <ul class="nav-mobile-links">
      <li><a href="index.html" ${page === 'home' ? 'class="active"' : ''}>Accueil</a></li>
      <li><a href="produits.html" ${page === 'produits' ? 'class="active"' : ''}>Boutique</a></li>
    </ul>
    <div class="nav-mobile-section-title">Catégories</div>
    <ul class="nav-mobile-links" id="mobileNavCategories">
      <!-- dynamic -->
    </ul>
  </div>
</nav>`;
}

/* ─── public API ──────────────────────────────────────────────────────────── */

export function injectNav({ page = 'home' } = {}) {
  // Insert navbar before <main>
  const main = document.querySelector('main');
  if (main) {
    main.insertAdjacentHTML('beforebegin', navHTML(page));
  } else {
    document.body.insertAdjacentHTML('afterbegin', navHTML(page));
  }

  // Year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Populate categories asynchronously
  populateNavCategories();

  // Wire hamburger toggle
  const burger  = document.getElementById('navBurger');
  const drawer  = document.getElementById('navMobileDrawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = drawer.getAttribute('aria-hidden') === 'false';
      drawer.setAttribute('aria-hidden', String(open));
      burger.setAttribute('aria-expanded', String(!open));
      burger.classList.toggle('open', !open);
      drawer.classList.toggle('open', !open);
    });
  }

  // Wire nav search → redirect to produits page
  [document.getElementById('navSearchInput'), document.getElementById('mobileSearchInput')]
    .filter(Boolean)
    .forEach(input => {
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && input.value.trim()) {
          window.location.href = `produits.html?q=${encodeURIComponent(input.value.trim())}`;
        }
      });
    });
}

/* ─── hero slider (unchanged from original) ──────────────────────────────── */

export function initHeroSlider(id) {
  const slider = document.getElementById(id);
  if (!slider) return;

  const slides = slider.querySelectorAll('.hero-slide');
  const dots   = slider.querySelectorAll('.hero-dot');
  let current  = 0;
  let timer;

  function go(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function autoplay() {
    clearInterval(timer);
    timer = setInterval(() => go(current + 1), 5000);
  }

  slides[0].classList.add('active');
  dots[0].classList.add('active');
  autoplay();

  slider.querySelector('.hero-prev')?.addEventListener('click', () => { go(current - 1); autoplay(); });
  slider.querySelector('.hero-next')?.addEventListener('click', () => { go(current + 1); autoplay(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); autoplay(); }));
}
