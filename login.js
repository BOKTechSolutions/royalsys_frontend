
// ========================================
// ELEMENTS
// ========================================

const loginForm = document.getElementById("login-form");
const spinner = document.getElementById("loading-spinner");
const loginBtn = document.getElementById("login-btn");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");


// ========================================
// TOAST NOTIFICATIONS
// ========================================

function showToast(message, background = "red") {
  Toastify({
    text: message,
    duration: 4000,
    gravity: "top",
    position: "right",
    close: true,
    stopOnFocus: true,
    style: {
      background: background
    }
  }).showToast();
}


// ========================================
// LOADING STATE
// ========================================

function setLoading(loading) {
  spinner.style.display = loading ? "block" : "none";
  loginBtn.style.display = loading ? "none" : "flex";
  loginBtn.disabled = loading;
}


// ========================================
// LOGIN FORM
// ========================================

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Prevent multiple login requests
  if (loginBtn.disabled) return;

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  // Validate inputs
  if (!email || !password) {
    showToast("Please enter your email and password.");
    return;
  }

  setLoading(true);

  try {
    // SEND LOGIN REQUEST
    const response = await fetch(
      "https://rg-backend-iinternal.onrender.com/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    // READ SERVER RESPONSE
    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("Invalid response from server. Please try again.");
    }

    // HANDLE LOGIN ERRORS
    if (!response.ok) {
      console.error("Login failed:", data);

      throw new Error(
        data.message ||
        data.error ||
        "Login failed. Please check your details."
      );
    }

    // VERIFY LOGIN RESPONSE
    if (!data.token || !data.user || !data.user._id) {
      throw new Error(
        "Invalid login response. Please contact the administrator."
      );
    }

    // GET USER ROLE FROM DATABASE
    const userRole = data.user.role;

    if (userRole !== "admin" && userRole !== "staff") {
      throw new Error(
        "Your account does not have a valid access role. Please contact the administrator."
      );
    }

    // SAVE LOGIN INFORMATION
    localStorage.setItem("userToken", data.token);
    localStorage.setItem("userId", data.user._id);
    localStorage.setItem("userRole", userRole);

    // SUCCESS NOTIFICATION
    showToast(
      `Login successful! Welcome back ${data.user.fullName || ""}`,
      "green"
    );

    // REDIRECT BASED ON USER ROLE
    setTimeout(() => {
      if (userRole === "admin") {
        window.location.href = "./admin/admin.html";
      } else {
        window.location.href = "./dashboard/dashboard.html";
      }
    }, 1500);

  } catch (err) {
    console.error("Login error:", err);

    showToast(
      err.message || "Network or server error. Please try again."
    );

    setLoading(false);
  }
});


// ========================================
// PASSWORD SHOW / HIDE
// ========================================

function togglePasswordVisibility() {
  const isPassword =
    passwordInput.getAttribute("type") === "password";

  passwordInput.setAttribute(
    "type",
    isPassword ? "text" : "password"
  );

  togglePassword.innerHTML = isPassword
    ? '<i class="fa-solid fa-eye-slash"></i>'
    : '<i class="fa-solid fa-eye"></i>';

  togglePassword.setAttribute(
    "aria-label",
    isPassword ? "Hide password" : "Show password"
  );
}


// ========================================
// PASSWORD TOGGLE EVENTS
// ========================================

// Mouse click
togglePassword.addEventListener(
  "click",
  togglePasswordVisibility
);

// Keyboard support
togglePassword.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    togglePasswordVisibility();
  }
});
