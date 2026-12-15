# Market

Market is a small, beginner-friendly shopping SPA built with HTML, CSS, vanilla JavaScript, and Bootstrap 5. The product catalog is part of `js/app.js`, and the cart stays in memory until the page is refreshed.

## Run the application

From the project directory, start a static HTTP server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000> in a browser.

## Project structure

```text
market/
├── index.html          # Products and cart views
├── css/
│   └── market.css      # Small set of Market styles
├── js/
│   └── app.js          # Product data and app behavior
├── images/             # Original product images used by the catalog
├── vendor/
│   └── bootstrap.min.css # Bootstrap 5 stylesheet
├── favicon.ico
└── favicon.svg
```

## Try it

1. Select **Add to Cart** on one or more products. Adding the same product again increases its quantity.
2. Select **Cart** to see quantities, item count, and total price.
3. Use **Remove** to remove a product, or select **Checkout** to see the confirmation and clear the cart.

The cart is reset when the page is refreshed. The app does not use a backend, network API, npm packages, or a build step.
