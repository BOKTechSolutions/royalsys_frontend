// ===== CONFIGURATION =====
const backendURL = "https://rg-backend-iinternal.onrender.com";
const userId = localStorage.getItem("userId");

// Redirect if not logged in
if (!userId) {
  window.location.href = "/index.html";
}

// ===== LOAD USER DATA =====
window.addEventListener("DOMContentLoaded", async () => {
  try {
    const res = await fetch(`${backendURL}/api/user/${userId}`);
    fetch(`${backendURL}/api/user/upload-profile-image`)
    const data = await res.json();

    if (data.success) {
      const user = data.user;
      document.getElementById("fullName").value = user.fullName || "";
      document.getElementById("email").value = user.email || "";
      document.getElementById("phone").value = user.phone || "";
      document.getElementById("profileImage").src =
        user.profileImage || "/images/img.jpg";
      document.getElementById("toggle2FA").checked = user.twoFactorEnabled;
      document.getElementById("2faStatus").textContent = user.twoFactorEnabled
        ? "Enabled"
        : "Disabled";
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

uploadInput.addEventListener("change", async function (e) {
  const file = e.target.files[0];
  if (!file) return;

  // === Show preview immediately ===
  const reader = new FileReader();
  reader.onload = function (event) {
    profileImage.src = event.target.result;
  };
  reader.readAsDataURL(file);

  // === Upload to backend (Cloudinary integration) ===
  const formData = new FormData();
  formData.append("profileImage", file);
  formData.append("userId", userId);

  // Show uploading status
  const originalText = uploadInput.nextElementSibling.innerText;
  uploadInput.nextElementSibling.innerText = "Uploading...";
  uploadInput.disabled = true;

  try {
    const res = await fetch(`${backendURL}/api/user/upload-profile-image`, {
      method: "POST",
      body: formData,
    });

    // Check for valid JSON response
    const text = await res.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON from server:\n" + text);
    }

    if (result.success) {
      // Use the Cloudinary image URL returned from backend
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
    // Restore button state
    uploadInput.nextElementSibling.innerText = originalText;
    uploadInput.disabled = false;
  }
});


function logout() {
  // clear anything you use for auth
  localStorage.removeItem("userId");
  localStorage.removeItem("token"); // if you store token
  sessionStorage.clear(); // optional

  // go back to login page (adjust path if needed)
  window.location.href = "/frontend/index.html";
}
