const signupForm = document.getElementById("signup-form");
const submitBtn = document.getElementById("submit-btn");

function showToast(msg, type = "success") {
  Toastify({
    text: msg,
    duration: 3000,
    gravity: "top",
    position: "right",
    close: true,
    style: { background: type === "error" ? "red" : "green" }
  }).showToast();
}

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullName = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  if (!fullName || !email || !password || !confirmPassword) {
    showToast("⚠️ Please fill in all fields.", "error");
    return;
  }

  if (password !== confirmPassword) {
    showToast("❌ Passwords do not match!", "error");
    return;
  }

  submitBtn.disabled = true;
  showToast("⏳ Creating account...", "success");

  try {
    const response = await fetch("https://rg-backend-iinternal.onrender.com/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("userToken", data.token);
      localStorage.setItem("userId", data.user._id);
      showToast("✅ Account created successfully! Redirecting...", "success");
      setTimeout(() => window.location.href = "../dashboard/dashboard.html", 1500);
    } else {
      showToast(data.error || "❌ Signup failed", "error");
    }
  } catch (err) {
    console.error("Signup error:", err);
    showToast("❌ Signup failed: " + err.message, "error");
  } finally {
    submitBtn.disabled = false;
  }
});
