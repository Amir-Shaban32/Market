// Page bootstrap: inject the shared header/footer, then run the page module.

import { initLayout } from './components.js';
import { initHomePage, initCatalogPage, initProductPage } from './products.js';
import { initCartPage } from './cart.js';
import { initCheckoutPage, initOrderDetailPage, initOrdersPage } from './orders.js';
import { initLoginPage, initProfilePage, initRegisterPage } from './auth.js';

const pages = {
  home: initHomePage,
  catalog: initCatalogPage,
  product: initProductPage,
  cart: initCartPage,
  checkout: initCheckoutPage,
  orders: initOrdersPage,
  'order-details': initOrderDetailPage,
  login: initLoginPage,
  register: initRegisterPage,
  profile: initProfilePage,
};

async function start() {
  try {
    await initLayout();
  } catch (error) {
    console.error('Could not render the page header:', error);
  }

  const init = pages[document.body.dataset.page];
  if (!init) return;

  try {
    await init();
  } catch (error) {
    console.error('Could not initialise this page:', error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
