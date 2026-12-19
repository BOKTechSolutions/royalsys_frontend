
 // ========================================
 // ROYAL GEORGE ADMIN DASHBOARD
 // ========================================

const backendURL = "https://rg-backend-iinternal.onrender.com";

// ========================================
// ELEMENTS
// ========================================

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menu-toggle");
const logoutBtn = document.getElementById("logout-btn");
const refreshBtn = document.getElementById("refresh-btn");


// ========================================
// HELPERS
// ========================================

function getToken() {
  return localStorage.getItem("userToken");
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    minimumFractionDigits: 2
  }).format(Number(amount) || 0);
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}


// ========================================
// CURRENT DATE
// ========================================

function displayDate() {
  const dateElement = document.getElementById("current-date");
  const yearElement = document.getElementById("current-year");

  const today = new Date();

  if (dateElement) {
    dateElement.textContent = today.toLocaleDateString("en-GH", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  if (yearElement) {
    yearElement.textContent = today.getFullYear();
  }
}

displayDate();


// ========================================
// MOBILE SIDEBAR
// ========================================

if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("show");
  });

  document.addEventListener("click", (e) => {
    if (
      window.innerWidth <= 768 &&
      sidebar.classList.contains("show") &&
      !sidebar.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {
      sidebar.classList.remove("show");
    }
  });
}


// ========================================
// SIDEBAR ACTIVE LINKS
// ========================================

const menuItems = document.querySelectorAll(".menu-item");

menuItems.forEach(item => {
  item.addEventListener("click", () => {
    menuItems.forEach(link => link.classList.remove("active"));

    item.classList.add("active");

    if (window.innerWidth <= 768 && sidebar) {
      sidebar.classList.remove("show");
    }
  });
});


// ========================================
// LOAD ADMIN PROFILE
// ========================================

async function loadAdminProfile() {
  const token = getToken();

  if (!token) {
    window.location.replace("../index.html");
    return;
  }

  try {
    const response = await fetch(`${backendURL}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error("Unable to verify administrator.");
    }

    const data = await response.json();

    if (!data.user || data.user.role !== "admin") {
      window.location.replace("../index.html");
      return;
    }

    const fullName = data.user.fullName || "Administrator";
    setText("admin-name", fullName);
    updateWelcomeGreeting(fullName);

  } catch (error) {
    console.error("Admin profile error:", error);
  }
}


// ========================================
// LOAD DASHBOARD STATISTICS
// ========================================

async function loadDashboardStats() {
  const token = getToken();

  if (!token) {
    window.location.replace("../index.html");
    return;
  }

  try {
    const response = await fetch(`${backendURL}/api/admin/dashboard`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error("Your session is invalid or you do not have admin access.");
    }

    if (!response.ok) {
      throw new Error("Failed to load dashboard statistics.");
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Dashboard request failed.");
    }

    const stats = data.statistics;

    // Main statistics
    setText("total-bookings", stats.totalBookings ?? 0);
    setText("total-revenue", formatCurrency(stats.totalRevenue));
    setText("pending-bookings", stats.bookedBookings ?? 0);
    setText("total-staff", stats.totalStaff ?? 0);

    // Booking summary
    setText("confirmed-bookings", stats.bookedBookings ?? 0);
    setText("summary-pending", stats.availableBookings ?? 0);
    setText("cancelled-bookings", 0);
    setText("completed-bookings", 0);

    // Recent bookings
    displayRecentBookings(data.recentBookings || []);

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    setText("total-bookings", "--");
    setText("total-revenue", "--");
    setText("pending-bookings", "--");
    setText("total-staff", "--");

    const tableBody = document.getElementById("recent-bookings-body");

    if (tableBody) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6">
            Unable to load bookings. Please refresh.
          </td>
        </tr>
      `;
    }
  }
}


// ========================================
// DISPLAY RECENT BOOKINGS
// ========================================

function displayRecentBookings(bookings) {
  const tableBody = document.getElementById("recent-bookings-body");

  if (!tableBody) return;

  if (!bookings.length) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">No bookings found.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = bookings.map(booking => {
    const arrivalDate = booking.arrivalDate
      ? new Date(booking.arrivalDate).toLocaleDateString("en-GH")
      : "N/A";

    const status = booking.status || "unknown";

    const statusClass = status === "booked"
      ? "confirmed"
      : "pending";

    return `
      <tr>
        <td>${escapeHTML(booking.clientName || "N/A")}</td>
        <td>${escapeHTML(booking.phoneNumber || "N/A")}</td>
        <td>${escapeHTML(booking.roomBooked || "N/A")}</td>
        <td>${arrivalDate}</td>
        <td>${formatCurrency(booking.amountPaid)}</td>
        <td>
          <span class="status ${statusClass}">
            ${escapeHTML(status)}
          </span>
        </td>
      </tr>
    `;
  }).join("");
}

 // ========================================
// LOAD ALL BOOKINGS
// ========================================

let allBookings = [];

async function loadAllBookings() {
  const token = getToken();
  const tableBody = document.getElementById("all-bookings-body");

  if (!token || !tableBody) return;

  tableBody.innerHTML = `
    <tr>
      <td colspan="7" class="empty-state">Loading bookings...</td>
    </tr>
  `;

  try {
    const response = await fetch(
      `${backendURL}/api/admin/bookings`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Unable to load bookings.");
    }

    allBookings = data.bookings || [];

    setText("booking-menu-count", allBookings.length);

    filterBookings();

  } catch (error) {
    console.error("Load all bookings error:", error);

    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Unable to load bookings. Please try again.
        </td>
      </tr>
    `;

    setText("booking-results-count", "Unable to load bookings");
  }
}


// ========================================
// FILTER BOOKINGS
// ========================================

function filterBookings() {
  const searchInput = document.getElementById("booking-search");
  const statusFilter = document.getElementById("booking-status-filter");

  const searchTerm = searchInput?.value.trim().toLowerCase() || "";
  const selectedStatus = statusFilter?.value || "all";

  const filteredBookings = allBookings.filter(booking => {
    const guestName = (booking.clientName || "").toLowerCase();
    const phone = (booking.phoneNumber || "").toLowerCase();

    const matchesSearch =
      guestName.includes(searchTerm) ||
      phone.includes(searchTerm);

    const matchesStatus =
      selectedStatus === "all" ||
      booking.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  displayAllBookings(filteredBookings);
}


// ========================================
// DISPLAY ALL BOOKINGS
// ========================================

function displayAllBookings(bookings) {
  const tableBody = document.getElementById("all-bookings-body");

  if (!tableBody) return;

  setText(
    "booking-results-count",
    `Showing ${bookings.length} of ${allBookings.length} bookings`
  );

  if (!bookings.length) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          No matching bookings found.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = bookings.map(booking => {
    const arrival = booking.arrivalDate
      ? new Date(booking.arrivalDate).toLocaleDateString("en-GH")
      : "N/A";

    const departure = booking.departureDate
      ? new Date(booking.departureDate).toLocaleDateString("en-GH")
      : "N/A";

    const status = booking.status || "unknown";

    const statusClass = status === "booked"
      ? "confirmed"
      : "pending";

    return `
      <tr>
        <td>${escapeHTML(booking.clientName || "N/A")}</td>
        <td>${escapeHTML(booking.phoneNumber || "N/A")}</td>
        <td>${escapeHTML(booking.roomBooked || "N/A")}</td>
        <td>${arrival}</td>
        <td>${departure}</td>
        <td>${formatCurrency(booking.amountPaid)}</td>
        <td>
          <span class="status ${statusClass}">
            ${escapeHTML(status)}
          </span>
        </td>
      </tr>
    `;
  }).join("");
}


// ========================================
// BOOKING SEARCH AND FILTER EVENTS
// ========================================

const bookingSearch = document.getElementById("booking-search");
const bookingStatusFilter = document.getElementById("booking-status-filter");
const refreshBookingsBtn = document.getElementById("refresh-bookings-btn");

if (bookingSearch) {
  bookingSearch.addEventListener("input", filterBookings);
}

if (bookingStatusFilter) {
  bookingStatusFilter.addEventListener("change", filterBookings);
}

if (refreshBookingsBtn) {
  refreshBookingsBtn.addEventListener("click", async () => {
    refreshBookingsBtn.disabled = true;

    await loadAllBookings();

    refreshBookingsBtn.disabled = false;
  });
}


// ========================================
// SAFE HTML OUTPUT
// ========================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}


// ========================================
// REFRESH DASHBOARD
// ========================================

if (refreshBtn) {
  refreshBtn.addEventListener("click", async () => {
    const icon = refreshBtn.querySelector("i");

    if (icon) icon.classList.add("fa-spin");

    refreshBtn.disabled = true;

    await loadDashboardStats();

    if (icon) icon.classList.remove("fa-spin");

    refreshBtn.disabled = false;
  });
}


// ========================================
// LOGOUT
// ========================================

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    const confirmLogout = confirm(
      "Are you sure you want to sign out?"
    );

    if (!confirmLogout) return;

    localStorage.removeItem("userToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");

    sessionStorage.clear();

    window.location.replace("../index.html");
  });
}


// ========================================
// INITIALIZE DASHBOARD
// ========================================

async function initializeDashboard() {
  const isAdmin = await loadAdminProfile();

  if (isAdmin) {
    await Promise.all([
      loadDashboardStats(),
      loadAllBookings()
    ]);
  }
}

initializeDashboard();

// ========================================
// DYNAMIC WELCOME GREETING
// ========================================

function updateWelcomeGreeting(fullName = "Administrator") {
  const hour = new Date().getHours();

  let greeting;

  if (hour >= 5 && hour < 12) {
    greeting = "Good morning";
  } else if (hour >= 12 && hour < 17) {
    greeting = "Good afternoon";
  } else {
    greeting = "Good evening";
  }

  setText("welcome-message", `${greeting}, ${fullName} 👋`);
}