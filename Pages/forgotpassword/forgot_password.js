document.getElementById('forgotPasswordForm')?.addEventListener('submit', function(event) {
    event.preventDefault();
    let email = document.getElementById('email').value.trim();

    fetch('server/forgot_password.php', {
        method: 'POST',
        body: new URLSearchParams({ email }),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    .then(response => response.text())
    .then(data => {
        if (data.trim() === "success") {
            alert("A password reset link has been sent to your email.");
        } else if (data.trim() === "not_found") {
            alert("Email not found.");
        } else {
            alert("An error occurred.");
        }
    })
    .catch(error => console.error("Error:", error));
});


