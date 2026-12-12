// Shared page chrome and reusable HTML snippets.

import { addToCart, getCart, getCategories, getUser } from './api.js';
import { escapeHtml, getParam, money, capitalize } from './utils.js';

const ROOT = document.body.dataset.root || '';
const PAGE = document.body.dataset.page || '';

export function url(path) {
  return ROOT + path;
}

export function catalogUrl({ category = 'All', q = '', sort = 'new', page = 1 } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (q) params.set('q', q);
  if (sort && sort !== 'new') params.set('sort', sort);
  if (Number(page) > 1) params.set('page', String(page));
  const query = params.toString();
  return url('pages/catalog.html') + (query ? '?' + query : '');
}

export function imageHTML(image, alt, className = '', fallback = 'Image') {
  if (!image) {
    return `<div class="mk-img ${className}">${escapeHtml(fallback)}</div>`;
  }
  return `<img class="mk-photo ${className}" src="${escapeHtml(url(image))}" alt="${escapeHtml(alt)}" loading="lazy">`;
}

function searchIcon() {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-5-5"></path></svg>';
}

function cartIcon() {
  return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 3h3l3 12h11l3-8H6"></path><circle cx="9" cy="20" r="1.5"></circle><circle cx="18" cy="20" r="1.5"></circle></svg>';
}

function headerHTML() {
  const user = getUser();
  const hello = user ? escapeHtml(user.name.split(' ')[0]) : 'sign in';
  const accountUrl = url(user ? 'pages/profile.html' : 'pages/login.html');

  return `
    <header class="mk-header">
      <div class="container d-flex flex-wrap align-items-center gap-3 py-2">
        <a class="btn btn-link mk-brand p-0" href="${url('index.html')}">Market</a>
        <div class="small lh-sm d-none d-lg-block">Deliver to<br><strong>Egypt</strong></div>
        <form class="input-group col-12 col-md flex-grow-1 order-3 order-md-2" id="nav-search" role="search" action="${url('pages/catalog.html')}" method="get">
          <label class="visually-hidden" for="nav-category">Search category</label>
          <select class="form-select mk-cat" id="nav-category" name="category" aria-label="Search category">
            <option value="All">All</option>
          </select>
          <label class="visually-hidden" for="nav-q">Search products</label>
          <input type="search" class="form-control" id="nav-q" name="q" placeholder="Search Market" aria-label="Search products" autocomplete="off">
          <button type="submit" class="btn mk-search px-3" aria-label="Search">${searchIcon()}</button>
        </form>
        <div class="d-flex align-items-center gap-1 ms-auto order-2 order-md-3">
          <a class="btn btn-sm mk-link text-start lh-sm" href="${accountUrl}">Hello, ${hello}<br><strong>Account</strong></a>
          <a class="btn btn-sm mk-link text-start lh-sm d-none d-md-block" href="${url('pages/orders.html')}">My<br><strong>Orders</strong></a>
          <a class="btn btn-sm mk-link d-flex align-items-center gap-1" href="${url('pages/cart.html')}">${cartIcon()}<span class="badge text-bg-light" id="cart-count">0</span><strong>Cart</strong></a>
        </div>
      </div>
      <nav class="mk-subnav" aria-label="Categories">
        <div class="container d-flex gap-1 py-1 overflow-auto" id="nav-chips">
          <a class="btn btn-sm mk-link active" href="${catalogUrl()}">☰ All</a>
        </div>
      </nav>
    </header>`;
}

function footerHTML() {
  const user = getUser();
  return `
    <footer class="border-top bg-white py-4 mt-4">
      <div class="container d-flex flex-wrap align-items-center justify-content-between gap-2">
        <a class="mk-brand text-decoration-none" href="${url('index.html')}">Market</a>
        <div class="d-flex flex-wrap">
          <a class="btn btn-link btn-sm" href="${url('index.html')}">Home</a>
          <a class="btn btn-link btn-sm" href="${catalogUrl()}">Shop</a>
          <a class="btn btn-link btn-sm" href="${url('pages/orders.html')}">My orders</a>
          <a class="btn btn-link btn-sm" href="${url(user ? 'pages/profile.html' : 'pages/login.html')}">Account</a>
        </div>
        <span class="small text-secondary">A college web-development project, 2026.</span>
      </div>
    </footer>`;
}

async function refreshCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  try {
    const cart = await getCart();
    badge.textContent = String(cart.count);
  } catch {
    badge.textContent = '0';
  }
}

function renderCategories(categories, select) {
  const names = ['All', ...categories.map((category) => category.name)];
  select.innerHTML = names
    .map(
      (name) =>
        `<option value="${escapeHtml(name)}">${name === 'All' ? 'All' : escapeHtml(name)}</option>`,
    )
    .join('');

  const activeCategory = getParam('category', 'All');
  select.value = PAGE === 'catalog' && names.includes(activeCategory) ? activeCategory : 'All';

  const chips = document.getElementById('nav-chips');
  if (!chips) return;
  chips.innerHTML = names
    .map((name) => {
      const active = PAGE === 'catalog' && activeCategory === name ? ' active' : '';
      const label = name === 'All' ? '☰ All' : escapeHtml(name);
      return `<a class="btn btn-sm mk-link${active}" href="${catalogUrl({ category: name })}"${active ? ' aria-current="page"' : ''}>${label}</a>`;
    })
    .join('');
}

export async function initLayout() {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  if (header) header.innerHTML = headerHTML();
  if (footer) footer.innerHTML = footerHTML();

  const searchForm = document.getElementById('nav-search');
  const searchInput = document.getElementById('nav-q');
  const searchCategory = document.getElementById('nav-category');

  if (searchInput && PAGE === 'catalog') {
    searchInput.value = getParam('q');
  }

  if (searchForm && searchInput && searchCategory) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      window.location.assign(
        catalogUrl({
          category: searchCategory.value || 'All',
          q: searchInput.value.trim(),
        }),
      );
    });
  }

  window.addEventListener('cart:change', refreshCartBadge);
  await Promise.allSettled([
    getCategories().then((categories) => {
      if (searchCategory) renderCategories(categories, searchCategory);
    }),
    refreshCartBadge(),
  ]);
}

/* ------------------------------------------------------------------ */
/* Reusable components                                                 */
/* ------------------------------------------------------------------ */

export function productCardHTML(product, { heading = 'h3' } = {}) {
  const tag = /^h[2-6]$/.test(heading) ? heading : 'h3';
  const outOfStock = product.stock <= 0;
  const stockText = outOfStock
    ? 'Out of stock'
    : product.stock < 5
      ? `Only ${product.stock} left`
      : 'In stock';
  const stockClass = 'small ' + (outOfStock ? 'text-secondary' : product.stock < 5 ? 'text-danger' : 'text-success');

  return `
    <article class="card mk-card h-100">
      <div class="ratio ratio-4x3">${imageHTML(product.image, product.name, 'card-img-top', product.category)}</div>
      <div class="card-body d-flex flex-column p-3">
        <${tag} class="h6">${escapeHtml(product.name)}</${tag}>
        <p class="fw-bold mb-1">${money(product.price)}</p>
        <p class="${stockClass}">${escapeHtml(stockText)}</p>
        <a class="btn btn-link btn-sm p-0 mb-2 text-start" href="${url('pages/product.html')}?id=${encodeURIComponent(product.id)}">View details</a>
        <button type="button" class="btn btn-sm btn-primary mt-auto" data-add-to-cart="${escapeHtml(product.id)}"${outOfStock ? ' disabled' : ''}>Add to cart</button>
      </div>
    </article>`;
}

export function paginationHTML(page, pageCount, hrefFor) {
  if (pageCount <= 1) return '';
  const items = Array.from({ length: pageCount }, (_, index) => {
    const number = index + 1;
    if (number === page) {
      return `<li class="page-item active" aria-current="page"><span class="page-link">${number}</span></li>`;
    }
    return `<li class="page-item"><a class="page-link" href="${hrefFor(number)}">${number}</a></li>`;
  }).join('');

  return `<nav class="mt-4" aria-label="Pages"><ul class="pagination justify-content-center">${items}</ul></nav>`;
}

export function statusBadge(status) {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const value = allowed.includes(status) ? status : 'pending';
  return `<span class="badge rounded-pill mk-${value}">${capitalize(value)}</span>`;
}

export function paymentBadge(paymentStatus) {
  const paid = paymentStatus === 'Paid';
  return `<span class="badge rounded-pill ${paid ? 'mk-delivered' : 'mk-pending'}">${paid ? 'Paid' : 'Unpaid'}</span>`;
}

export function emptyStateHTML({ title, text, buttonLabel, href }) {
  return `
    <div class="card text-center p-5">
      <h2 class="h5">${escapeHtml(title)}</h2>
      <p class="text-secondary">${escapeHtml(text)}</p>
      <div><a class="btn btn-primary" href="${href}">${escapeHtml(buttonLabel)}</a></div>
    </div>`;
}

export function errorAlertHTML(message = 'We could not load products. Check your connection.', retry = true) {
  return `
    <div class="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
      <span>${escapeHtml(message)}</span>
      ${retry ? '<button type="button" class="btn btn-sm btn-outline-danger" id="retry-load">Try again</button>' : ''}
    </div>`;
}

export function loadingHTML() {
  const cards = Array.from(
    { length: 3 },
    () => `
      <div class="col-6 col-lg-4">
        <div class="card placeholder-glow">
          <div class="ratio ratio-4x3"><span class="placeholder bg-secondary"></span></div>
          <div class="card-body"><span class="placeholder col-8"></span> <span class="placeholder col-4"></span></div>
        </div>
      </div>`,
  ).join('');

  return `
    <div class="text-center mb-3"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>
    <div class="row g-3" aria-hidden="true">${cards}</div>`;
}

export function showToast(message, variant = 'success') {
  let stack = document.getElementById('toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toast-stack';
    stack.setAttribute('aria-live', 'polite');
    stack.setAttribute('aria-atomic', 'false');
    document.body.appendChild(stack);
  }

  const toast = document.createElement('div');
  toast.className = 'toast show' + (variant === 'danger' ? ' text-bg-danger' : '');
  toast.setAttribute('role', variant === 'danger' ? 'alert' : 'status');
  toast.innerHTML = `<div class="toast-body">${escapeHtml(message)}</div>`;
  stack.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
    if (stack && stack.childElementCount === 0) stack.remove();
  }, 2800);
}

// Product cards on the Home and Catalog pages can add straight to the cart.
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button || button.disabled) return;

  event.preventDefault();
  const original = button.textContent;
  button.disabled = true;
  button.textContent = 'Adding…';

  try {
    await addToCart(Number(button.dataset.addToCart), 1);
    window.dispatchEvent(new Event('cart:change'));
    showToast('Added to your cart.');
  } catch (error) {
    showToast(error.message || 'Could not add to cart.', 'danger');
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
});
