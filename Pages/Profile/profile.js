// ===== CONFIGURATION =====
const backendURL = "https://rg-backend-iinternal.onrender.com";
const userId = localStorage.getItem("userId");
const token = localStorage.getItem("userToken");



// ======================================
// TOASTIFY NOTIFICATIONS
// ======================================

function showToast(message, type = "success") {
  const styles = {
    success: {
      background: "linear-gradient(to right, #16a34a, #15803d)"
    },
    error: {
      background: "linear-gradient(to right, #dc2626, #b91c1c)"
    },
    warning: {
      background: "linear-gradient(to right, #f59e0b, #d97706)"
    },
    info: {
      background: "linear-gradient(to right, #2563eb, #1d4ed8)"
    }
  };

  if (typeof Toastify === "undefined") {
    console.error("Toastify library has not loaded.");
    return;
  }

  Toastify({
    text: message,
    duration: 3500,
    gravity: "top",
    position: "right",
    stopOnFocus: true,
    close: true,
    style: styles[type] || styles.info
  }).showToast();
}


// Redirect if not logged in
if (!userId || !token) {
  window.location.href = "/frontend/index.html";
}

// ===== LOAD USER DATA =====
window.addEventListener("DOMContentLoaded", async () => {
  try {
    const res = await fetch(`${backendURL}/api/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const t = await res.text();
      console.error("Load user failed:", res.status, t);
      return;
    }

    const data = await res.json(); // ✅ you were missing this

    if (data.success) {
      const user = data.user;
      document.getElementById("fullName").value = user.fullName || "";
      document.getElementById("email").value = user.email || "";
      document.getElementById("phone").value = user.phone || "";
      document.getElementById("profileImage").src = user.profileImage || "/images/img.jpg";
      document.getElementById("toggle2FA").checked = !!user.twoFactorEnabled;
      document.getElementById("2faStatus").textContent = user.twoFactorEnabled ? "Enabled" : "Disabled";
    } else {
      console.warn("Failed to load user:", data.message);
    }
  } catch (err) {
    console.error("Error loading user data:", err);
  }
});
 


// ===== UPDATE PROFILE INFORMATION =====
const updateProfileForm = document.getElementById("updateProfileForm");

if (updateProfileForm) {
  updateProfileForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!fullName || !email) {
      showToast("Please provide your full name and email.", "warning");;
      return;
    }

    const submitButton = updateProfileForm.querySelector(
      'button[type="submit"]'
    );

    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {
      const res = await fetch(`${backendURL}/api/user/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update profile.");
      }

      // Update local display using the saved response
      if (data.user) {
        document.getElementById("fullName").value =
          data.user.fullName || fullName;

        document.getElementById("email").value =
          data.user.email || email;

        document.getElementById("phone").value =
          data.user.phone || phone;
      }
      
      showToast("Profile updated successfully!", "success");

    } catch (error) {
      console.error("Profile update error:", error);
      showToast(error.message || "Unable to update profile.", "error");

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  });
}



// ===== IMAGE PREVIEW + UPLOAD =====
const uploadInput = document.getElementById("uploadImage");
const profileImage = document.getElementById("profileImage");

if (uploadInput && profileImage) {
  uploadInput.addEventListener("change", async function (e) {
    const file = e.target.files[0];
    if (!file) return;

    // Preview immediately
    const reader = new FileReader();
    reader.onload = function (event) {
      profileImage.src = event.target.result;
    };
    reader.readAsDataURL(file);

    // Prepare upload
    const formData = new FormData();
    formData.append("profileImage", file);
    formData.append("userId", userId);

    const labelEl = uploadInput.nextElementSibling; // only works if your label is next sibling
    const originalText = labelEl ? labelEl.innerText : "";
    if (labelEl) labelEl.innerText = "Uploading...";
    uploadInput.disabled = true;

    try {
      const res = await fetch(`${backendURL}/api/user/upload-profile-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);

      const result = JSON.parse(text);

      if (result.success) {
        profileImage.src = result.imageUrl;
        showToast("Profile picture updated successfully!", "success");
      } else {
        showToast("Image upload failed. Please try again.", "error");
        console.error("Upload failed:", result.message);
      }
    } catch (error) {
      console.error("Image upload error:", error);
      showToast("An error occurred while uploading your image.", "error");
    } finally {
      if (labelEl) labelEl.innerText = originalText;
      uploadInput.disabled = false;
    }
  });
} else {
  console.warn("uploadImage or profileImage element not found.");
}


// ===== LOGOUT =====
function logout() {

    // Clear authentication information
    localStorage.removeItem("userId");
    localStorage.removeItem("userToken");
    localStorage.removeItem("token");

    // Clear session storage
    sessionStorage.clear();

    // Redirect to login page
    window.location.href = "../../index.html";
}


// ===== CHANGE PASSWORD =====
const changePasswordForm = document.getElementById("changePasswordForm");

if (changePasswordForm) {
  changePasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value.trim();
    const newPassword = document.getElementById("newPassword").value.trim();
    const confirmPassword = document.getElementById("confirmPassword").value.trim();

    // basic validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("Please fill all password fields.", "warning");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Your new passwords do not match.", "warning");
      return;
    }

    if (newPassword.length < 6) {
      showToast("Password must contain at least 6 characters.", "warning");
      return;
    }

    try {
      // ✅ IMPORTANT: change this URL to your real backend route
      const res = await fetch(`${backendURL}/api/user/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          currentPassword,
          newPassword,
        }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Backend did not return JSON: ${text}`);
      }

      if (!res.ok || !data.success) {
        showToast(data.message || "Password change failed.", "error");
        console.error("Change password failed:", res.status, data);
        return;
      }


      showToast("Password changed successfully!", "success");
      changePasswordForm.reset();
    } catch (err) {
      console.error("Change password error:", err);
      showToast("An error occurred while changing your password.", "error");
    }
  });
} else {
  console.warn("changePasswordForm element not found.");
}


