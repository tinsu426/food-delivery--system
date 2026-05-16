
// ===== GLOBAL VARIABLES =====
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let orderData = {};

// ===== INITIALIZE CHECKOUT =====
document.addEventListener("DOMContentLoaded", function() {
  // Update cart count
  updateCartCount();
  
  // Check if cart is empty
  if (cart.length === 0) {
    showEmptyCartMessage();
    return;
  }
  
  // Load order summary
  loadOrderSummary();
  
  // Setup event listeners
  setupEventListeners();
  
  // Set minimum date for scheduling (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateInput = document.getElementById('delivery-date');
  if (dateInput) {
    const formattedDate = tomorrow.toISOString().split('T')[0];
    dateInput.min = formattedDate;
    dateInput.value = formattedDate;
  }
  
  // Generate order ID
  generateOrderId();
});

// ===== UPDATE CART COUNT =====
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElements = document.querySelectorAll("#cart-count");
  countElements.forEach(el => {
    if (el) el.textContent = count;
  });
}

// ===== SHOW EMPTY CART MESSAGE =====
function showEmptyCartMessage() {
  const checkoutContainer = document.querySelector('.checkout-container');
  if (checkoutContainer) {
    checkoutContainer.innerHTML = `
      <div class="empty-cart-message" style="text-align: center; padding: 4rem;">
        <h2>Your cart is empty 🛒</h2>
        <p>You need to add items to your cart before checkout.</p>
        <div style="margin-top: 2rem;">
          <a href="menu.html" class="checkout-btn" style="display: inline-block; margin: 0 0.5rem;">Browse Menu</a>
          <a href="cart.html" class="continue-btn" style="display: inline-block; margin: 0 0.5rem;">View Cart</a>
        </div>
      </div>
    `;
  }
}

// ===== LOAD ORDER SUMMARY =====
function loadOrderSummary() {
  const itemsContainer = document.getElementById('checkout-items');
  const subtotalEl = document.getElementById('subtotal');
  const totalEl = document.getElementById('total-amount');
  
  if (!itemsContainer || cart.length === 0) return;
  
  itemsContainer.innerHTML = '';
  let subtotal = 0;
  
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    
    const itemEl = document.createElement('div');
    itemEl.className = 'checkout-item';
    itemEl.innerHTML = `
      <div class="item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="item-details">
        <h4>${item.name}</h4>
        <p>${formatCurrency(item.price)} × ${item.quantity}</p>
      </div>
      <div class="item-total">
        ${formatCurrency(itemTotal)}
      </div>
    `;
    itemsContainer.appendChild(itemEl);
  });
  
  const deliveryFee = 50;
  const total = subtotal + deliveryFee;
  
  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
  if (totalEl) totalEl.textContent = formatCurrency(total);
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

// ===== SETUP EVENT LISTENERS =====
function setupEventListeners() {
  // Delivery time radio buttons
  const timeRadios = document.querySelectorAll('input[name="delivery-time"]');
  timeRadios.forEach(radio => {
    radio.addEventListener('change', function() {
      const scheduleTimeDiv = document.getElementById('schedule-time');
      if (this.value === 'schedule') {
        scheduleTimeDiv.style.display = 'block';
      } else {
        scheduleTimeDiv.style.display = 'none';
      }
    });
  });
  
  // Payment method radio buttons
  const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
  paymentRadios.forEach(radio => {
    radio.addEventListener('change', function() {
      const cardDetailsDiv = document.getElementById('card-details');
      if (this.value === 'card') {
        cardDetailsDiv.style.display = 'block';
      } else {
        cardDetailsDiv.style.display = 'none';
      }
    });
  });
  
  // Phone number formatting
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 10) value = value.substring(0, 10);
      e.target.value = value;
    });
  }
  
  // Card number formatting
  const cardInput = document.getElementById('card-number');
  if (cardInput) {
    cardInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      value = value.replace(/(\d{4})/g, '$1 ').trim();
      if (value.length > 19) value = value.substring(0, 19);
      e.target.value = value;
    });
  }
  
  // Expiry date formatting
  const expiryInput = document.getElementById('expiry-date');
  if (expiryInput) {
    expiryInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      if (value.length > 5) value = value.substring(0, 5);
      e.target.value = value;
    });
  }
  
  // CVV formatting
  const cvvInput = document.getElementById('cvv');
  if (cvvInput) {
    cvvInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 3) value = value.substring(0, 3);
      e.target.value = value;
    });
  }
  
  // Form submission
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
  
  // Modal close button
  const closeModalBtn = document.querySelector('.close-modal');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }
  
  // Close modal when clicking outside
  window.addEventListener('click', function(event) {
    const modal = document.getElementById('confirmation-modal');
    if (event.target === modal) {
      closeModal();
    }
  });
}

// ===== GENERATE ORDER ID =====
function generateOrderId() {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  const orderId = `ADY-${timestamp}${random}`;
  
  const orderIdElement = document.getElementById('order-id');
  if (orderIdElement) {
    orderIdElement.textContent = orderId;
  }
  
  return orderId;
}

// ===== HANDLE FORM SUBMISSION =====
function handleFormSubmit(event) {
  event.preventDefault();
  
  // Validate form
  if (!validateForm()) {
    return;
  }
  
  // Gather form data
  const formData = gatherFormData();
  
  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + 50;
  
  // Save order data
  orderData = {
    orderId: generateOrderId(),
    ...formData,
    items: [...cart],
    subtotal: subtotal,
    deliveryFee: 50,
    total: total,
    orderDate: new Date().toISOString()
  };
  
  // Save to localStorage (for order history)
  saveOrder(orderData);
  
  // Clear cart
  clearCart();
  
  // Show confirmation modal
  showConfirmationModal(orderData);
}

// ===== VALIDATE FORM =====
function validateForm() {
  const form = document.getElementById('checkout-form');
  const requiredFields = form.querySelectorAll('[required]');
  let isValid = true;
  
  // Clear previous error messages
  clearErrorMessages();
  
  // Check required fields
  requiredFields.forEach(field => {
    if (!field.value.trim()) {
      showFieldError(field, 'This field is required');
      isValid = false;
    }
  });
  
  // Validate phone number
  const phoneField = document.getElementById('phone');
  if (phoneField && phoneField.value.length < 10) {
    showFieldError(phoneField, 'Please enter a valid 10-digit phone number');
    isValid = false;
  }
  
  // Validate email if provided
  const emailField = document.getElementById('email');
  if (emailField && emailField.value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailField.value)) {
      showFieldError(emailField, 'Please enter a valid email address');
      isValid = false;
    }
  }
  
  // Validate card details if card payment selected
  const cardPayment = document.querySelector('input[name="payment-method"]:checked');
  if (cardPayment && cardPayment.value === 'card') {
    const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
    const expiry = document.getElementById('expiry-date').value;
    const cvv = document.getElementById('cvv').value;
    
    if (cardNumber.length < 16) {
      showFieldError(document.getElementById('card-number'), 'Please enter a valid card number');
      isValid = false;
    }
    
    if (!expiry || !expiry.includes('/')) {
      showFieldError(document.getElementById('expiry-date'), 'Please enter a valid expiry date (MM/YY)');
      isValid = false;
    }
    
    if (cvv.length < 3) {
      showFieldError(document.getElementById('cvv'), 'Please enter a valid CVV');
      isValid = false;
    }
  }
  
  return isValid;
}

// ===== SHOW FIELD ERROR =====
function showFieldError(field, message) {
  const formGroup = field.closest('.form-group');
  if (formGroup) {
    let errorDiv = formGroup.querySelector('.error-message');
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
      formGroup.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
    field.classList.add('error');
  }
}

// ===== CLEAR ERROR MESSAGES =====
function clearErrorMessages() {
  document.querySelectorAll('.error-message').forEach(el => el.remove());
  document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
}

// ===== GATHER FORM DATA =====
function gatherFormData() {
  const form = document.getElementById('checkout-form');
  const formData = new FormData(form);
  
  return {
    customer: {
      name: formData.get('full-name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      address: formData.get('address'),
      city: formData.get('city'),
      zone: formData.get('zone')
    },
    delivery: {
      time: formData.get('delivery-time'),
      date: formData.get('delivery-date'),
      timeSelect: formData.get('delivery-time-select')
    },
    payment: {
      method: formData.get('payment-method'),
      cardNumber: formData.get('card-number'),
      expiry: formData.get('expiry-date'),
      cvv: formData.get('cvv')
    },
    instructions: formData.get('instructions')
  };
}

// ===== SAVE ORDER =====
function saveOrder(order) {
  let orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
}

// ===== CLEAR CART =====
function clearCart() {
  localStorage.removeItem('cart');
  cart = [];
  updateCartCount();
}

// ===== SHOW CONFIRMATION MODAL =====
function showConfirmationModal(orderData) {
  const modal = document.getElementById('confirmation-modal');
  const orderDetails = document.getElementById('order-details');
  const orderTotal = document.getElementById('order-total');
  const deliveryEstimate = document.getElementById('delivery-estimate');
  
  if (modal && orderDetails && orderTotal && deliveryEstimate) {
    // Update modal content
    orderDetails.innerHTML = `
      Your order <strong>${orderData.orderId}</strong> has been confirmed.<br>
      We'll deliver to: <strong>${orderData.customer.address}</strong>
    `;
    orderTotal.textContent = formatCurrency(orderData.total);
    
    // Set delivery estimate
    if (orderData.delivery.time === 'schedule') {
      deliveryEstimate.textContent = `${orderData.delivery.date} at ${orderData.delivery.timeSelect}`;
    } else {
      deliveryEstimate.textContent = '45-60 minutes';
    }
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }
}

// ===== CLOSE MODAL =====
function closeModal() {
  const modal = document.getElementById('confirmation-modal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }
}

// ===== PRINT ORDER RECEIPT =====
function printReceipt(orderData) {
  const printWindow = window.open('', '_blank');
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Order Receipt - ${orderData.orderId}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        .receipt { max-width: 400px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 20px; }
        .order-id { font-size: 18px; font-weight: bold; margin: 10px 0; }
        .item { display: flex; justify-content: space-between; margin: 5px 0; }
        .total { border-top: 2px solid #000; margin-top: 10px; padding-top: 10px; }
        .customer-info { margin-top: 20px; }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="header">
          <h2>ADEY DELIVERY</h2>
          <p>Order Receipt</p>
          <div class="order-id">${orderData.orderId}</div>
          <p>${new Date().toLocaleString()}</p>
        </div>
        
        <div class="items">
          ${orderData.items.map(item => `
            <div class="item">
              <span>${item.name} × ${item.quantity}</span>
              <span>${formatCurrency(item.price * item.quantity)}</span>
            </div>
          `).join('')}
        </div>
        
        <div class="total">
          <div class="item"><span>Subtotal:</span><span>${formatCurrency(orderData.subtotal)}</span></div>
          <div class="item"><span>Delivery:</span><span>${formatCurrency(orderData.deliveryFee)}</span></div>
          <div class="item" style="font-weight: bold;"><span>Total:</span><span>${formatCurrency(orderData.total)}</span></div>
        </div>
        
        <div class="customer-info">
          <h3>Customer Information</h3>
          <p><strong>Name:</strong> ${orderData.customer.name}</p>
          <p><strong>Phone:</strong> ${orderData.customer.phone}</p>
          <p><strong>Address:</strong> ${orderData.customer.address}</p>
          <p><strong>Payment:</strong> ${orderData.payment.method}</p>
        </div>
        
        <div class="footer" style="text-align: center; margin-top: 30px;">
          <p>Thank you for ordering from ADEY DELIVERY!</p>
          <p>📞 +251 98 281 7145 | 📧 info@adeydelivery.com</p>
        </div>
        
        <div class="no-print" style="margin-top: 20px; text-align: center;">
          <button onclick="window.print()">Print Receipt</button>
          <button onclick="window.close()">Close</button>
        </div>
      </div>
    </body>
    </html>
  `;
  
  printWindow.document.write(printContent);
  printWindow.document.close();
}

// Export functions for debugging
window.printReceipt = printReceipt;
window.showConfirmationModal = showConfirmationModal;