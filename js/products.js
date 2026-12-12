// Home, catalog and product-detail page logic.

import { addToCart, getCategories, getProduct, getProducts } from './api.js';
import {
  catalogUrl,
  emptyStateHTML,
  errorAlertHTML,
  imageHTML,
  loadingHTML,
  paginationHTML,
  productCardHTML,
  showToast,
} from './components.js';
import { escapeHtml, getParam, money } from './utils.js';

function stockInfo(stock) {
  if (stock <= 0) return { text: 'Out of stock', className: 'small text-secondary' };
  if (stock < 5) return { text: `Only ${stock} left`, className: 'small text-danger' };
  return { text: 'In stock', className: 'small text-success' };
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

export function initHomePage() {
  const categoriesEl = document.getElementById('home-categories');
  const featuredEl = document.getElementById('home-featured');
  if (!categoriesEl || !featuredEl) return;

  categoriesEl.innerHTML = Array.from(
    { length: 4 },
    () => '<div class="col-6 col-md-3"><div class="card placeholder-glow p-2"><div class="ratio ratio-16x9"><span class="placeholder"></span></div><span class="placeholder col-7 mt-2"></span></div></div>',
  ).join('');
  featuredEl.innerHTML = Array.from(
    { length: 4 },
    () => '<div class="col-6 col-lg-3"><div class="card placeholder-glow"><div class="ratio ratio-4x3"><span class="placeholder"></span></div><div class="card-body"><span class="placeholder col-8"></span> <span class="placeholder col-5"></span></div></div></div>',
  ).join('');

  async function load() {
    try {
      const [categories, featured] = await Promise.all([
        getCategories(),
        getProducts({ limit: 4 }),
      ]);

      categoriesEl.innerHTML = categories
        .map(
          (category) => `
            <div class="col-6 col-md-3">
              <a class="card mk-card w-100 h-100 p-2 text-start text-decoration-none" href="${catalogUrl({ category: category.name })}">
                <span class="ratio ratio-16x9 d-block">${imageHTML(category.image, category.name, 'rounded')}</span>
                <span class="fw-semibold mt-2">${escapeHtml(category.name)}</span>
              </a>
            </div>`,
        )
        .join('');

      featuredEl.innerHTML = featured.items
        .map(
          (product) => `
            <div class="col-6 col-lg-3">${productCardHTML(product, { heading: 'h3' })}</div>`,
        )
        .join('');
    } catch (error) {
      featuredEl.innerHTML = errorAlertHTML('We could not load the shop. Check your connection.', true);
      document.getElementById('retry-load')?.addEventListener('click', load);
    }
  }

  load();
}

/* ------------------------------------------------------------------ */
/* Catalog                                                             */
/* ------------------------------------------------------------------ */

export function initCatalogPage() {
  const categorySelect = document.getElementById('filter-category');
  const sortSelect = document.getElementById('filter-sort');
  const countEl = document.getElementById('result-count');
  const body = document.getElementById('catalog-body');
  if (!categorySelect || !sortSelect || !countEl || !body) return;

  const state = {
    category: getParam('category', 'All'),
    q: getParam('q', ''),
    sort: getParam('sort', 'new'),
    page: Number(getParam('page', '1')) || 1,
  };

  function go(overrides) {
    window.location.assign(catalogUrl({ ...state, ...overrides, page: 1 }));
  }

  async function fillCategories() {
    try {
      const categories = await getCategories();
      const names = ['All', ...categories.map((category) => category.name)];
      if (!names.includes(state.category)) state.category = 'All';

      categorySelect.innerHTML = names
        .map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
        .join('');
      categorySelect.value = state.category;
    } catch {
      categorySelect.innerHTML = '<option value="All">All</option>';
    }
  }

  categorySelect.addEventListener('change', () => go({ category: categorySelect.value, q: state.q }));
  sortSelect.addEventListener('change', () => go({ sort: sortSelect.value }));

  async function load() {
    countEl.textContent = 'Loading products';
    body.innerHTML = loadingHTML();

    try {
      const result = await getProducts(state);
      state.page = result.page;

      if (!result.total) {
        countEl.textContent = '0 results';
        body.innerHTML = emptyStateHTML({
          title: 'No products found',
          text: 'Try another word or category.',
          buttonLabel: 'Clear filters',
          href: catalogUrl(),
        });
        return;
      }

      const start = (result.page - 1) * result.limit + 1;
      const end = Math.min(result.page * result.limit, result.total);
      countEl.textContent = `Showing ${start}–${end} of ${result.total}`;

      const grid = result.items
        .map(
          (product) => `<div class="col-6 col-lg-4">${productCardHTML(product, { heading: 'h2' })}</div>`,
        )
        .join('');

      body.innerHTML = `
        <div class="row g-3">${grid}</div>
        ${paginationHTML(result.page, result.pageCount, (number) => catalogUrl({ ...state, page: number }))}`;
    } catch (error) {
      countEl.textContent = '0 results';
      body.innerHTML = errorAlertHTML('We could not load products. Check your connection.', true);
      document.getElementById('retry-load')?.addEventListener('click', load);
    }
  }

  sortSelect.value = ['new', 'low', 'high'].includes(state.sort) ? state.sort : 'new';
  state.sort = sortSelect.value;

  fillCategories().then(load);
}

/* ------------------------------------------------------------------ */
/* Product detail                                                      */
/* ------------------------------------------------------------------ */

export function initProductPage() {
  const body = document.getElementById('product-body');
  if (!body) return;

  const id = Number(getParam('id', '0'));

  async function load() {
    body.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>';

    try {
      const product = await getProduct(id);
      renderProduct(product);
    } catch {
      body.innerHTML = emptyStateHTML({
        title: 'Product not found',
        text: 'The product you are looking for does not exist or was removed.',
        buttonLabel: 'Back to shop',
        href: catalogUrl(),
      });
    }
  }

  function renderProduct(product) {
    const stock = stockInfo(product.stock);
    const soldOut = product.stock <= 0;
    document.title = `${product.name} — Market`;

    body.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-6">
          <div class="ratio ratio-1x1">${imageHTML(product.image, product.name, 'rounded-4', product.category)}</div>
        </div>
        <div class="col-lg-6">
          <span class="badge mk-tint text-dark mb-2">${escapeHtml(product.category)}</span>
          <h1 class="h2">${escapeHtml(product.name)}</h1>
          <p class="fs-3 fw-bold">${money(product.price)}</p>
          <p class="${stock.className}">${escapeHtml(stock.text)}</p>
          <p class="text-secondary">${escapeHtml(product.description)}</p>
          <div class="d-flex flex-wrap gap-3 mt-4">
            <div class="input-group w-auto" role="group" aria-label="Quantity">
              <button type="button" class="btn btn-outline-secondary" id="qty-dec" aria-label="Decrease" disabled>−</button>
              <output class="input-group-text bg-white px-4" id="qty-value" aria-live="polite">1</output>
              <button type="button" class="btn btn-outline-secondary" id="qty-inc" aria-label="Increase"${soldOut || product.stock <= 1 ? ' disabled' : ''}>+</button>
            </div>
            <button type="button" class="btn btn-primary px-4" id="product-add"${soldOut ? ' disabled' : ''}>Add to cart</button>
          </div>
          <div id="product-toast" class="mt-3" aria-live="polite"></div>
        </div>
      </div>`;

    let quantity = 1;
    const max = Math.max(1, product.stock);
    const dec = document.getElementById('qty-dec');
    const inc = document.getElementById('qty-inc');
    const value = document.getElementById('qty-value');
    const addButton = document.getElementById('product-add');
    const toastArea = document.getElementById('product-toast');

    let toastTimer;
    function showInlineToast(message) {
      window.clearTimeout(toastTimer);
      toastArea.innerHTML = `<div class="toast show" role="status"><div class="toast-body">${escapeHtml(message)}</div></div>`;
      toastTimer = window.setTimeout(() => {
        toastArea.innerHTML = '';
      }, 3000);
    }

    function updateStepper() {
      value.textContent = String(quantity);
      dec.disabled = soldOut || quantity <= 1;
      inc.disabled = soldOut || quantity >= max;
    }

    dec.addEventListener('click', () => {
      if (quantity > 1) {
        quantity -= 1;
        updateStepper();
      }
    });

    inc.addEventListener('click', () => {
      if (quantity < max) {
        quantity += 1;
        updateStepper();
      }
    });

    addButton.addEventListener('click', async () => {
      const original = addButton.textContent;
      addButton.disabled = true;
      addButton.textContent = 'Adding…';

      try {
        await addToCart(product.id, quantity);
        window.dispatchEvent(new Event('cart:change'));
        showInlineToast('Added to your cart.');
      } catch (error) {
        showToast(error.message || 'Could not add to cart.', 'danger');
      } finally {
        addButton.disabled = soldOut;
        addButton.textContent = original;
      }
    });

    updateStepper();
  }

  load();
}
