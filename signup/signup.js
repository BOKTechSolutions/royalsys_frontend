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
        }, 3000); // Message clears after 3 seconds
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
            const response = await fetch("https://rg-backend-pllp.onrender.com/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ fullName, email, password }) // Send fullName along with email and password
            });

            const result = await response.json();
            console.log(result);

            if (response.ok) {
                showMessage("✅ Account created successfully!", "success");

                localStorage.setItem("token", result.token);
                window.location.href = "/index.html";
            } else {
                showMessage(result.message || "❌ Error creating account.", "error");
            }

        } catch (error) {
            showMessage("❌ Error: " + error.message, "error");
        } finally {
            submitBtn.disabled = false;
        }
    });
});
