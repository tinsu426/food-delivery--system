// ===== API BASE URL =====
const API_BASE_URL = 'http://localhost/Adey_Delivery_System/backend/api/';

// ===== ENHANCED ADD TO CART =====
async function addToCart(name, price) {
    // Find the clicked card to get the image
    const card = event.target.closest('.menu-card');
    const imageElement = card.querySelector('img');
    const imageSrc = imageElement ? imageElement.src : '';
    
    try {
        // Try to save to server first
        const response = await fetch(`${API_BASE_URL}cart.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                price: price,
                image: imageSrc,
                quantity: 1
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update local cart from server response or localStorage
            await updateCartFromServer();
            showToast(`${name} added to cart!`);
        } else {
            // Fallback to localStorage
            addToLocalCart(name, price, imageSrc);
        }
    } catch (error) {
        console.error('Server error, using localStorage:', error);
        // Fallback to localStorage
        addToLocalCart(name, price, imageSrc);
    }
}

// Fallback function using localStorage
function addToLocalCart(name, price, imageSrc) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItemIndex = cart.findIndex(item => item.name === name);
    
    if (existingItemIndex !== -1) {
        cart[existingItemIndex].quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            image: imageSrc,
            quantity: 1
        });
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    showToast(`${name} added to cart!`);
}

// Update cart from server
async function updateCartFromServer() {
    try {
        const response = await fetch(`${API_BASE_URL}cart.php`);
        const data = await response.json();
        
        if (data.success) {
            // Also save to localStorage as backup
            localStorage.setItem("cart", JSON.stringify(data.cart));
            updateCartCount();
        }
    } catch (error) {
        console.error('Failed to update cart from server:', error);
    }
}

// KEEP ALL YOUR EXISTING FUNCTIONS BELOW
// Don't delete anything that's already in your menu.js file
// Just make sure the original addToCart function is replaced
// Initialize cart from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Get elements
const cartCount = document.getElementById("cart-count");
const toast = document.getElementById("toast");

// Update cart count on page load
updateCartCount();

// Enhanced addToCart function with image support
function addToCart(name, price) {
  // Find the clicked card to get the image
  const card = event.target.closest('.menu-card');
  const imageElement = card.querySelector('img');
  const imageSrc = imageElement ? imageElement.src : '';
  
  // Check if item already exists
  const existingItemIndex = cart.findIndex(item => item.name === name);
  
  if (existingItemIndex !== -1) {
    // Increment quantity
    cart[existingItemIndex].quantity += 1;
  } else {
    // Add new item
    cart.push({
      name: name,
      price: price,
      image: imageSrc,
      quantity: 1
    });
  }
  
  // Save to localStorage
  localStorage.setItem("cart", JSON.stringify(cart));
  
  // Update UI
  updateCartCount();
  showToast(`${name} added to cart!`);
}

// Update cart count
function updateCartCount() {
  if (cartCount) {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
  }
}

// Show toast notification
function showToast(message) {
  if (!toast) return;
  
  toast.textContent = message;
  toast.classList.add("show");
  
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

// Category filtering
const categoryButtons = document.querySelectorAll('.category-btn');
categoryButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    categoryButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterItems(btn.textContent);
  });
});

function filterItems(category) {
  const cards = document.querySelectorAll('.menu-card');
  cards.forEach(card => {
    const cardCategory = card.getAttribute('data-category');
    if (category === 'All' || category === cardCategory) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// Initialize with 'All' category
filterItems('All');

// Update cart count periodically (in case of changes from other tabs)
setInterval(() => {
  const updatedCart = JSON.parse(localStorage.getItem("cart")) || [];
  if (updatedCart.length !== cart.length) {
    cart = updatedCart;
    updateCartCount();
  }
}, 1000);

// Make functions available globally
window.addToCart = addToCart;
window.updateCartCount = updateCartCount;
// Add fetchMenu function:
function fetchMenu(category = 'all') {
  fetch(`backend/api/menu.php?category=${category}`)
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        displayMenuItems(data.items);
      }
    })
    .catch(error => {
      console.error('Error fetching menu:', error);
    });
}

// Update addToCart function:
function addToCart(name, price) {
  const card = event.target.closest('.menu-card');
  const imageElement = card.querySelector('img');
  const imageSrc = imageElement ? imageElement.src : '';
  
  // Send to PHP backend
  fetch('backend/api/cart.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: name,
      price: price,
      image: imageSrc,
      quantity: 1
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      updateCartCount();
      showToast(`${name} added to cart!`);
    }
  })
  .catch(error => {
    // Fallback to localStorage
    console.error('Error:', error);
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItemIndex = cart.findIndex(item => item.name === name);
    
    if (existingItemIndex !== -1) {
      cart[existingItemIndex].quantity += 1;
    } else {
      cart.push({
        name: name,
        price: price,
        image: imageSrc,
        quantity: 1
      });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    showToast(`${name} added to cart!`);
  });
}