// ===== API BASE URL =====
const API_BASE_URL = 'http://localhost/Adey_Delivery_System/backend/api/';

// ===== LOGIN MANAGER =====
class LoginManager {
    constructor() {
        this.init();
    }
    
    init() {
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }
    }
    
    async handleSubmit(e) {
        e.preventDefault();
        
        // Get form data
        const formData = {
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value
        };
        
        // Simple validation
        if (!formData.email || !formData.password) {
            alert("Please enter email and password");
            return;
        }
        
        // Show loading
        this.setLoadingState(true);
        
        try {
            // Send to PHP backend
            const response = await fetch(`${API_BASE_URL}login.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Store user data
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                
                // Show success and redirect
                alert("Login successful! Redirecting to homepage...");
                window.location.href = '../HTML/index.html';
            } else {
                alert("Login failed: " + data.message);
            }
        } catch (error) {
            console.error('Login error:', error);
            alert("Network error. Please try again.");
        } finally {
            this.setLoadingState(false);
        }
    }
    
    setLoadingState(isLoading) {
        const submitBtn = document.getElementById('login-submit');
        if (submitBtn) {
            submitBtn.disabled = isLoading;
            submitBtn.innerHTML = isLoading ? 
                'Logging in...' : 
                'Login';
        }
    }
}

// Initialize when page loads
document.addEventListener("DOMContentLoaded", function() {
    // Update cart count
    updateCartCount();
    
    // Start Login Manager
    new LoginManager();
    
    // Keep your existing setupLoginListeners() function
    setupLoginListeners();
});

// KEEP ALL YOUR EXISTING FUNCTIONS BELOW THIS LINE
// Don't delete anything that's already in your login.js file
// ===== GLOBAL VARIABLES =====
let users = JSON.parse(localStorage.getItem('users')) || [];
let loginAttempts = parseInt(localStorage.getItem('loginAttempts')) || 0;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes in milliseconds

// ===== INITIALIZE LOGIN =====
document.addEventListener("DOMContentLoaded", function() {
  // Update cart count
  updateCartCount();
  
  // Setup event listeners
  setupLoginListeners();
  
  // Check for lockout
  checkLoginLockout();
});

// ===== UPDATE CART COUNT =====
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById("cart-count");
  if (countElement) {
    countElement.textContent = count;
  }
}

// ===== SETUP EVENT LISTENERS =====
function setupLoginListeners() {
  const loginForm = document.getElementById('login-form');
  const togglePasswordBtn = document.getElementById('toggle-password');
  const passwordInput = document.getElementById('login-password');
  
  // Form submission
  if (loginForm) {
    loginForm.addEventListener('submit', handleLoginSubmit);
  }
  
  // Toggle password visibility
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', function() {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      this.textContent = type === 'password' ? '👁️' : '🙈';
    });
  }
  
  // Modal close button
  const closeModalBtn = document.querySelector('.close-modal');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }
  
  // Close modal when clicking outside
  window.addEventListener('click', function(event) {
    const modal = document.getElementById('login-success-modal');
    if (event.target === modal) {
      closeModal();
    }
  });
  
  // Social login buttons (demo functionality)
  const socialButtons = document.querySelectorAll('.social-btn');
  socialButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      showMessage('Social login functionality would be implemented with OAuth providers.', 'info');
    });
  });
}

// ===== CHECK LOGIN LOCKOUT =====
function checkLoginLockout() {
  const lockoutTime = parseInt(localStorage.getItem('lockoutTime'));
  if (lockoutTime) {
    const currentTime = Date.now();
    const timeRemaining = lockoutTime - currentTime;
    
    if (timeRemaining > 0) {
      // User is locked out
      const minutes = Math.ceil(timeRemaining / 60000);
      disableLoginForm(`Too many failed attempts. Try again in ${minutes} minutes.`);
      return true;
    } else {
      // Lockout expired, reset attempts
      localStorage.removeItem('loginAttempts');
      localStorage.removeItem('lockoutTime');
      loginAttempts = 0;
    }
  }
  return false;
}

// ===== DISABLE LOGIN FORM =====
function disableLoginForm(message) {
  const submitBtn = document.getElementById('login-submit');
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  
  if (submitBtn) submitBtn.disabled = true;
  if (emailInput) emailInput.disabled = true;
  if (passwordInput) passwordInput.disabled = true;
  
  showMessage(message, 'error');
  
  // Update submit button text
  const loginText = document.getElementById('login-text');
  if (loginText) {
    loginText.textContent = 'Login Disabled';
  }
}

// ===== HANDLE LOGIN SUBMIT =====
function handleLoginSubmit(event) {
  event.preventDefault();
  
  // Check for lockout
  if (checkLoginLockout()) {
    return;
  }
  
  // Get form data
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const rememberMe = document.getElementById('remember-me').checked;
  
  // Validate inputs
  if (!validateLoginInputs(email, password)) {
    return;
  }
  
  // Show loading state
  setLoadingState(true);
  
  // Simulate API call delay
  setTimeout(() => {
    // Attempt login
    const loginResult = attemptLogin(email, password, rememberMe);
    
    // Hide loading state
    setLoadingState(false);
    
    if (loginResult.success) {
      // Successful login
      handleSuccessfulLogin(loginResult.user);
    } else {
      // Failed login
      handleFailedLogin();
    }
  }, 1000);
}

// ===== VALIDATE LOGIN INPUTS =====
function validateLoginInputs(email, password) {
  let isValid = true;
  
  // Clear previous errors
  clearErrorMessages();
  
  // Validate email
  if (!email) {
    showError('login-email', 'Email is required');
    isValid = false;
  } else if (!isValidEmail(email)) {
    showError('login-email', 'Please enter a valid email address');
    isValid = false;
  }
  
  // Validate password
  if (!password) {
    showError('login-password', 'Password is required');
    isValid = false;
  } else if (password.length < 6) {
    showError('login-password', 'Password must be at least 6 characters');
    isValid = false;
  }
  
  return isValid;
}

// ===== VALIDATE EMAIL FORMAT =====
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ===== SHOW ERROR MESSAGE =====
function showError(fieldId, message) {
  const errorElement = document.getElementById(`${fieldId}-error`);
  const inputElement = document.getElementById(fieldId);
  
  if (errorElement) {
    errorElement.textContent = message;
  }
  
  if (inputElement) {
    inputElement.classList.add('error');
  }
}

// ===== CLEAR ERROR MESSAGES =====
function clearErrorMessages() {
  document.querySelectorAll('.error-message').forEach(el => {
    el.textContent = '';
  });
  
  document.querySelectorAll('.error').forEach(el => {
    el.classList.remove('error');
  });
}

// ===== SET LOADING STATE =====
function setLoadingState(isLoading) {
  const submitBtn = document.getElementById('login-submit');
  const loginText = document.getElementById('login-text');
  const loginLoading = document.getElementById('login-loading');
  
  if (submitBtn) {
    submitBtn.disabled = isLoading;
  }
  
  if (loginText) {
    loginText.style.display = isLoading ? 'none' : 'inline';
  }
  
  if (loginLoading) {
    loginLoading.style.display = isLoading ? 'inline-block' : 'none';
  }
}

// ===== ATTEMPT LOGIN =====
function attemptLogin(email, password, rememberMe) {
  // Load users from localStorage
  users = JSON.parse(localStorage.getItem('users')) || [];
  
  // Find user by email
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) {
    showMessage('User not found. Please check your email or register.', 'error');
    return {
      success: false,
      message: 'User not found. Please check your email or register.'
    };
  }
  
  // In a real app, passwords should be hashed
  // For demo purposes, we're comparing plain text
  if (user.password !== password) {
    showMessage('Incorrect password. Please try again.', 'error');
    return {
      success: false,
      message: 'Incorrect password. Please try again.'
    };
  }
  
  // Reset login attempts on successful login
  loginAttempts = 0;
  localStorage.removeItem('loginAttempts');
  localStorage.removeItem('lockoutTime');
  
  // Update user's last login
  user.lastLogin = new Date().toISOString();
  user.loginCount = (user.loginCount || 0) + 1;
  
  // Save updated users
  localStorage.setItem('users', JSON.stringify(users));
  
  return {
    success: true,
    user: user
  };
}

// ===== HANDLE SUCCESSFUL LOGIN =====
function handleSuccessfulLogin(user) {
  // Save user session
  const sessionData = {
    id: user.id,
    email: user.email,
    name: user.fullName || user.firstName + ' ' + user.lastName,
    phone: user.phone,
    loginTime: new Date().toISOString()
  };
  
  localStorage.setItem('currentUser', JSON.stringify(sessionData));
  sessionStorage.setItem('currentUser', JSON.stringify(sessionData));
  
  // Show success modal
  showSuccessModal();
  
  // Update login attempts (reset)
  loginAttempts = 0;
  localStorage.removeItem('loginAttempts');
  
  // Redirect after countdown
  startRedirectCountdown();
}

// ===== HANDLE FAILED LOGIN =====
function handleFailedLogin() {
  // Increment login attempts
  loginAttempts++;
  localStorage.setItem('loginAttempts', loginAttempts);
  
  // Check if max attempts reached
  if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
    // Set lockout
    const lockoutTime = Date.now() + LOCKOUT_DURATION;
    localStorage.setItem('lockoutTime', lockoutTime);
    
    showMessage(`Too many failed attempts. Please try again in 15 minutes.`, 'error');
    disableLoginForm('Account locked. Try again later.');
  } else {
    const attemptsLeft = MAX_LOGIN_ATTEMPTS - loginAttempts;
    showMessage(`Invalid credentials. ${attemptsLeft} attempt(s) remaining.`, 'error');
  }
}

// ===== SHOW SUCCESS MODAL =====
function showSuccessModal() {
  const modal = document.getElementById('login-success-modal');
  if (modal) {
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }
}

// ===== CLOSE MODAL =====
function closeModal() {
  const modal = document.getElementById('login-success-modal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }
}

// ===== START REDIRECT COUNTDOWN =====
function startRedirectCountdown() {
  let seconds = 3;
  const countdownElement = document.getElementById('countdown');
  
  const countdownInterval = setInterval(() => {
    if (seconds > 0) {
      seconds--;
      if (countdownElement) {
        countdownElement.textContent = seconds;
      }
    } else {
      clearInterval(countdownInterval);
      window.location.href = 'index.html';
    }
  }, 1000);
}

// ===== SHOW MESSAGE (Toast) =====
function showMessage(message, type = 'info') {
  // Remove existing toast
  const existingToast = document.querySelector('.toast-message');
  if (existingToast) {
    existingToast.remove();
  }
  
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast-message toast-${type}`;
  toast.textContent = message;
  
  // Style based on type
  const styles = {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '1rem 1.5rem',
    borderRadius: '5px',
    color: 'white',
    zIndex: '1000',
    animation: 'slideIn 0.3s ease-out'
  };
  
  if (type === 'error') {
    styles.backgroundColor = '#ff4444';
  } else if (type === 'success') {
    styles.backgroundColor = '#4CAF50';
  } else {
    styles.backgroundColor = '#2196F3';
  }
  
  // Apply styles
  Object.assign(toast.style, styles);
  
  // Add animation keyframes
  if (!document.querySelector('#toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
  
  // Add to page
  document.body.appendChild(toast);
  
  // Remove after 5 seconds
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

// ===== LOGOUT FUNCTION =====
function logout() {
  localStorage.removeItem('currentUser');
  sessionStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}

// Export functions for use in other files
window.logout = logout;
window.showMessage = showMessage;