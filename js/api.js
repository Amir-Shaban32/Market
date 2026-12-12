// Central data layer.
//
// The storefront currently runs on a local demo adapter so it works without a
// backend. Every function below has the same async shape as an HTTP request, so
// it can be replaced with fetch() calls later without touching the pages.
//
// Expected REST endpoints when the backend is ready:
//   GET    /categories
//   GET    /products?category=&q=&sort=&page=&limit=
//   GET    /products/:id
//   GET    /cart
//   POST   /cart/items            { productId, quantity }
//   PATCH  /cart/items/:productId { quantity }
//   DELETE /cart/items/:productId
//   POST   /orders                { name, address, city, phone, items }
//   GET    /orders?page=&limit=
//   GET    /orders/:id
//   PATCH  /orders/:id/cancel
//   POST   /auth/login            { email, password }
//   POST   /auth/register         { name, email, password }
//   GET    /auth/me
//   POST   /auth/logout

import { categories, products } from './data.js';

const LATENCY = 220;
const CART_KEY = 'market.cart';
const ORDERS_KEY = 'market.orders';
const USER_KEY = 'market.user';

const wait = (ms = LATENCY) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode). The in-memory state still works
    // for the current page, so there is nothing else to do here.
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore unavailable storage.
  }
}

function findProduct(id) {
  return products.find((product) => product.id === Number(id));
}

/* ------------------------------------------------------------------ */
/* Products and categories                                             */
/* ------------------------------------------------------------------ */

export async function getCategories() {
  await wait(80);
  return categories.map((category) => ({ ...category }));
}

export async function getProducts({ category = 'All', q = '', sort = 'new', page = 1, limit = 6 } = {}) {
  await wait();

  const search = String(q).trim().toLowerCase();
  let list = products
    .filter((product) => category === 'All' || product.category === category)
    .filter(
      (product) =>
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search),
    )
    .map((product) => ({ ...product }));

  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);

  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, Number(page) || 1), pageCount);
  const start = (safePage - 1) * limit;

  return {
    items: list.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    pageCount,
  };
}

export async function getProduct(id) {
  await wait(120);
  const product = findProduct(id);
  if (!product) throw new Error('Product not found.');
  return { ...product };
}

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */

function readCartItems() {
  const stored = read(CART_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((item) => item && Number.isInteger(Number(item.id)) && Number(item.qty) > 0)
    .map((item) => ({ id: Number(item.id), qty: Math.floor(Number(item.qty)) }));
}

function buildCart() {
  const items = readCartItems()
    .map((item) => {
      const product = findProduct(item.id);
      if (!product) return null;
      const quantity = Math.min(item.qty, product.stock);
      if (quantity <= 0) return null;
      return {
        product: { ...product },
        quantity,
        lineTotal: product.price * quantity,
      };
    })
    .filter(Boolean);

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.lineTotal, 0);

  return { items, count, subtotal, total: subtotal };
}

export async function getCart() {
  await wait(100);
  return buildCart();
}

export async function addToCart(productId, quantity = 1) {
  await wait(120);
  const product = findProduct(productId);
  if (!product) throw new Error('Product not found.');
  if (product.stock <= 0) throw new Error('This product is out of stock.');

  const cart = readCartItems();
  const existing = cart.find((item) => item.id === product.id);
  const current = existing ? existing.qty : 0;
  if (current >= product.stock) throw new Error('No more stock available for this product.');

  const requested = Math.max(1, Math.floor(Number(quantity) || 1));
  const nextQuantity = Math.min(product.stock, current + requested);

  if (existing) existing.qty = nextQuantity;
  else cart.push({ id: product.id, qty: nextQuantity });

  write(CART_KEY, cart);
  return buildCart();
}

export async function setCartQuantity(productId, quantity) {
  await wait(80);
  const product = findProduct(productId);
  if (!product) throw new Error('Product not found.');

  const nextQuantity = Math.min(Math.max(1, Math.floor(Number(quantity) || 1)), product.stock);
  const cart = readCartItems();
  const item = cart.find((entry) => entry.id === product.id);
  if (!item) return buildCart();

  item.qty = nextQuantity;
  write(CART_KEY, cart);
  return buildCart();
}

export async function removeFromCart(productId) {
  await wait(80);
  const id = Number(productId);
  write(CART_KEY, readCartItems().filter((item) => item.id !== id));
  return buildCart();
}

export async function clearCart() {
  write(CART_KEY, []);
  return buildCart();
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

function seedOrders() {
  return [
    {
      id: 1044,
      createdAt: '2026-12-11',
      status: 'pending',
      paymentStatus: 'Unpaid',
      customerName: 'Market Customer',
      address: '12 El Gomhoria St, Mansoura',
      phone: '01012345678',
      items: [{ productId: 1, name: 'Wireless Mouse', price: 450, qty: 1 }],
    },
    {
      id: 1043,
      createdAt: '2026-12-08',
      status: 'processing',
      paymentStatus: 'Unpaid',
      customerName: 'Market Customer',
      address: '12 El Gomhoria St, Mansoura',
      phone: '01012345678',
      items: [
        { productId: 12, name: 'Yoga Mat', price: 380, qty: 1 },
        { productId: 6, name: 'Stoneware Mug Set', price: 420, qty: 2 },
      ],
    },
    {
      id: 1042,
      createdAt: '2026-12-02',
      status: 'shipped',
      paymentStatus: 'Unpaid',
      customerName: 'Market Customer',
      address: '12 El Gomhoria St, Mansoura',
      phone: '01012345678',
      items: [{ productId: 7, name: 'Mechanical Keyboard', price: 1650, qty: 1 }],
    },
    {
      id: 1041,
      createdAt: '2026-11-18',
      status: 'delivered',
      paymentStatus: 'Paid',
      customerName: 'Market Customer',
      address: '12 El Gomhoria St, Mansoura',
      phone: '01012345678',
      items: [
        { productId: 3, name: 'Cotton T-Shirt', price: 320, qty: 2 },
        { productId: 10, name: 'Paperback Novel', price: 180, qty: 1 },
      ],
    },
    {
      id: 1040,
      createdAt: '2026-11-02',
      status: 'cancelled',
      paymentStatus: 'Unpaid',
      customerName: 'Market Customer',
      address: '12 El Gomhoria St, Mansoura',
      phone: '01012345678',
      items: [{ productId: 8, name: 'Gaming Headset', price: 1200, qty: 1 }],
    },
  ];
}

function readOrders() {
  const stored = read(ORDERS_KEY, null);
  if (Array.isArray(stored)) return stored;
  const seeded = seedOrders();
  write(ORDERS_KEY, seeded);
  return seeded;
}

export function orderTotal(order) {
  return (order?.items || []).reduce(
    (total, item) => total + Number(item.price) * Number(item.qty),
    0,
  );
}

export async function getOrders({ page = 1, limit = 4 } = {}) {
  await wait();
  const orders = readOrders().slice().sort((a, b) => b.id - a.id);
  const total = orders.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, Number(page) || 1), pageCount);
  const start = (safePage - 1) * limit;

  return {
    items: orders.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    pageCount,
  };
}

export async function getOrder(id) {
  await wait(120);
  const order = readOrders().find((entry) => entry.id === Number(id));
  if (!order) throw new Error('Order not found.');
  return clone(order);
}

export async function createOrder({ name, address, city, phone, items }) {
  await wait(420);
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const orders = readOrders();
  const nextId = orders.reduce((highest, order) => Math.max(highest, order.id), 1044) + 1;

  const order = {
    id: nextId,
    createdAt: new Date().toISOString(),
    status: 'pending',
    paymentStatus: 'Unpaid',
    customerName: name,
    address: `${address}, ${city}`,
    phone,
    items: items.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      qty: item.quantity,
    })),
  };

  orders.unshift(order);
  write(ORDERS_KEY, orders);
  return clone(order);
}

export async function cancelOrder(id) {
  await wait(220);
  const orders = readOrders();
  const order = orders.find((entry) => entry.id === Number(id));
  if (!order) throw new Error('Order not found.');
  if (order.status !== 'pending') throw new Error('This order can no longer be cancelled.');

  order.status = 'cancelled';
  write(ORDERS_KEY, orders);
  return clone(order);
}

/* ------------------------------------------------------------------ */
/* Authentication (demo only: passwords are validated but never stored) */
/* ------------------------------------------------------------------ */

function readUser() {
  const user = read(USER_KEY, null);
  return user && user.email ? user : null;
}

export function getUser() {
  return readUser();
}

export async function login(email, password) {
  await wait(350);
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail) || String(password).length < 6) {
    throw new Error('Incorrect email or password.');
  }

  const namePart = normalizedEmail.split('@')[0];
  const name = namePart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');

  const user = {
    name: name || 'Market Customer',
    email: normalizedEmail,
    joined: new Date().toISOString(),
  };
  write(USER_KEY, user);
  return user;
}

export async function register({ name, email, password }) {
  await wait(400);
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!String(name).trim()) throw new Error('Enter your full name.');
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new Error('Enter a valid email address.');
  }
  if (String(password).length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }

  const user = {
    name: String(name).trim(),
    email: normalizedEmail,
    joined: new Date().toISOString(),
  };
  write(USER_KEY, user);
  return user;
}

export function logout() {
  remove(USER_KEY);
}
