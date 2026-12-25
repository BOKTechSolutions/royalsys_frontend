
// ==========================================
// ROYAL GEORGE GUESTHOUSE
// FORGOT PASSWORD
// ==========================================

const forgotPasswordForm = document.getElementById("forgotPasswordForm");
const submitBtn = document.getElementById("submit-btn");

function showToast(message, type = "success") {
    Toastify({
        text: message,
        duration: 4000,
        gravity: "top",
        position: "right",
        close: true,
        style: {
            background: type === "error"
                ? "linear-gradient(to right, #b91c1c, #dc2626)"
                : "linear-gradient(to right, #14532d, #16a34a)",
            borderRadius: "8px"
        }
    }).showToast();
}

forgotPasswordForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
        showToast("Please enter your registered account email.", "error");
        return;
    }

    const originalButtonText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Processing...
    `;

    try {
        const response = await fetch("server/forgot_password.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({ email })
        });

        const data = (await response.text()).trim();

        if (!response.ok) {
            throw new Error("The server could not process your request.");
        }

        if (data === "success") {
            showToast(
                "Your request was received. Please contact the administrator for password assistance."
            );
        } else if (data === "not_found") {
            showToast("No account was found with that email address.", "error");
        } else {
            showToast("Unable to process your request. Please contact support.", "error");
        }

    } catch (error) {
        console.error("Password recovery error:", error);
        showToast("A connection error occurred. Please try again.", "error");

    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalButtonText;
    }
});
