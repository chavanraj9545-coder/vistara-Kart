/* ===== MAIN.JS — VistaraKart ===== */

// ---- AOS-like scroll animation ----
function initScrollAnimations() {
  const elements = document.querySelectorAll('[data-aos]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.getAttribute('data-aos-delay') || 0;
        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, parseInt(delay));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
  });
}

// ==== CART SYSTEM ====
let cart = JSON.parse(localStorage.getItem('vk_cart')) || [];

function saveCart() {
  localStorage.setItem('vk_cart', JSON.stringify(cart));
  updateHeaderCartCount();
}

function updateHeaderCartCount() {
  const countEls = document.querySelectorAll('.cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  countEls.forEach(el => { el.textContent = totalItems; });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'toast show';
  setTimeout(() => { toast.className = toast.className.replace('show', ''); }, 3000);
}

function addToCart(name, price, img = 'product-hero.png') {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1, img });
  }
  saveCart();
  showToast('Added to cart!');
}

function buyNow(name, price, img = 'product-hero.png') {
  addToCart(name, price, img);
  window.location.href = 'checkout.html';
}

function updateQuantity(index, delta) {
  if (cart[index]) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    renderCartPage();
  }
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCartPage();
}

// Render Cart Page (only runs if on cart.html)
function renderCartPage() {
  const container = document.getElementById('cart-items-container');
  if (!container) return; // Not on cart page

  const countEl = document.getElementById('summary-count');
  const totalEl = document.getElementById('summary-total-price');
  const finalEl = document.getElementById('summary-final-price');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart-msg">
        <p style="margin-bottom:20px;">Your VistaraKart Cart is empty.</p>
        <a href="product.html" class="btn-primary" style="padding: 10px 20px; border-radius: 99px;">Shop Now</a>
      </div>`;
    countEl.textContent = '0';
    totalEl.textContent = '₹0';
    finalEl.textContent = '₹0';
    return;
  }

  let html = '';
  let totalCost = 0;
  let totalItems = 0;

  cart.forEach((item, index) => {
    totalCost += item.price * item.quantity;
    totalItems += item.quantity;
    html += `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-details">
          <div style="display:flex; justify-content:space-between;">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">₹${item.price}</div>
          </div>
          <p style="color: #007600; font-size:0.85rem; margin-top:5px;">In stock</p>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQuantity(${index}, -1)">-</button>
            <div class="qty-display">${item.quantity}</div>
            <button class="qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
          </div>
          <button class="btn-remove" onclick="removeItem(${index})">Delete</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  countEl.textContent = totalItems;
  totalEl.textContent = `₹${totalCost}`;
  finalEl.textContent = `₹${totalCost}`;
}

function proceedToCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return window.location.href = 'product.html';
  }
  window.location.href = 'checkout.html';
}

// ==== CHECKOUT LOGIC ====
function renderCheckoutPage() {
  const countEl = document.getElementById('chk-count');
  const itemsTotalEl = document.getElementById('chk-items-total');
  const finalEl = document.getElementById('chk-final-price');
  
  if (!countEl) return; // Not on checkout page

  if (cart.length === 0) {
    alert("Your cart is empty! Redirecting to shop...");
    window.location.href = 'product.html';
    return;
  }

  let totalCost = 0;
  let totalItems = 0;
  cart.forEach(item => {
    totalCost += item.price * item.quantity;
    totalItems += item.quantity;
  });

  countEl.textContent = totalItems;
  itemsTotalEl.textContent = `₹${totalCost}`;
  finalEl.textContent = `₹${totalCost}`;
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  
  if (cart.length === 0) {
    alert("Cart is empty.");
    return;
  }

  const name = document.getElementById('fullName').value;
  const phone = document.getElementById('mobileNumber').value;
  const pincode = document.getElementById('pincode').value;
  const addressLine1 = document.getElementById('address').value;
  const area = document.getElementById('area').value;
  const landmark = document.getElementById('landmark').value;
  
  const fullAddress = `${addressLine1}, ${area} ${landmark ? '(Near ' + landmark + ')' : ''}`;

  let totalQty = 0;
  let productsStr = '';
  cart.forEach(item => {
    totalQty += item.quantity;
    productsStr += `${item.quantity}x ${item.name} `;
  });

  // Construct dynamic WhatsApp Message
  const baseUrl = "https://wa.me/919145106028?text=";
  const message = `Hi, I want to order new products from VistaraKart.

*Order Details:*
Products: ${productsStr}
Quantity: ${totalQty}
Payment: Cash on Delivery

*Customer Details:*
Name: ${name}
Phone: ${phone}
Address: ${fullAddress}
Pincode: ${pincode}`;

  // Clear cart because order is placed (sent to WA)
  cart = [];
  saveCart();

  // Redirect
  window.open(baseUrl + encodeURIComponent(message), '_blank');
  window.location.href = 'index.html'; // Send them home after order attempt
}

// ---- Product Gallery Image Swapper ----
function changeImage(src) {
  const mainImg = document.getElementById('main-product-img');
  if (mainImg) { mainImg.src = src; }
  const thumbs = document.querySelectorAll('.thumb-item');
  thumbs.forEach(t => t.classList.remove('active'));
  const event = window.event;
  if (event && event.currentTarget) {
    event.currentTarget.classList.add('active');
  }
}

// ---- Video Modal ----
function playMockVideo() {
  const modal = document.getElementById('videoModal');
  if (modal) { modal.style.display = 'flex'; }
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  if (modal) { modal.style.display = 'none'; }
}

// Close modal on click outside
window.addEventListener('click', function(event) {
  const modal = document.getElementById('videoModal');
  if (event.target === modal) {
    closeVideoModal();
  }
});
// Close modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeVideoModal();
});


// ---- FAQ Accordion ----
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if(question) {
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        // Close all
        faqItems.forEach(fi => fi.classList.remove('active'));
        // Open clicked if it wasn't already active
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  initFAQ();
  initScrollAnimations();
  updateHeaderCartCount();
  renderCartPage();
  renderCheckoutPage();
});

console.log('VistaraKart Multi-Page Engine loaded successfully.');
