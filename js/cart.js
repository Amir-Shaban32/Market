// Cart page: rows, quantity stepping, removal and summary.

import { getCart, removeFromCart, setCartQuantity } from './api.js';
import { catalogUrl, emptyStateHTML, errorAlertHTML, imageHTML, showToast } from './components.js';
import { escapeHtml, money } from './utils.js';

export function initCartPage() {
  const body = document.getElementById('cart-body');
  if (!body) return;

  let cart = null;

  function rowHTML(item) {
    const { product, quantity, lineTotal } = item;
    return `
      <div class="card p-3 mb-2">
        <div class="row align-items-center g-2">
          <div class="col-3 col-md-2">
            <div class="ratio ratio-1x1">${imageHTML(product.image, product.name, 'rounded')}</div>
          </div>
          <div class="col-9 col-md-4">
            <strong>${escapeHtml(product.name)}</strong><br>
            <span class="small text-secondary">${money(product.price)}</span>
          </div>
          <div class="col-6 col-md-3">
            <div class="btn-group btn-group-sm" role="group" aria-label="Quantity for ${escapeHtml(product.name)}">
              <button type="button" class="btn btn-outline-secondary" data-cart-dec="${product.id}" aria-label="Decrease"${quantity <= 1 ? ' disabled' : ''}>−</button>
              <span class="btn btn-outline-secondary px-3 disabled" aria-live="polite">${quantity}</span>
              <button type="button" class="btn btn-outline-secondary" data-cart-inc="${product.id}" aria-label="Increase"${quantity >= product.stock ? ' disabled' : ''}>+</button>
            </div>
          </div>
          <div class="col-3 col-md-2 fw-bold text-md-end">${money(lineTotal)}</div>
          <div class="col-3 col-md-1 text-end">
            <button type="button" class="btn btn-link btn-sm text-danger p-0" data-cart-remove="${product.id}">Remove</button>
          </div>
        </div>
      </div>`;
  }

  function renderCart() {
    if (cart.count === 0) {
      body.innerHTML = emptyStateHTML({
        title: 'Your cart is empty',
        text: 'Items you add show up here.',
        buttonLabel: 'Start shopping',
        href: catalogUrl(),
      });
      return;
    }

    body.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-8">${cart.items.map(rowHTML).join('')}</div>
        <div class="col-lg-4">
          <aside class="card p-3" aria-label="Order summary">
            <h2 class="h5">Order summary</h2>
            <div class="d-flex justify-content-between">
              <span class="text-secondary">Subtotal (${cart.count} ${cart.count === 1 ? 'item' : 'items'})</span>
              <span>${money(cart.subtotal)}</span>
            </div>
            <div class="d-flex justify-content-between fw-bold fs-5 border-top mt-2 pt-2">
              <span>Total</span><span>${money(cart.total)}</span>
            </div>
            <a class="btn btn-primary w-100 mt-3" href="checkout.html">Checkout</a>
            <p class="small text-secondary mt-2 mb-0">Pay when your order arrives.</p>
          </aside>
        </div>
      </div>`;
  }

  async function refresh() {
    body.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>';
    try {
      cart = await getCart();
      renderCart();
    } catch (error) {
      body.innerHTML = errorAlertHTML('We could not load your cart. Check your connection.', true);
      document.getElementById('retry-load')?.addEventListener('click', refresh);
    }
  }

  body.addEventListener('click', async (event) => {
    const decrease = event.target.closest('[data-cart-dec]');
    const increase = event.target.closest('[data-cart-inc]');
    const remove = event.target.closest('[data-cart-remove]');
    const control = decrease || increase || remove;
    if (!control || !cart) return;

    const productId = Number(
      control.dataset.cartDec || control.dataset.cartInc || control.dataset.cartRemove,
    );
    const item = cart.items.find((entry) => entry.product.id === productId);
    if (!item) return;

    control.disabled = true;

    try {
      if (decrease) {
        await setCartQuantity(productId, item.quantity - 1);
      } else if (increase) {
        await setCartQuantity(productId, item.quantity + 1);
      } else {
        await removeFromCart(productId);
        showToast('Item removed from your cart.');
      }
      window.dispatchEvent(new Event('cart:change'));
      cart = await getCart();
      renderCart();
    } catch (error) {
      showToast(error.message || 'Could not update your cart.', 'danger');
      control.disabled = false;
    }
  });

  refresh();
}
