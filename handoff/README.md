# Market Storefront: Handoff for the Implementing AI

Build the customer-facing storefront of **Market**, a general online store (college web-development project).

## Hard Rules

- Use **HTML5, CSS3, and Vanilla JavaScript**.
- Use Bootstrap 5.3 from npm or CDN.
- No Vue, React, Angular, or other frontend frameworks.
- No Tailwind CSS.
- Use standard Bootstrap grid, utilities, and components.
- The only custom stylesheet is `market.css` (import it after Bootstrap).
- Light theme only, English, left-to-right.
- Accessible: labels on fields, visible focus, semantic HTML.
- Keep it simple. The team is new to frontend development and has about a week.
- Organize JavaScript into small reusable files/modules. Avoid unnecessary complexity and dependencies.
- No admin UI. Product images are placeholders until the API provides them.

## Design Status

All three stages are designed: design system, header and category bar, Home, Catalog, Product detail, Cart, Checkout (with success), My orders, Order detail, Login, Register, Profile, and 404.

## Files

- `market.css`: theme variables and the few custom rules. Copy as is.
- `design-reference/market-design.html`: the design source. It is NOT a normal web page (it uses a design-canvas template format and needs a preview runtime). Read it for markup, classes, layout, and behavior.

Translate the design template into standard HTML and Vanilla JavaScript:

- `<sc-if value="{{ x }}">` → conditional rendering using JavaScript.
- `<sc-for list="{{ xs }}" as="x">` → JavaScript loops (`forEach`, `map`, etc.).
- `{{ x }}` → update the relevant element using JavaScript.
- `onClick="{{ fn }}"` → `addEventListener("click", fn)`.
- `value="{{ q }}" onChange` → read and update the input using JavaScript event listeners.
- Use `innerHTML` or DOM methods to render dynamic content where appropriate. Avoid unsafe HTML insertion with API-provided data; prefer `textContent` when displaying user or API content.
- Ignore the top "preview" bar and the "Demo state" buttons; they exist only for previewing.

## Navigation

All navigation and interactions should work:

- Logo and Home.
- Header search (button or Enter, with category select).
- Category bar.
- Cart.
- My orders.
- Account (Login when signed out, Profile when signed in).
- Footer links.
- Hero Shop now.
- Category tiles.
- Product View details / Add to cart.
- Order list is paginated (4 per page).

Use simple JavaScript navigation. Prefer separate HTML pages with shared JavaScript modules, or a simple History API-based approach if implementing a single-page storefront. Do not introduce a routing library.

## Visual System

- Palette:
  - White page: `#FFFFFF`
  - Text: `#1A1F1C`
  - Muted: `#5C6660`
  - Border: `#E3E8E5`
  - Primary green: `#1E7A4C` (hover `#17613C`)
  - Soft tint: `#F1F8F4`
  - Header: `#0F4F3A`
  - Sub-nav: `#176349`
  - Search button: `#8FE0B5`
  - Danger: `#B3362B`

- Font: Manrope (Google Fonts), weights 400 to 700.
- Headings are bold with slightly tight letter spacing.
- Radius: 10px controls, 14px cards.
- Shadows: none at rest, one soft shadow on card hover.
- No gradients.
- Order status badges (pill, class on `.badge`):
  - `mk-pending`: grey
  - `mk-processing`: blue
  - `mk-shipped`: purple
  - `mk-delivered`: green
  - `mk-cancelled`: red
- Payment status uses the same badge style.
- Product image: Bootstrap `.ratio` with the `.mk-img` placeholder block.
- Header: `.mk-header` (logo, Deliver to Egypt, search with category select, Account, Orders, Cart with count).
- Sub-navigation: `.mk-subnav` (All plus category links).
- Collapses by wrapping on small screens; the search moves to its own row.

## Reusable Components

Implement these as reusable HTML structures and JavaScript functions/modules. These are conceptual components, not framework components.

| Component        | Responsibility                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| AppNavbar        | Header + category bar; handles search and displays cart count                                           |
| AppFooter        | Brand and one line of text                                                                              |
| ProductCard      | Receives a product; handles add and view actions; disables Add when stock is 0; shows low stock under 5 |
| PaginationBar    | Receives page, limit, and total; handles page changes                                                   |
| QuantityStepper  | Receives current quantity and maximum; minimum is 1                                                     |
| CartItemRow      | Image, name, unit price, quantity stepper, line total, remove                                           |
| OrderStatusBadge | Receives status and applies the corresponding CSS class                                                 |
| ErrorAlert       | `.alert.alert-danger` with Try again                                                                    |
| LoadingSpinner   | `.spinner-border` (skeleton uses `.placeholder-glow`)                                                   |
| EmptyState       | Title, text, and one button                                                                             |

## Screens

All screens are designed in the reference.

### Home

- Compact hero section.
- Shop by category tiles.
- New this week product grid.
- Three value propositions.

### Catalog

- Category select.
- Sort select.
- Result count.
- Product grid.
- Pagination.
- Loading, empty, and error states.

### Product Detail

- Product image.
- Category badge.
- Name and price.
- Stock text.
- Description.
- Quantity stepper.
- Add to cart button.
- Success toast.

### Cart

- CartItemRow list.
- Summary card (subtotal, total, Checkout button).
- Empty state when the cart has no items.

### Checkout

- Form fields:
  - Full name.
  - Address.
  - City.
  - Phone.
- Form validation.
- Summary card.
- Place order button.
- Success confirmation showing the order ID after successful submission.

### My Orders

- Order list showing:
  - Order ID.
  - Date.
  - Total.
  - OrderStatusBadge.
- Pagination.

### Order Detail

- Order items with prices at purchase.
- Order totals.
- Shipping address.
- Phone number.
- Cancel button only while the order is pending.
- Inline confirmation before cancellation.
- Processing and shipped orders show a note that they can no longer be cancelled.
- Payment status is Paid or Unpaid (pay on delivery).

### Login / Register

- Centered card.
- Input labels.
- `.is-invalid` with `.invalid-feedback`.
- Basic client-side validation.
- Connect forms to the API for actual authentication.

### Profile

- Card with basic account information.

### 404

- Centered message.
- Button to return home.

## Data from the REST API

**Product**

- id
- name
- price
- description
- stock
- category
- image (placeholder)

**Category**

- id
- name

The category bar, header select, and home tiles all come from this list.

**Cart**

- items (product, quantity, line total)
- cart total

**Order**

- id
- created date
- total
- payment status
- delivery status
- items with price at purchase
- shipping address
- phone

**Pagination**

- page
- limit
- total

Page size in the design is 6.

**Currency:** Display as `EGP 1,450`.

Sample categories:

- PC & Accessories
- Gaming
- Men's Clothing
- Women's Clothing
- Gym & Fitness
- Home & Kitchen
- Beauty
- Books

## JavaScript Organization

Keep the project structure simple and understandable.

Suggested structure:

```text
market/
├── index.html
├── pages/
│   ├── catalog.html
│   ├── product.html
│   ├── cart.html
│   ├── checkout.html
│   ├── orders.html
│   ├── order-details.html
│   ├── login.html
│   ├── register.html
│   ├── profile.html
│   └── 404.html
├── css/
│   └── market.css
├── js/
│   ├── api.js
│   ├── auth.js
│   ├── cart.js
│   ├── products.js
│   ├── orders.js
│   ├── components.js
│   └── main.js
└── design-reference/
    └── market-design.html
```

Use ES modules (`import` / `export`) to organize JavaScript.

Responsibilities:

- `api.js`: Centralized API requests using `fetch`.
- `auth.js`: Login, registration, logout, and authentication state.
- `cart.js`: Cart operations and cart count.
- `products.js`: Product and category fetching and rendering.
- `orders.js`: Order creation, listing, cancellation, and details.
- `components.js`: Shared rendering functions such as navbar, footer, product cards, and alerts.
- `main.js`: Page initialization and event handling.

Use `localStorage` only where appropriate, such as maintaining a temporary cart or authentication-related data. Never store passwords or sensitive authentication credentials in localStorage.

Keep functions small and avoid unnecessary abstractions.

## Placeholders to Replace

- "Deliver to Egypt".
- Value-proposition text (free delivery, returns, cash on delivery).
- Sample products.

These are demo content and should eventually be replaced with real API data.

Login and Register accept any valid input in the design (no real authentication); implement actual API integration for both.

## Final Implementation Guidelines

1. Follow the supplied design reference as closely as possible.
2. Prioritize working functionality
