// ===== GLOBAL VARIABLES =====
let users = JSON.parse(localStorage.getItem("users")) || [];
let userIdCounter = parseInt(localStorage.getItem("userIdCounter")) || 1000;

// ===== INITIALIZE REGISTRATION =====
document.addEventListener("DOMContentLoaded", function () {
  // Update cart count
  updateCartCount();

  // Setup event listeners
  setupRegistrationListeners();

  // Initialize password strength checker
  initPasswordStrength();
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
function setupRegistrationListeners() {
  const registerForm = document.getElementById("register-form");
  const togglePasswordBtn = document.getElementById("toggle-password");
  const toggleConfirmPasswordBtn = document.getElementById(
    "toggle-confirm-password",
  );
  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirm-password");

  // Form submission
  if (registerForm) {
    registerForm.addEventListener("submit", handleRegistrationSubmit);
  }

  // Toggle password visibility
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener("click", function () {
      const type =
        passwordInput.getAttribute("type") === "password" ? "text" : "password";
      passwordInput.setAttribute("type", type);
      this.textContent = type === "password" ? "👁️" : "🙈";
    });
  }

  if (toggleConfirmPasswordBtn && confirmPasswordInput) {
    toggleConfirmPasswordBtn.addEventListener("click", function () {
      const type =
        confirmPasswordInput.getAttribute("type") === "password"
          ? "text"
          : "password";
      confirmPasswordInput.setAttribute("type", type);
      this.textContent = type === "password" ? "👁️" : "🙈";
    });
  }

  // Phone number formatting
  const phoneInput = document.getElementById("phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", function (e) {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length > 10) value = value.substring(0, 10);

      // Format as +251 XXX XXX XXX
      if (value.length > 0) {
        if (value.startsWith("0")) {
          value = value.substring(1);
        }

        if (value.length >= 2) {
          value = "+251 " + value;
        }

        if (value.length > 7) {
          value = value.substring(0, 7) + " " + value.substring(7);
        }

        if (value.length > 11) {
          value = value.substring(0, 11) + " " + value.substring(11);
        }
      }

      e.target.value = value;
    });
  }

  // Modal close button
  const closeModalBtn = document.querySelector(".close-modal");
  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  // Close modal when clicking outside
  window.addEventListener("click", function (event) {
    const modal = document.getElementById("register-success-modal");
    if (event.target === modal) {
      closeModal();
    }
  });
}

// ===== INITIALIZE PASSWORD STRENGTH =====
function initPasswordStrength() {
  const passwordInput = document.getElementById("password");
  if (passwordInput) {
    passwordInput.addEventListener("input", checkPasswordStrength);
  }
}

// ===== CHECK PASSWORD STRENGTH =====
function checkPasswordStrength() {
  const password = document.getElementById("password").value;
  const strengthFill = document.getElementById("strength-fill");
  const strengthText = document.getElementById("strength-text");

  if (!password) {
    strengthFill.style.width = "0%";
    strengthFill.style.backgroundColor = "#ddd";
    strengthText.textContent = "Password strength";
    return;
  }

  // Calculate strength
  let strength = 0;

  // Length check
  if (password.length >= 8) strength += 25;
  if (password.length >= 12) strength += 15;

  // Character variety checks
  if (/[a-z]/.test(password)) strength += 15; // lowercase
  if (/[A-Z]/.test(password)) strength += 15; // uppercase
  if (/[0-9]/.test(password)) strength += 15; // numbers
  if (/[^A-Za-z0-9]/.test(password)) strength += 15; // special chars

  // Cap at 100
  strength = Math.min(strength, 100);

  // Update visual
  strengthFill.style.width = `${strength}%`;

  // Set color and text based on strength
  if (strength < 40) {
    strengthFill.style.backgroundColor = "#ff4444";
    strengthText.textContent = "Weak";
  } else if (strength < 70) {
    strengthFill.style.backgroundColor = "#ffa726";
    strengthText.textContent = "Fair";
  } else if (strength < 90) {
    strengthFill.style.backgroundColor = "#4CAF50";
    strengthText.textContent = "Good";
  } else {
    strengthFill.style.backgroundColor = "#2E7D32";
    strengthText.textContent = "Strong";
  }
}

// ===== HANDLE REGISTRATION SUBMIT =====
function handleRegistrationSubmit(event) {
  event.preventDefault();

  // Get form data
  const formData = getFormData();

  // Validate inputs
  if (!validateRegistrationInputs(formData)) {
    return;
  }

  // Check if email already exists
  if (checkEmailExists(formData.email)) {
    showError(
      "email",
      "This email is already registered. Please use a different email or login.",
    );
    return;
  }

  // Show loading state
  setLoadingState(true);

  // Simulate API call delay
  setTimeout(() => {
    // Register user
    const registrationResult = registerUser(formData);

    // Hide loading state
    setLoadingState(false);

    if (registrationResult.success) {
      // Successful registration
      handleSuccessfulRegistration(registrationResult.user);
    } else {
      // Failed registration
      showMessage(
        registrationResult.message || "Registration failed. Please try again.",
        "error",
      );
    }
  }, 1000);
}

// ===== GET FORM DATA =====
function getFormData() {
  return {
    firstName: document.getElementById("first-name").value.trim(),
    lastName: document.getElementById("last-name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim().toLowerCase(),
    password: document.getElementById("password").value,
    confirmPassword: document.getElementById("confirm-password").value,
    city: document.getElementById("city").value,
    address: document.getElementById("address").value.trim(),
    newsletter: document.getElementById("newsletter").checked,
    terms: document.getElementById("terms").checked,

    // Get selected cuisines
    cuisines: Array.from(
      document.querySelectorAll('input[name="cuisine"]:checked'),
    ).map((checkbox) => checkbox.value),
  };
}

// ===== VALIDATE REGISTRATION INPUTS =====
function validateRegistrationInputs(formData) {
  let isValid = true;

  // Clear previous errors
  clearErrorMessages();

  // Validate first name
  if (!formData.firstName) {
    showError("first-name", "First name is required");
    isValid = false;
  } else if (formData.firstName.length < 2) {
    showError("first-name", "First name must be at least 2 characters");
    isValid = false;
  }

  // Validate last name
  if (!formData.lastName) {
    showError("last-name", "Last name is required");
    isValid = false;
  } else if (formData.lastName.length < 2) {
    showError("last-name", "Last name must be at least 2 characters");
    isValid = false;
  }

  // Validate phone
  if (!formData.phone) {
    showError("phone", "Phone number is required");
    isValid = false;
  } else {
    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (phoneDigits.length < 9) {
      showError(
        "phone",
        "Please enter a valid phone number (at least 9 digits)",
      );
      isValid = false;
    }
  }

  // Validate email
  if (!formData.email) {
    showError("email", "Email is required");
    isValid = false;
  } else if (!isValidEmail(formData.email)) {
    showError("email", "Please enter a valid email address");
    isValid = false;
  }

  // Validate password
  if (!formData.password) {
    showError("password", "Password is required");
    isValid = false;
  } else if (formData.password.length < 6) {
    showError("password", "Password must be at least 6 characters");
    isValid = false;
  }

  // Validate confirm password
  if (!formData.confirmPassword) {
    showError("confirm-password", "Please confirm your password");
    isValid = false;
  } else if (formData.password !== formData.confirmPassword) {
    showError("confirm-password", "Passwords do not match");
    isValid = false;
  }

  // Validate city
  if (!formData.city) {
    showError("city", "Please select your city");
    isValid = false;
  }

  // Validate address
  if (!formData.address) {
    showError("address", "Delivery address is required");
    isValid = false;
  } else if (formData.address.length < 10) {
    showError("address", "Please enter a complete address with landmarks");
    isValid = false;
  }

  // Validate terms
  if (!formData.terms) {
    showError("terms", "You must agree to the terms and conditions");
    isValid = false;
  }

  return isValid;
}

// ===== VALIDATE EMAIL FORMAT =====
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ===== CHECK IF EMAIL EXISTS =====
function checkEmailExists(email) {
  users = JSON.parse(localStorage.getItem("users")) || [];
  return users.some((user) => user.email.toLowerCase() === email.toLowerCase());
}

// ===== SHOW ERROR MESSAGE =====
function showError(fieldId, message) {
  const errorElement = document.getElementById(`${fieldId}-error`);
  const inputElement = document.getElementById(fieldId);

  if (errorElement) {
    errorElement.textContent = message;
  }

  if (inputElement) {
    inputElement.classList.add("error");
  } else {
    // For checkbox errors (like terms)
    const checkbox = document.getElementById(fieldId);
    if (checkbox) {
      checkbox.classList.add("error");
      const parent = checkbox.closest(".checkbox-group");
      if (parent) {
        parent.classList.add("has-error");
      }
    }
  }
}

// ===== CLEAR ERROR MESSAGES =====
function clearErrorMessages() {
  document.querySelectorAll(".error-message").forEach((el) => {
    el.textContent = "";
  });

  document.querySelectorAll(".error").forEach((el) => {
    el.classList.remove("error");
  });

  document.querySelectorAll(".has-error").forEach((el) => {
    el.classList.remove("has-error");
  });
}

// ===== SET LOADING STATE =====
function setLoadingState(isLoading) {
  const submitBtn = document.getElementById("register-submit");
  const registerText = document.getElementById("register-text");
  const registerLoading = document.getElementById("register-loading");

  if (submitBtn) {
    submitBtn.disabled = isLoading;
  }

  if (registerText) {
    registerText.style.display = isLoading ? "none" : "inline";
  }

  if (registerLoading) {
    registerLoading.style.display = isLoading ? "inline-block" : "none";
  }
}

// ===== REGISTER USER =====
function registerUser(formData) {
  try {
    // Generate user ID
    userIdCounter++;
    localStorage.setItem("userIdCounter", userIdCounter);

    // Create user object
    const user = {
      id: `USER${userIdCounter}`,
      firstName: formData.firstName,
      lastName: formData.lastName,
      fullName: `${formData.firstName} ${formData.lastName}`,
      phone: formData.phone.replace(/\D/g, ""),
      email: formData.email,
      password: formData.password,
      city: formData.city,
      address: formData.address,
      cuisines: formData.cuisines,
      newsletter: formData.newsletter,
      points: 50,
      joinedDate: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      loginCount: 1,
      orders: [],
      addresses: [
        {
          type: "home",
          address: formData.address,
          city: formData.city,
          isPrimary: true,
        },
      ],
    };

    // Add to users array
    users.push(user);

    // Save to localStorage
    localStorage.setItem("users", JSON.stringify(users));

    return {
      success: true,
      user: user,
    };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      message: "An error occurred during registration. Please try again.",
    };
  }
}

// ===== HANDLE SUCCESSFUL REGISTRATION =====
function handleSuccessfulRegistration(user) {
  // Save user session
  const sessionData = {
    id: user.id,
    email: user.email,
    name: user.fullName,
    phone: user.phone,
    points: user.points,
    loginTime: new Date().toISOString(),
  };

  localStorage.setItem("currentUser", JSON.stringify(sessionData));
  sessionStorage.setItem("currentUser", JSON.stringify(sessionData));

  // Show success modal
  showSuccessModal();

  // Redirect after countdown
  startRedirectCountdown(5);
}

// ===== SHOW SUCCESS MODAL =====
function showSuccessModal() {
  const modal = document.getElementById("register-success-modal");
  if (modal) {
    modal.style.display = "block";
    document.body.style.overflow = "hidden";
  }
}

// ===== CLOSE MODAL =====
function closeModal() {
  const modal = document.getElementById("register-success-modal");
  if (modal) {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
  }
}

// ===== START REDIRECT COUNTDOWN =====
function startRedirectCountdown(seconds = 5) {
  let count = seconds;
  const countdownElement = document.getElementById("countdown");

  const countdownInterval = setInterval(() => {
    if (count > 0) {
      count--;
      if (countdownElement) {
        countdownElement.textContent = count;
      }
    } else {
      clearInterval(countdownInterval);
      window.location.href = "index.html";
    }
  }, 1000);
}

// ===== SHOW MESSAGE (Toast) =====
function showMessage(message, type = "info") {
  // Remove existing toast
  const existingToast = document.querySelector(".toast-message");
  if (existingToast) {
    existingToast.remove();
  }

  // Create toast element
  const toast = document.createElement("div");
  toast.className = `toast-message toast-${type}`;
  toast.textContent = message;

  // Apply styles
  Object.assign(toast.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    padding: "1rem 1.5rem",
    borderRadius: "5px",
    color: "white",
    zIndex: "1000",
    animation: "slideIn 0.3s ease-out",
  });

  if (type === "error") {
    toast.style.backgroundColor = "#ff4444";
  } else if (type === "success") {
    toast.style.backgroundColor = "#4CAF50";
  } else {
    toast.style.backgroundColor = "#2196F3";
  }

  // Add animation keyframes if not already added
  if (!document.querySelector("#toast-animations")) {
    const style = document.createElement("style");
    style.id = "toast-animations";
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
    toast.style.animation = "slideOut 0.3s ease-out";
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

// Export functions
window.showMessage = showMessage;
