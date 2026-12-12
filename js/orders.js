// Checkout, order history and order detail pages.

import {
  cancelOrder,
  clearCart,
  createOrder,
  getCart,
  getOrder,
  getOrders,
  orderTotal,
} from './api.js';
import {
  catalogUrl,
  emptyStateHTML,
  errorAlertHTML,
  paginationHTML,
  paymentBadge,
  showToast,
  statusBadge,
} from './components.js';
import { escapeHtml, formatDate, getParam, money } from './utils.js';

/* ------------------------------------------------------------------ */
/* Checkout                                                            */
/* ------------------------------------------------------------------ */

export function initCheckoutPage() {
  const body = document.getElementById('checkout-body');
  if (!body) return;

  body.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>';

  getCart()
    .then((cart) => {
      if (cart.count === 0) {
        body.innerHTML = emptyStateHTML({
          title: 'Nothing to check out',
          text: 'Add something to your cart first.',
          buttonLabel: 'Start shopping',
          href: catalogUrl(),
        });
        return;
      }
      renderForm(cart);
    })
    .catch(() => {
      body.innerHTML = errorAlertHTML('We could not load your cart. Check your connection.', true);
      document.getElementById('retry-load')?.addEventListener('click', initCheckoutPage);
    });

  function renderForm(cart) {
    const lines = cart.items
      .map(
        (item) => `
          <div class="d-flex justify-content-between small py-1">
            <span>${escapeHtml(item.product.name)} <span class="text-secondary">${item.quantity} × ${money(item.product.price)}</span></span>
            <span>${money(item.lineTotal)}</span>
          </div>`,
      )
      .join('');

    body.innerHTML = `
      <h1 class="h2 mb-3">Checkout</h1>
      <div class="row g-4">
        <div class="col-lg-7">
          <section class="card p-3 p-md-4">
            <h2 class="h5 mb-3">Shipping details</h2>
            <div id="checkout-error" aria-live="polite"></div>
            <form id="checkout-form" novalidate>
              <div class="mb-3">
                <label class="form-label" for="f-name">Full name</label>
                <input id="f-name" name="name" type="text" class="form-control" placeholder="Your name" autocomplete="name" aria-describedby="f-name-error" required>
                <div id="f-name-error" class="invalid-feedback">Enter your full name.</div>
              </div>
              <div class="mb-3">
                <label class="form-label" for="f-address">Address</label>
                <input id="f-address" name="address" type="text" class="form-control" placeholder="Street and building" autocomplete="street-address" aria-describedby="f-address-error" required>
                <div id="f-address-error" class="invalid-feedback">Enter your address.</div>
              </div>
              <div class="mb-3">
                <label class="form-label" for="f-city">City</label>
                <input id="f-city" name="city" type="text" class="form-control" placeholder="City" autocomplete="address-level2" aria-describedby="f-city-error" required>
                <div id="f-city-error" class="invalid-feedback">Enter your city.</div>
              </div>
              <div class="mb-3">
                <label class="form-label" for="f-phone">Phone number</label>
                <input id="f-phone" name="phone" type="tel" class="form-control" placeholder="01012345678" autocomplete="tel" inputmode="numeric" aria-describedby="f-phone-error" required>
                <div id="f-phone-error" class="invalid-feedback">Enter an 11-digit phone number.</div>
              </div>
            </form>
          </section>
        </div>
        <div class="col-lg-5">
          <aside class="card p-3" aria-label="Order summary">
            <h2 class="h5">Order summary</h2>
            ${lines}
            <div class="d-flex justify-content-between fw-bold fs-5 border-top mt-2 pt-2">
              <span>Total</span><span>${money(cart.total)}</span>
            </div>
            <button type="submit" form="checkout-form" class="btn btn-primary w-100 mt-3" id="place-order">Place order</button>
            <p class="small text-secondary mt-2 mb-0">Pay when your order arrives.</p>
          </aside>
        </div>
      </div>`;

    const form = document.getElementById('checkout-form');
    const errorArea = document.getElementById('checkout-error');
    const button = document.getElementById('place-order');
    const fields = {
      name: {
        input: document.getElementById('f-name'),
        valid: (value) => value.trim().length > 0,
      },
      address: {
        input: document.getElementById('f-address'),
        valid: (value) => value.trim().length > 0,
      },
      city: {
        input: document.getElementById('f-city'),
        valid: (value) => value.trim().length > 0,
      },
      phone: {
        input: document.getElementById('f-phone'),
        valid: (value) => /^\d{11}$/.test(value.trim()),
      },
    };

    Object.values(fields).forEach(({ input }) => {
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorArea.innerHTML = '';

      let firstInvalid = null;
      Object.values(fields).forEach(({ input, valid }) => {
        const bad = !valid(input.value);
        input.classList.toggle('is-invalid', bad);
        if (bad) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
        if (bad && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      button.disabled = true;
      button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Placing order…';

      try {
        const order = await createOrder({
          name: fields.name.input.value.trim(),
          address: fields.address.input.value.trim(),
          city: fields.city.input.value.trim(),
          phone: fields.phone.input.value.trim(),
          items: cart.items,
        });

        await clearCart();
        window.dispatchEvent(new Event('cart:change'));
        renderSuccess(order);
      } catch (error) {
        errorArea.innerHTML = errorAlertHTML(error.message || 'We could not place your order.', false);
        button.disabled = false;
        button.textContent = 'Place order';
      }
    });
  }

  function renderSuccess(order) {
    body.innerHTML = `
      <div class="text-center py-5">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#1E7A4C" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10"></circle><path d="M7 12.5l3.2 3.2L17 9"></path>
        </svg>
        <h1 class="h2 mt-3">Thank you, your order is placed</h1>
        <p class="text-secondary">Order #${escapeHtml(order.id)}. You can pay when it arrives.</p>
        <div class="d-flex justify-content-center gap-2">
          <a class="btn btn-primary" href="orders.html">View my orders</a>
          <a class="btn btn-outline-primary" href="catalog.html">Continue shopping</a>
        </div>
      </div>`;
  }
}

/* ------------------------------------------------------------------ */
/* My orders                                                           */
/* ------------------------------------------------------------------ */

export function initOrdersPage() {
  const body = document.getElementById('orders-body');
  if (!body) return;

  const page = Number(getParam('page', '1')) || 1;

  function orderRowHTML(order) {
    return `
      <article class="card p-3 mb-2">
        <div class="row align-items-center g-2">
          <div class="col-6 col-md-2 fw-bold">#${escapeHtml(order.id)}</div>
          <div class="col-6 col-md-2 small text-secondary">${formatDate(order.createdAt)}</div>
          <div class="col-4 col-md-2 fw-bold">${money(orderTotal(order))}</div>
          <div class="col-8 col-md-4 d-flex gap-1 flex-wrap">${paymentBadge(order.paymentStatus)}${statusBadge(order.status)}</div>
          <div class="col-12 col-md-2 text-md-end"><a class="btn btn-sm btn-outline-primary" href="order-details.html?id=${encodeURIComponent(order.id)}">View</a></div>
        </div>
      </article>`;
  }

  async function load() {
    body.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>';
    try {
      const result = await getOrders({ page, limit: 4 });

      if (result.total === 0) {
        body.innerHTML = emptyStateHTML({
          title: 'You have no orders yet',
          text: 'Orders you place show up here.',
          buttonLabel: 'Start shopping',
          href: catalogUrl(),
        });
        return;
      }

      body.innerHTML = `
        ${result.items.map(orderRowHTML).join('')}
        ${paginationHTML(result.page, result.pageCount, (number) => `orders.html?page=${number}`)}`;
    } catch {
      body.innerHTML = errorAlertHTML('We could not load your orders. Check your connection.', true);
      document.getElementById('retry-load')?.addEventListener('click', load);
    }
  }

  load();
}

/* ------------------------------------------------------------------ */
/* Order detail                                                        */
/* ------------------------------------------------------------------ */

export function initOrderDetailPage() {
  const body = document.getElementById('order-body');
  if (!body) return;

  const id = Number(getParam('id', '0'));

  async function load() {
    body.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading</span></div></div>';
    try {
      const order = await getOrder(id);
      renderOrder(order);
    } catch {
      body.innerHTML = emptyStateHTML({
        title: 'Order not found',
        text: 'The order you are looking for does not exist.',
        buttonLabel: 'Back to my orders',
        href: 'orders.html',
      });
    }
  }

  function renderOrder(order) {
    const canCancel = order.status === 'pending';
    const locked = order.status === 'processing' || order.status === 'shipped';

    const items = order.items
      .map(
        (item) => `
          <div class="d-flex justify-content-between border-top py-2">
            <span>${escapeHtml(item.name)} <span class="small text-secondary">${item.qty} × ${money(item.price)}</span></span>
            <span>${money(item.price * item.qty)}</span>
          </div>`,
      )
      .join('');

    body.innerHTML = `
      <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
        <h1 class="h2 mb-0">Order #${escapeHtml(order.id)}</h1>
        ${statusBadge(order.status)}
      </div>
      <div class="row g-4">
        <div class="col-lg-8">
          <section class="card p-3">
            <h2 class="h5">Items</h2>
            ${items}
            <div class="d-flex justify-content-between fw-bold fs-5 border-top pt-2">
              <span>Total</span><span>${money(orderTotal(order))}</span>
            </div>
          </section>
        </div>
        <div class="col-lg-4">
          <aside class="card p-3">
            <h2 class="h5">Details</h2>
            <p class="mb-1 small text-secondary">Placed on</p>
            <p>${formatDate(order.createdAt)}</p>
            <p class="mb-1 small text-secondary">Payment</p>
            <p>${paymentBadge(order.paymentStatus)}</p>
            <p class="mb-1 small text-secondary">Ship to</p>
            <p class="mb-0">${escapeHtml(order.address)}<br>${escapeHtml(order.phone)}</p>
            ${
              canCancel
                ? `<div class="border-top mt-3 pt-3">
                    <button type="button" class="btn btn-outline-danger w-100" id="ask-cancel">Cancel order</button>
                    <div class="alert alert-danger mb-0 d-none" id="confirm-cancel" role="alert">
                      Cancel this order?
                      <div class="d-flex gap-2 mt-2">
                        <button type="button" class="btn btn-sm btn-danger" id="confirm-cancel-action">Yes, cancel</button>
                        <button type="button" class="btn btn-sm btn-outline-secondary" id="keep-order">Keep order</button>
                      </div>
                    </div>
                  </div>`
                : ''
            }
            ${
              locked
                ? '<p class="small text-secondary border-top mt-3 pt-3 mb-0">This order can no longer be cancelled.</p>'
                : ''
            }
          </aside>
        </div>
      </div>`;

    const ask = document.getElementById('ask-cancel');
    const confirm = document.getElementById('confirm-cancel');
    const keep = document.getElementById('keep-order');
    const confirmAction = document.getElementById('confirm-cancel-action');

    ask?.addEventListener('click', () => {
      ask.classList.add('d-none');
      confirm.classList.remove('d-none');
    });

    keep?.addEventListener('click', () => {
      confirm.classList.add('d-none');
      ask.classList.remove('d-none');
    });

    confirmAction?.addEventListener('click', async () => {
      confirmAction.disabled = true;
      confirmAction.textContent = 'Cancelling…';
      try {
        await cancelOrder(order.id);
        showToast('Order cancelled.');
        await load();
      } catch (error) {
        showToast(error.message || 'Could not cancel this order.', 'danger');
        confirmAction.disabled = false;
        confirmAction.textContent = 'Yes, cancel';
      }
    });
  }

  load();
}
