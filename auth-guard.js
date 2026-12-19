
const authBackendURL = "https://rg-backend-iinternal.onrender.com";

async function protectPage(requiredRole) {
    const token = localStorage.getItem("userToken");

    // No login token: return to login page
    if (!token) {
        window.location.replace("/index.html");
        return;
    }

    try {
        const response = await fetch(`${authBackendURL}/api/auth/me`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            localStorage.removeItem("userToken");
            localStorage.removeItem("userId");
            localStorage.removeItem("userRole");

            window.location.replace("/index.html");
            return;
        }

        const data = await response.json();
        const user = data.user;

        if (!user) {
            window.location.replace("/index.html");
            return;
        }

        // Check the required role
        if (requiredRole && user.role !== requiredRole) {
            if (user.role === "admin") {
                window.location.replace("/admin/admin.html");
            } else {
                window.location.replace("/dashboard/dashboard.html");
            }
            return;
        }

    } catch (error) {
        console.error("Page protection error:", error);
        alert("Unable to verify your login. Please try again.");
    }
}