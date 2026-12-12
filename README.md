# Market

A customer-facing online store built with plain HTML5, Bootstrap 5.3 and vanilla JavaScript (ES modules). No frontend framework and no build step. Bootstrap is vendored in `vendor/`, so the storefront works without a CDN connection.

## Run it

ES modules need to be served over HTTP, so use any simple static server from the project root:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

You can also use `npx serve .` or the Live Server extension in VS Code.

## Pages

| Page           | File                       |
| -------------- | -------------------------- |
| Home           | `index.html`               |
| Shop / catalog | `pages/catalog.html`       |
| Product detail | `pages/product.html?id=1`  |
| Cart           | `pages/cart.html`          |
| Checkout       | `pages/checkout.html`      |
| My orders      | `pages/orders.html`        |
| Order detail   | `pages/order-details.html?id=1044` |
| Log in         | `pages/login.html`         |
| Create account | `pages/register.html`      |
| Profile        | `pages/profile.html`       |
| 404            | `pages/404.html`           |

## Project structure

```text
market/
├── index.html
├── favicon.ico
├── favicon.svg
├── css/
│   └── market.css
├── js/
│   ├── api.js          # data layer + demo adapter
│   ├── data.js         # demo categories and products
│   ├── utils.js        # money, dates, escaping helpers
│   ├── components.js   # header, footer, product card, pagination, toast
│   ├── products.js     # home, catalog, product detail
│   ├── cart.js         # cart page
│   ├── orders.js       # checkout, orders, order detail
│   ├── auth.js         # login, register, profile
│   └── main.js         # page bootstrap
├── pages/
├── images/           # category and product photos (referenced from js/data.js)
├── vendor/
│   └── bootstrap.min.css
└── handoff/            # original design reference
```

## Data and authentication

`js/api.js` is the only place that reads/writes data. It currently runs a local demo adapter:

- Products and categories come from `js/data.js`.
- Cart items, orders and the signed-in user are stored in `localStorage`.
- Passwords are validated but never stored.
- Every function is async and mirrors a REST call, so the demo adapter can be replaced with `fetch()` calls to a real backend without changing the page modules. The expected endpoints are listed at the top of `js/api.js`.

Sample orders are seeded on first load so the orders and checkout screens can be tried immediately. To reset the demo, clear the site's `localStorage`.

## Design

The visual system comes from `handoff/`:

- Manrope (Google Fonts), weights 400–700.
- Green primary `#1E7A4C`, header `#0F4F3A`, sub-navigation `#176349`.
- 10px control radius, 14px card radius, no shadows at rest.
- Bootstrap grid, cards, forms, badges, pagination, alerts and placeholders.
