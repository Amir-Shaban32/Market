const products = [
  {
    id: 1,
    name: 'Wireless Mouse',
    price: 450,
    stock: 18,
    category: 'PC & Accessories',
    description: 'A quiet wireless mouse with a comfortable shape for everyday work.',
    image: 'images/Mouse_Razer.webp',
  },
  {
    id: 2,
    name: 'Wireless Controller',
    price: 1900,
    stock: 7,
    category: 'Gaming',
    description: 'A responsive wireless controller for console and PC gaming.',
    image: 'images/PS_Controller.jpg',
  },
  {
    id: 3,
    name: 'Cotton T-Shirt',
    price: 320,
    stock: 30,
    category: "Men's Clothing",
    description: 'A soft cotton t-shirt that holds its shape wash after wash.',
    image: 'images/T-shirts.jpg',
  },
  {
    id: 4,
    name: 'Linen Dress',
    price: 890,
    stock: 3,
    category: "Women's Clothing",
    description: 'A light linen dress with a relaxed cut for warm days.',
    image: 'images/women_dress.png',
  },
  {
    id: 5,
    name: 'Adjustable Dumbbell',
    price: 1450,
    stock: 5,
    category: 'Gym & Fitness',
    description: 'One dumbbell, several weights. A compact pick for home workouts.',
    image: 'images/Dumbbell.jpg',
  },
  {
    id: 6,
    name: 'Stoneware Mug Set',
    price: 420,
    stock: 24,
    category: 'Home & Kitchen',
    description: 'A set of four stoneware mugs with a simple matte finish.',
    image: 'images/Mugs.jpeg',
  },
  {
    id: 7,
    name: 'Mechanical Keyboard',
    price: 1650,
    stock: 9,
    category: 'PC & Accessories',
    description: 'A compact mechanical keyboard with tactile switches and a solid frame.',
    image: 'images/mechanical_keyboard.webp',
  },
  {
    id: 8,
    name: 'Gaming Headset',
    price: 1200,
    stock: 0,
    category: 'Gaming',
    description: 'Over-ear headset with a clear microphone for chats and online matches.',
    image: 'images/Headset_Razer.avif',
  },
  {
    id: 9,
    name: 'Face Care Set',
    price: 540,
    stock: 12,
    category: 'Beauty',
    description: 'A simple daily face care set with cleanser, toner and moisturiser.',
    image: 'images/face_care.avif',
  },
  {
    id: 10,
    name: 'Paperback Novel',
    price: 180,
    stock: 40,
    category: 'Books',
    description: 'A page-turning paperback for quiet evenings and long trips.',
    image: 'images/novel.webp',
  },
  {
    id: 11,
    name: 'Denim Jacket',
    price: 980,
    stock: 6,
    category: "Men's Clothing",
    description: 'A classic denim jacket that works over a t-shirt or a hoodie.',
    image: 'images/denim_jacket.avif',
  },
  {
    id: 12,
    name: 'Yoga Mat',
    price: 380,
    stock: 2,
    category: 'Gym & Fitness',
    description: 'A non-slip yoga mat with just enough cushioning for daily practice.',
    image: 'images/yoga_mat.avif',
  },
];

let cart = [];

function renderProducts() {
  const productsList = document.querySelector('#products-list');

  productsList.innerHTML = products.map((product) => `
    <div class="col-sm-6 col-lg-4">
      <article class="card product-card">
        <img class="card-img-top product-image" src="${product.image}" alt="${product.name}">
        <div class="card-body d-flex flex-column">
          <p class="text-secondary small mb-1">${product.category}</p>
          <h2 class="h5">${product.name}</h2>
          <p class="text-secondary">${product.description}</p>
          <p class="fw-bold mt-auto">EGP ${product.price.toLocaleString('en')}</p>
          <button class="btn btn-success add-to-cart" type="button" data-product-id="${product.id}">
            Add to Cart
          </button>
        </div>
      </article>
    </div>
  `).join('');

  document.querySelectorAll('.add-to-cart').forEach((button) => {
    button.addEventListener('click', () => addToCart(button.dataset.productId));
  });
}

function renderCart() {
  const cartItems = document.querySelector('#cart-items');
  const cartMessage = document.querySelector('#cart-message');
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => {
    const product = products.find((product) => product.id === item.productId);
    return total + product.price * item.quantity;
  }, 0);

  document.querySelector('#cart-count').textContent = totalItems;
  document.querySelector('#cart-total-items').textContent = totalItems;
  document.querySelector('#cart-total-price').textContent = `EGP ${totalPrice.toLocaleString('en')}`;
  cartMessage.textContent = '';
  cartMessage.className = 'alert d-none';

  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="alert alert-info mb-0">Your cart is empty.</div>';
    return;
  }

  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((product) => product.id === item.productId);
    const lineTotal = product.price * item.quantity;

    return `
      <article class="card">
        <div class="card-body">
          <div class="row align-items-center g-3">
            <div class="col-4 col-md-3">
              <img class="cart-image rounded" src="${product.image}" alt="${product.name}">
            </div>
            <div class="col">
              <h2 class="h5">${product.name}</h2>
              <p class="mb-1">EGP ${product.price.toLocaleString('en')} each</p>
              <p class="mb-1">Quantity: ${item.quantity}</p>
              <p class="fw-bold mb-2">Line total: EGP ${lineTotal.toLocaleString('en')}</p>
              <button class="btn btn-outline-danger btn-sm remove-from-cart" type="button" data-product-id="${product.id}">
                Remove
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  document.querySelectorAll('.remove-from-cart').forEach((button) => {
    button.addEventListener('click', () => removeFromCart(button.dataset.productId));
  });
}

function addToCart(productId) {
  const product = products.find((item) => item.id === Number(productId));
  const cartItem = cart.find((item) => item.productId === Number(productId));

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ productId: product.id, quantity: 1 });
  }

  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.productId !== Number(productId));
  renderCart();
}

function showView(viewName) {
  const productsView = document.querySelector('#products-view');
  const cartView = document.querySelector('#cart-view');

  if (viewName === 'cart') {
    productsView.classList.add('d-none');
    cartView.classList.remove('d-none');
  } else {
    cartView.classList.add('d-none');
    productsView.classList.remove('d-none');
  }
}

function checkout() {
  const message = document.querySelector('#cart-message');

  if (cart.length === 0) {
    message.textContent = 'Your cart is empty. Add a product before checking out.';
    message.className = 'alert alert-warning';
    return;
  }

  cart = [];
  renderCart();
  message.textContent = 'Thank you! Your checkout is complete.';
  message.className = 'alert alert-success';
}

document.querySelector('#brand-home').addEventListener('click', () => showView('products'));
document.querySelector('#products-nav').addEventListener('click', () => showView('products'));
document.querySelector('#cart-nav').addEventListener('click', () => showView('cart'));
document.querySelector('#checkout-button').addEventListener('click', checkout);

renderProducts();
renderCart();
