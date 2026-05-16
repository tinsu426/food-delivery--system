let cart = JSON.parse(localStorage.getItem("cart")) || [];

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

// ===== UPDATE CART COUNT IN NAVBAR =====
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElements = document.querySelectorAll("#cart-count");
  countElements.forEach(el => {
    if (el) el.textContent = count;
  });
}

// ===== FORMAT CURRENCY =====
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// ===== ADD TO CART FUNCTION (for menu.js) =====
function addToCart(name, price, image = "") {
  // Check if item already exists in cart
  const existingItemIndex = cart.findIndex(item => item.name === name);
  
  if (existingItemIndex !== -1) {
    // Increment quantity if item exists
    cart[existingItemIndex].quantity += 1;
  } else {
    // Add new item
    const defaultImage = image || "image/default-food.jpg"; // Add a default image
    cart.push({
      name: name,
      price: price,
      image: defaultImage,
      quantity: 1
    });
  }
  
  saveCart();
  showToast(`${name} added to cart!`);
  
  // If we're on cart page, update display
  if (document.getElementById("cart-items")) {
    renderCart();
  }
}

// ===== SHOW TOAST NOTIFICATION =====
function showToast(message) {
  // Create toast if it doesn't exist
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  
  toast.textContent = message;
  toast.classList.add("show");
  
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ===== RENDER CART =====
function renderCart() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  const grandEl = document.getElementById("grand-total");
  const emptyMessage = document.getElementById("empty-cart-message");
  const cartLayout = document.getElementById("cart-layout");

  if (!container) return;

  container.innerHTML = "";

  if (cart.length === 0) {
    if (emptyMessage) emptyMessage.style.display = "block";
    if (cartLayout) cartLayout.style.display = "none";
    if (totalEl) totalEl.textContent = "0 ETB";
    if (grandEl) grandEl.textContent = "0 ETB";
    return;
  }

  // Show cart layout, hide empty message
  if (emptyMessage) emptyMessage.style.display = "none";
  if (cartLayout) cartLayout.style.display = "flex";

  let total = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const div = document.createElement("div");
    div.className = "cart-card";
    div.innerHTML = `
      <div class="cart-card-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="cart-card-info">
        <h3>${item.name}</h3>
        <p class="price">${formatCurrency(item.price)} each</p>
        <div class="quantity-controls">
          <button class="quantity-btn minus" data-index="${index}">-</button>
          <input type="number" min="1" value="${item.quantity}" data-index="${index}" class="quantity-input">
          <button class="quantity-btn plus" data-index="${index}">+</button>
        </div>
        <p class="item-total">Item total: ${formatCurrency(itemTotal)}</p>
      </div>
      <button class="remove-btn" data-index="${index}" title="Remove item">
        <span>✖</span>
      </button>
    `;

    container.appendChild(div);
  });

  const delivery = 50;
  const grandTotal = total + delivery;
  
  if (totalEl) totalEl.textContent = formatCurrency(total);
  if (grandEl) grandEl.textContent = formatCurrency(grandTotal);

  attachEvents();
}

// ===== ATTACH EVENT LISTENERS =====
function attachEvents() {
  // Remove buttons
  document.querySelectorAll(".remove-btn").forEach(btn => {
    btn.onclick = () => {
      const index = parseInt(btn.dataset.index);
      const itemName = cart[index].name;
      cart.splice(index, 1);
      saveCart();
      renderCart();
      showToast(`${itemName} removed from cart`);
    };
  });

  // Quantity minus buttons
  document.querySelectorAll(".quantity-btn.minus").forEach(btn => {
    btn.onclick = () => {
      const index = parseInt(btn.dataset.index);
      if (cart[index].quantity > 1) {
        cart[index].quantity -= 1;
        saveCart();
        renderCart();
      }
    };
  });

  // Quantity plus buttons
  document.querySelectorAll(".quantity-btn.plus").forEach(btn => {
    btn.onclick = () => {
      const index = parseInt(btn.dataset.index);
      cart[index].quantity += 1;
      saveCart();
      renderCart();
    };
  });

  // Quantity input changes
  document.querySelectorAll(".quantity-input").forEach(input => {
    input.onchange = () => {
      const index = parseInt(input.dataset.index);
      const newQuantity = parseInt(input.value) || 1;
      if (newQuantity > 0) {
        cart[index].quantity = newQuantity;
        saveCart();
        renderCart();
      } else {
        input.value = cart[index].quantity;
      }
    };
    
    // Prevent negative numbers
    input.onkeydown = (e) => {
      if (e.key === '-' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
      }
    };
  });
}

// ===== CLEAR CART =====
function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  showToast("Cart cleared");
}

// ===== CHECKOUT FUNCTION =====
function proceedToCheckout() {
  if (cart.length === 0) {
    showToast("Your cart is empty. Add items before checkout.");
    return;
  }
  
  // Save cart to sessionStorage for checkout page
  sessionStorage.setItem("checkoutCart", JSON.stringify(cart));
  window.location.href = "checkout.html";
}

// ===== INITIALIZE CART =====
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderCart();
  
  // Add event listener for checkout button if it exists
  const checkoutBtn = document.querySelector(".checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", (e) => {
      if (cart.length === 0) {
        e.preventDefault();
        showToast("Your cart is empty. Add items before checkout.");
      }
    });
  }
  
  // Add clear cart button dynamically for testing (optional)
  const addClearButton = false; // Set to true if you want a clear cart button
  if (addClearButton && document.querySelector(".cart-summary")) {
    const clearBtn = document.createElement("button");
    clearBtn.className = "clear-cart-btn";
    clearBtn.textContent = "Clear Cart";
    clearBtn.onclick = clearCart;
    document.querySelector(".cart-summary").appendChild(clearBtn);
  }
});

// Export functions for use in menu.js
window.addToCart = addToCart;
window.updateCartCount = updateCartCount;

// ===== ENHANCED CHECKOUT HANDLER =====
function handleCheckout() {
  if (cart.length === 0) {
    showToast("Your cart is empty. Add items before checkout.");
    return false;
  }
  
  // Save cart to sessionStorage for checkout page
  sessionStorage.setItem("checkoutCart", JSON.stringify(cart));
  return true;
}

// Update checkout button in cart.html
document.addEventListener("DOMContentLoaded", () => {
  // ... existing code ...
  
  // Add checkout button handler
  const checkoutBtn = document.querySelector(".checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", (e) => {
      if (!handleCheckout()) {
        e.preventDefault();
      }
    });
  }
});
// Updated cart.js - API integration
async function saveCartToServer(cartData) {
    try {
        const response = await fetch('/api/cart.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'save',
                cart: cartData,
                csrf_token: getCSRFToken()
            }),
            credentials: 'same-origin'
        });
        
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error('Failed to save cart:', error);
        return false;
    }
}

async function placeOrder(orderData) {
    const response = await fetch('/api/orders.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAuthToken()
        },
        body: JSON.stringify(orderData)
    });
    
    return await response.json();
}