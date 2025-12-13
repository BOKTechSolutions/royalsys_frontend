document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.getElementById("signup-form");
    const submitBtn = document.getElementById("submit-btn");
    const messageBox = document.getElementById("message-box");

    function showMessage(message, type) {
        messageBox.innerHTML = message;
        messageBox.className = type;

        setTimeout(() => {
            messageBox.innerHTML = "";
            messageBox.className = "";
        }, 3000);
    }

    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fullName = document.getElementById("full-name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        if (!fullName || !email || !password || !confirmPassword) {
            showMessage("⚠️ Please fill in all fields.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("❌ Passwords do not match!", "error");
            return;
        }

        submitBtn.disabled = true;
        showMessage("⏳ Creating account...", "loading");

        try {
            const response = await fetch("https://rg-backend-qp5h.onrender.com/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName, email, password })
            });

            const result = await response.json();
            console.log(result);

            if (response.ok) {
                showMessage("✅ Account created successfully!", "success");
                localStorage.setItem("userToken", result.token);
                localStorage.setItem("userId", result.user._id);

                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = "/dashboard/dashboard.html";
                }, 1500);
            } else {
                showMessage(result.error || "❌ Error creating account.", "error");
            }

        } catch (error) {
            showMessage("❌ Error: " + error.message, "error");
        } finally {
            submitBtn.disabled = false;
        }
    });
});
