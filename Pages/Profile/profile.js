
// ======================================
// CONFIGURATION
// ======================================

const backendURL = "https://rg-backend-iinternal.onrender.com";
const userId = localStorage.getItem("userId");
const token = localStorage.getItem("userToken");

// ======================================
// TOASTIFY NOTIFICATIONS
// ======================================

function showToast(message, type = "success") {
  const styles = {
    success: {
      background: "linear-gradient(to right, #16a34a, #15803d)",
    },
    error: {
      background: "linear-gradient(to right, #dc2626, #b91c1c)",
    },
    warning: {
      background: "linear-gradient(to right, #f59e0b, #d97706)",
    },
    info: {
      background: "linear-gradient(to right, #2563eb, #1d4ed8)",
    },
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
    style: styles[type] || styles.info,
  }).showToast();
}

// ======================================
// AUTHENTICATION CHECK
// ======================================

if (!userId || !token) {
  window.location.href = "/frontend/index.html";
}

// ======================================
// ACCOUNT OVERVIEW ELEMENTS
// ======================================

const overviewProfileImage = document.getElementById("overviewProfileImage");
const overviewFullName = document.getElementById("overviewFullName");
const overviewEmail = document.getElementById("overviewEmail");
const overviewRole = document.getElementById("overviewRole");
const accountStatus = document.getElementById("accountStatus");

// ======================================
// LOAD USER DATA
// ======================================

window.addEventListener("DOMContentLoaded", async () => {
  if (!userId || !token) return;

  try {
    const res = await fetch(`${backendURL}/api/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Load user failed:", res.status, errorText);
      showToast("Unable to load your profile.", "error");
      return;
    }

    const data = await res.json();

    if (!data.success || !data.user) {
      console.warn("Failed to load user:", data.message);
      return;
    }

    const user = data.user;

    // ==================================
    // BACK TO DASHBOARD LINK
    // ==================================

    const backToDashboard = document.getElementById("backToDashboard");

    if (backToDashboard) {
      backToDashboard.href =
        user.role === "admin"
          ? "../../admin/admin.html"
          : "../../dashboard/dashboard.html";
    }

    // ==================================
    // ACCOUNT OVERVIEW
    // ==================================

    const imageUrl = user.profileImage || "/images/img.jpg";

    if (overviewProfileImage) {
      overviewProfileImage.src = imageUrl;
    }

    if (overviewFullName) {
      overviewFullName.textContent = user.fullName || "Not provided";
    }

    if (overviewEmail) {
      overviewEmail.textContent = user.email || "Not provided";
    }

    if (overviewRole) {
      overviewRole.textContent =
        user.role === "admin"
          ? "Administrator"
          : user.role === "staff"
            ? "Staff"
            : "Unknown";
    }

    // Active here means the authenticated profile was successfully loaded.
    // This does not verify a separate database account-status field.
    if (accountStatus) {
      accountStatus.textContent = "Active";
    }

    // ==================================
    // PROFILE EDITING FIELDS
    // ==================================

    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");

    if (fullNameInput) {
      fullNameInput.value = user.fullName || "";
    }

    if (emailInput) {
      emailInput.value = user.email || "";
    }

    if (phoneInput) {
      phoneInput.value = user.phone || "";
    }

    // ==================================
    // TWO-FACTOR AUTHENTICATION DISPLAY
    // ==================================

    const toggle2FA = document.getElementById("toggle2FA");
    const twoFAStatus = document.getElementById("2faStatus");

    if (toggle2FA) {
      toggle2FA.checked = !!user.twoFactorEnabled;
    }

    if (twoFAStatus) {
      twoFAStatus.textContent = user.twoFactorEnabled
        ? "Enabled"
        : "Disabled";
    }

  } catch (error) {
    console.error("Error loading user data:", error);
    showToast("An error occurred while loading your profile.", "error");
  }
});

// ======================================
// UPDATE PROFILE INFORMATION
// ======================================

const updateProfileForm = document.getElementById("updateProfileForm");

if (updateProfileForm) {
  updateProfileForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!fullName || !email) {
      showToast("Please provide your full name and email.", "warning");
      return;
    }

    const submitButton = updateProfileForm.querySelector(
      'button[type="submit"]'
    );

    const originalText = submitButton
      ? submitButton.textContent
      : "Save Changes";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Saving...";
    }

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

      const updatedUser = data.user || {};

      // Update the editable fields
      document.getElementById("fullName").value =
        updatedUser.fullName || fullName;

      document.getElementById("email").value =
        updatedUser.email || email;

      document.getElementById("phone").value =
        updatedUser.phone || phone;

      // Update Account Overview immediately
      if (overviewFullName) {
        overviewFullName.textContent =
          updatedUser.fullName || fullName;
      }

      if (overviewEmail) {
        overviewEmail.textContent =
          updatedUser.email || email;
      }

      showToast("Profile updated successfully!", "success");

    } catch (error) {
      console.error("Profile update error:", error);
      showToast(error.message || "Unable to update profile.", "error");

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
      }
    }
  });
}

// ======================================
// PROFILE IMAGE PREVIEW AND UPLOAD
// ======================================

const uploadInput = document.getElementById("uploadImage");

if (uploadInput && overviewProfileImage) {

  uploadInput.addEventListener("change", async function (e) {

    const file = e.target.files[0];

    if (!file) return;

    // Validate image type
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image.", "warning");
      uploadInput.value = "";
      return;
    }

    // Validate image size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size must not exceed 5MB.", "warning");
      uploadInput.value = "";
      return;
    }

    const previousImage = overviewProfileImage.src;

    // Preview image
    const reader = new FileReader();

    reader.onload = function (event) {
      overviewProfileImage.src = event.target.result;
    };

    reader.readAsDataURL(file);

    // Prepare upload
    const formData = new FormData();
    formData.append("profileImage", file);
    formData.append("userId", userId);

    const uploadLabel = document.querySelector(
      '.profile-picture-upload .upload-btn'
    );

    const originalText = uploadLabel
      ? uploadLabel.innerHTML
      : "";

    if (uploadLabel) {
      uploadLabel.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
    }

    uploadInput.disabled = true;

    try {
      const res = await fetch(
        `${backendURL}/api/user/upload-profile-image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message || "Image upload failed."
        );
      }

      if (!result.imageUrl) {
        throw new Error("The server did not return an image URL.");
      }

      // Update Account Overview with saved image
      overviewProfileImage.src = result.imageUrl;

      showToast(
        "Profile picture updated successfully!",
        "success"
      );

    } catch (error) {
      console.error("Image upload error:", error);

      // Restore previous image if upload fails
      overviewProfileImage.src = previousImage;

      showToast(
        error.message || "Unable to upload your image.",
        "error"
      );

    } finally {
      if (uploadLabel) {
        uploadLabel.innerHTML = originalText;
      }

      uploadInput.disabled = false;
      uploadInput.value = "";
    }
  });

} else {
  console.warn(
    "uploadImage or overviewProfileImage element not found."
  );
}

// ======================================
// LOGOUT
// ======================================

function logout() {
  localStorage.removeItem("userId");
  localStorage.removeItem("userToken");
  localStorage.removeItem("token");

  sessionStorage.clear();

  window.location.href = "../../index.html";
}

// ======================================
// CHANGE PASSWORD
// ======================================

const changePasswordForm = document.getElementById("changePasswordForm");

if (changePasswordForm) {

  changePasswordForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const currentPassword = document
      .getElementById("currentPassword").value.trim();

    const newPassword = document
      .getElementById("newPassword").value.trim();

    const confirmPassword = document
      .getElementById("confirmPassword").value.trim();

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

    const submitButton = changePasswordForm.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Updating...";
    }

    try {
      const res = await fetch(
        `${backendURL}/api/user/change-password`,
        {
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
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Password change failed."
        );
      }

      showToast("Password changed successfully!", "success");
      changePasswordForm.reset();

    } catch (error) {
      console.error("Change password error:", error);

      showToast(
        error.message || "An error occurred while changing your password.",
        "error"
      );

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Change Password";
      }
    }
  });

} else {
  console.warn("changePasswordForm element not found.");
}