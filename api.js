// Simple API helper functions
const API_BASE = 'http://localhost/adey_delivery/backend/api/';

async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(API_BASE + endpoint, options);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, message: 'Network error' };
    }
}

// Check if user is logged in
async function checkLogin() {
    return await apiRequest('check_login.php');
}

// Add to cart
async function addCartItem(item) {
    return await apiRequest('cart.php', 'POST', item);
}

// Get cart
async function getCart() {
    return await apiRequest('cart.php');
}

// Login
async function login(email, password) {
    return await apiRequest('login.php', 'POST', { email, password });
}

// Register
async function register(userData) {
    return await apiRequest('register.php', 'POST', userData);
}

// Place order
async function placeOrder(orderData) {
    return await apiRequest('order.php', 'POST', orderData);
}

// Make functions available globally
window.api = {
    checkLogin,
    addCartItem,
    getCart,
    login,
    register,
    placeOrder
};