
// ==========================================
// ROYAL GEORGE GUESTHOUSE - SIGNUP
// ==========================================

const signupForm = document.getElementById("signup-form");
const submitBtn = document.getElementById("submit-btn");

const API_URL = "https://rg-backend-iinternal.onrender.com/api/auth/signup";

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================

function showToast(message, type = "success") {
  Toastify({
    text: message,
    duration: 3500,
    gravity: "top",
    position: "right",
    close: true,
    stopOnFocus: true,
    style: {
      background:
        type === "error"
          ? "linear-gradient(to right, #b91c1c, #dc2626)"
          : "linear-gradient(to right, #14532d, #16a34a)",
      borderRadius: "8px",
      fontSize: "14px"
    }
  }).showToast();
}

// ==========================================
// SIGNUP FORM SUBMISSION
// ==========================================

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Get form values
  const fullName = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  // Basic validation
  if (!fullName || !email || !password || !confirmPassword) {
    showToast("Please complete all fields.", "error");
    return;
  }

  // Validate email format
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    showToast("Please enter a valid email address.", "error");
    return;
  }

  // Validate password length
  if (password.length < 6) {
    showToast("Your password must contain at least 8 characters.", "error");
    return;
  }

  // Confirm password match
  if (password !== confirmPassword) {
    showToast("Passwords do not match. Please try again.", "error");
    return;
  }

  // Prevent multiple submissions
  submitBtn.disabled = true;

  const originalButtonText = submitBtn.innerHTML;
  submitBtn.innerHTML = `
    <i class="fa-solid fa-spinner fa-spin"></i>
    Creating Account...
  `;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fullName,
        email,
        password
      })
    });

    // Safely handle the server response
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error ||
        data.message ||
        "Unable to create your account. Please try again."
      );
    }

    // Confirm that the backend returned the expected data
    if (!data.token || !data.user || !data.user._id) {
      throw new Error("Account created, but the server returned incomplete login information. Please contact support.");
    }

    // Save authentication details
    localStorage.setItem("userToken", data.token);
    localStorage.setItem("userId", data.user._id);

    // Save role if returned by the backend
    if (data.user.role) {
      localStorage.setItem("userRole", data.user.role);
    }

    showToast("Account created successfully! Welcome to Royal George Guesthouse.", "success");

    // Redirect newly registered staff to dashboard
    setTimeout(() => {
      window.location.href = "../dashboard/dashboard.html";
    }, 1800);

  } catch (error) {
    console.error("Signup error:", error);

    showToast(error.message || "Something went wrong. Please try again.", "error");

  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalButtonText;
  }
});
