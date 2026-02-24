// ===== CONFIGURATION =====
const backendURL = "https://rg-backend-iinternal.onrender.com";
const userId = localStorage.getItem("userId");
const token = localStorage.getItem("userToken");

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
        alert("✅ Profile image updated successfully!");
      } else {
        alert("❌ Image upload failed. Please try again.");
        console.error("Upload failed:", result.message);
      }
    } catch (error) {
      console.error("Image upload error:", error);
      alert("An error occurred while uploading your image.");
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
  localStorage.removeItem("userId");
  localStorage.removeItem("userToken");
  sessionStorage.clear();
  window.location.href = "/frontend/index.html";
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
      alert("Please fill all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match.");
      return;
    }

    if (newPassword.length < 6) {
      alert("New password should be at least 6 characters.");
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
        alert(data.message || "❌ Password change failed.");
        console.error("Change password failed:", res.status, data);
        return;
      }

      alert("✅ Password changed successfully!");
      changePasswordForm.reset();
    } catch (err) {
      console.error("Change password error:", err);
      alert("An error occurred while changing password.");
    }
  });
} else {
  console.warn("changePasswordForm element not found.");
}


