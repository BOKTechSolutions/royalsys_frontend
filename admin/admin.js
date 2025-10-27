// Toggle Profile Popup
function toggleProfilePopup() {
    const popup = document.getElementById('profilePopup');
    popup.style.display = popup.style.display === "block" ? "none" : "block";
}

// Sign Out Function
function logout() {
    localStorage.removeItem('userToken');
    window.location.href = '/index.html';
}

// Show Dynamic Content Based on Menu Selection
function showSection(section) {
    const dynamicContent = document.getElementById('dynamicContent');

    switch (section) {
        case 'booking':
            dynamicContent.innerHTML = "<h3>Manage Room Bookings</h3>";
            getBookings(); // Fetch bookings when "booking" is clicked
            break;
        case 'food':
            dynamicContent.innerHTML = "<h3>Manage Food Orders</h3>";
            break;
        case 'drinks':
            dynamicContent.innerHTML = "<h3>Manage Drinks Orders</h3>";
            break;
        case 'shop':
            dynamicContent.innerHTML = "<h3>Manage Shop Items</h3>";
            break;
        case 'expenses':
            dynamicContent.innerHTML = "<h3>Manage Expenses</h3>";
            break;
        case 'history':
            dynamicContent.innerHTML = "<h3>View Transaction History</h3>";
            break;
        case 'rooms':
            dynamicContent.innerHTML = "<h3>Manage Rooms</h3>";
            break;
        default:
            dynamicContent.innerHTML = "<h3>Welcome! Select a menu item to begin.</h3>";
            break;
    }
}

// Show Notification
function showNotification(message) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.remove('hidden');
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 5000);
}



document.addEventListener('DOMContentLoaded', function () {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');

    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
});

async function getBookings() {
    const token = localStorage.getItem('userToken');
    if (!token) {
        showNotification('You must be logged in to view bookings.');
        return;
    }

    try {
        const response = await fetch('https://rg-backend-pllp.onrender.com/api/bookings', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 401) {
            showNotification('Session expired. Please log in again.');
            // window.location.href = '/login.html';
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to fetch bookings");
        }

        const bookings = await response.json();
        displayBookings(bookings);

    } catch (error) {
        console.error('Error:', error);
        showNotification('Unable to fetch bookings. Please try again later.');
    }
}
