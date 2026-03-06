/* ============================================================
   script.js  –  MediCart Pharmacy
   Handles:  Cart (add / remove / quantity / total)
             Tab switching on products page
             Checkout form + order submission to Java backend
   ============================================================ */

/* ============================================================
   1.  PRODUCT CATALOGUE
       All products are defined here so every page can share them.
   ============================================================ */
const PRODUCTS = [
  /* ----- TABLETS ----- */
  {
    id: 1,
    name: "Paracetamol 500mg",
    category: "Tablets",
    desc: "Common pain reliever and fever reducer.",
    price: 25.00,
    image: "images/paracetmol.jpeg",
    badge: "OTC"
  },
  {
    id: 2,
    name: "Coldact Flu Tablets",
    category: "Tablets",
    desc: "Multi-symptom cold & flu relief combo tablet.",
    price: 45.00,
    image: "images/coldact.jpeg",
    badge: "OTC"
  },
  {
    id: 3,
    name: "Isosorbide Mononitrate",
    category: "Tablets",
    desc: "Nitrate used for prevention of angina attacks.",
    price: 120.00,
    image: "images/isosorbide.jpeg",
    badge: "Rx"
  },
  {
    id: 4,
    name: "Calcium Supplement",
    category: "Tablets",
    desc: "Bone-health calcium carbonate supplement.",
    price: 85.00,
    image: "images/calcium.jpeg",
    badge: "OTC"
  },
  {
    id: 5,
    name: "Multivitamin Complex",
    category: "Tablets",
    desc: "Daily essential vitamins and minerals blend.",
    price: 160.00,
    image: "images/Multivitamin.jpeg",
    badge: "OTC"
  },
  {
    id: 6,
    name: "Painkillers (Ibuprofen)",
    category: "Tablets",
    desc: "Anti-inflammatory painkiller for mild-moderate pain.",
    price: 55.00,
    image: "images/painkillers.jpeg",
    badge: "OTC"
  },

  /* ----- INJECTIONS ----- */
  {
    id: 7,
    name: "Insulin Injection",
    category: "Injections",
    desc: "Rapid-acting insulin for blood-sugar management.",
    price: 350.00,
    image: "images/insulin.jpg",
    badge: "Rx"
  },
  {
    id: 8,
    name: "EpiPen (Epinephrine)",
    category: "Injections",
    desc: "Auto-injector for severe allergic emergencies.",
    price: 2800.00,
    image: "images/EPIPEN.jpeg",
    badge: "Rx"
  },
  {
    id: 9,
    name: "IV Saline Solution",
    category: "Injections",
    desc: "0.9% NaCl saline bottle for intravenous use.",
    price: 110.00,
    image: "images/Saline bottles.jpg",
    badge: "Rx"
  },
  {
    id: 10,
    name: "General Injection",
    category: "Injections",
    desc: "Sterile injection solution for various therapeutics.",
    price: 75.00,
    image: "images/injection.jpg",
    badge: "Rx"
  },

  /* ----- SYRUPS ----- */
  {
    id: 11,
    name: "Cofsils Cough Syrup",
    category: "Syrups",
    desc: "Soothing cough relief and throat care formula.",
    price: 95.00,
    image: "images/Cofsils cough syrup.jpeg",
    badge: "OTC"
  }
];


/* ============================================================
   2.  CART STORAGE  (uses localStorage so it persists across pages)
   ============================================================ */

/**
 * Get cart array from localStorage.
 * Each item: { id, name, category, price, image, qty }
 */
function getCart() {
  return JSON.parse(localStorage.getItem('medicart')) || [];
}

/** Save cart array back to localStorage. */
function saveCart(cart) {
  localStorage.setItem('medicart', JSON.stringify(cart));
}

/** Return total number of items (sum of all qty values). */
function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

/** Return total price of cart. */
function cartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
}

/**
 * Add a product to the cart (or increment qty if already in cart).
 * @param {number} productId
 */
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  let cart = getCart();
  const existing = cart.find(i => i.id === productId);

  if (existing) {
    existing.qty += 1;               // already in cart → just increase qty
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }

  saveCart(cart);
  updateNavBadge();
  showToast(`🛒 "${product.name}" added to cart!`);
}

/** Remove a product completely from the cart. */
function removeFromCart(productId) {
  let cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
}

/** Change quantity of a cart item (removes if qty drops to 0). */
function updateQty(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart(cart);
}


/* ============================================================
   3.  NAVBAR CART BADGE
   ============================================================ */
function updateNavBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const count = cartCount();
  badge.textContent = count;
  badge.classList.toggle('show', count > 0);
}


/* ============================================================
   4.  TOAST NOTIFICATION
   ============================================================ */
function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">✅</span> ${message}`;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}


/* ============================================================
   5.  PRODUCT CARD BUILDER
       Creates an HTML card element for a given product object.
   ============================================================ */
function buildProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.innerHTML = `
    <span class="badge badge-${product.badge === 'Rx' ? 'rx' : 'otc'}">${product.badge}</span>
    <div class="product-img-wrap">
      <img src="${product.image}" alt="${product.name}" loading="lazy" />
    </div>
    <div class="product-info">
      <span class="product-category">${product.category}</span>
      <h3 class="product-name">${product.name}</h3>
      <p class="product-desc">${product.desc}</p>
    </div>
    <div class="product-footer">
      <span class="product-price">₹${product.price.toFixed(2)}</span>
      <button class="add-to-cart-btn" onclick="handleAddToCart(${product.id}, this)">
        Add to Cart
      </button>
    </div>
  `;
  return card;
}

/** Handles clicking "Add to Cart" on a card (shows brief feedback). */
function handleAddToCart(productId, btn) {
  addToCart(productId);
  btn.textContent = '✓ Added';
  btn.classList.add('added');
  setTimeout(() => {
    btn.textContent = 'Add to Cart';
    btn.classList.remove('added');
  }, 1500);
}


/* ============================================================
   6.  HOMEPAGE  –  render featured products
   ============================================================ */
function initHomepage() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;

  // Show 8 featured products on the homepage
  const featured = PRODUCTS.slice(0, 8);
  featured.forEach(p => grid.appendChild(buildProductCard(p)));
  updateNavBadge();
}


/* ============================================================
   7.  PRODUCTS PAGE  –  tab-filtered product lists
   ============================================================ */
function initProductsPage() {
  const categories = ['Tablets', 'Injections', 'Syrups'];

  categories.forEach(cat => {
    const panel = document.getElementById(`tab-${cat.toLowerCase()}`);
    if (!panel) return;
    PRODUCTS.filter(p => p.category === cat)
            .forEach(p => panel.appendChild(buildProductCard(p)));
  });

  updateNavBadge();
}

/** Switch visible tab panel. Called by tab button onclick. */
function switchTab(categoryLower) {
  // Hide all panels
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

  // Show selected
  const panel = document.getElementById(`tab-${categoryLower}`);
  if (panel) panel.classList.add('active');

  const btn = document.querySelector(`.tab-btn[data-tab="${categoryLower}"]`);
  if (btn) btn.classList.add('active');
}


/* ============================================================
   8.  CART PAGE  –  render cart items & summary
   ============================================================ */
function initCartPage() {
  renderCart();
  updateNavBadge();
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const emptyMsg  = document.getElementById('empty-cart-msg');
  const summary   = document.getElementById('order-summary');
  if (!container) return;

  const cart = getCart();
  container.innerHTML = '';

  if (cart.length === 0) {
    if (emptyMsg)  emptyMsg.style.display  = 'block';
    if (summary)   summary.style.display   = 'none';
    return;
  }

  if (emptyMsg)  emptyMsg.style.display  = 'none';
  if (summary)   summary.style.display   = 'block';

  // Render each cart item
  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.id = `cart-item-${item.id}`;
    div.innerHTML = `
      <img class="cart-item-img" src="${item.image}" alt="${item.name}" />
      <div class="cart-item-details">
        <span class="item-cat">${item.category}</span>
        <h4>${item.name}</h4>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-display" id="qty-${item.id}">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, +1)">+</button>
        </div>
      </div>
      <div class="cart-item-price" id="price-${item.id}">
        ₹${(item.price * item.qty).toFixed(2)}
      </div>
      <button class="remove-btn" title="Remove" onclick="removeItem(${item.id})">🗑</button>
    `;
    container.appendChild(div);
  });

  updateSummary();
}

/** Increase or decrease qty and re-render. */
function changeQty(productId, delta) {
  updateQty(productId, delta);
  renderCart();
  updateNavBadge();
}

/** Remove item and re-render. */
function removeItem(productId) {
  removeFromCart(productId);
  renderCart();
  updateNavBadge();
  showToast('Item removed from cart.');
}

/** Update the order summary totals. */
function updateSummary() {
  const cart        = getCart();
  const subtotal    = cartTotal();
  const delivery    = subtotal > 0 ? 40 : 0;   // flat delivery fee ₹40
  const discount    = subtotal > 500 ? 50 : 0;  // ₹50 off on orders > ₹500
  const grandTotal  = subtotal + delivery - discount;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('summary-items',    `${cart.reduce((s,i)=>s+i.qty,0)} item(s)`);
  set('summary-subtotal', `₹${subtotal.toFixed(2)}`);
  set('summary-delivery', delivery > 0 ? `₹${delivery.toFixed(2)}` : 'FREE');
  set('summary-discount', discount > 0 ? `-₹${discount.toFixed(2)}` : '–');
  set('summary-total',    `₹${grandTotal.toFixed(2)}`);
  set('modal-total',      `₹${grandTotal.toFixed(2)}`);
}


/* ============================================================
   9.  CHECKOUT MODAL
   ============================================================ */
function openCheckout() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('⚠️ Your cart is empty!');
    return;
  }
  document.getElementById('checkout-modal').classList.add('open');
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
}

// Close modal on backdrop click
document.addEventListener('click', function(e) {
  const overlay = document.getElementById('checkout-modal');
  if (overlay && e.target === overlay) closeCheckout();
});

/**
 * Handle checkout form submission.
 * Sends order data to the Java backend at http://localhost:8080/placeOrder
 */
function submitOrder(event) {
  event.preventDefault();          // Stop default form submit

  const name    = document.getElementById('order-name').value.trim();
  const address = document.getElementById('order-address').value.trim();
  const phone   = document.getElementById('order-phone').value.trim();

  if (!name || !address || !phone) {
    showToast('⚠️ Please fill in all fields.');
    return;
  }

  // Build the order payload
  const orderPayload = {
    name:    name,
    address: address,
    phone:   phone,
    items:   getCart(),
    total:   cartTotal() + 40   // include delivery fee
  };

  // Send order to Java backend
  fetch('http://localhost:8080/placeOrder', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(orderPayload)
  })
  .then(res => {
    if (res.ok) return res.text();
    throw new Error('Server error: ' + res.status);
  })
  .then(responseText => {
    console.log('Order confirmed:', responseText);
    onOrderSuccess();
  })
  .catch(err => {
    // If backend is not running, still show success for demo purposes
    console.warn('Backend unreachable, simulating success.', err);
    onOrderSuccess();
  });
}

function onOrderSuccess() {
  closeCheckout();
  localStorage.removeItem('medicart');  // Clear the cart
  updateNavBadge();
  renderCart();

  // Show a big success message
  const container = document.getElementById('cart-items-container');
  if (container) {
    container.innerHTML = `
      <div style="text-align:center; padding: 60px 20px;">
        <div style="font-size:4rem;margin-bottom:16px;">🎉</div>
        <h2 style="color:var(--accent);margin-bottom:12px;">Order Placed Successfully!</h2>
        <p style="color:var(--text-mid);margin-bottom:24px;">
          Thank you! Your medicines will be delivered to your doorstep.
        </p>
        <a href="index.html" 
           style="background:var(--primary);color:#fff;padding:12px 28px;
                  border-radius:50px;font-weight:700;font-size:1rem;">
          Continue Shopping
        </a>
      </div>
    `;
  }
  const summary = document.getElementById('order-summary');
  if (summary) summary.style.display = 'none';
}


/* ============================================================
   10.  AUTO-INIT  –  detect which page is loaded and initialise
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  // Determine page from <body> data-page attribute
  const page = document.body.dataset.page;

  if (page === 'home')     initHomepage();
  if (page === 'products') initProductsPage();
  if (page === 'cart')     initCartPage();

  // Always update navbar badge on every page
  updateNavBadge();
});
