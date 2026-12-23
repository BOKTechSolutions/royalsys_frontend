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

const allBookingsBody = document.getElementById("all-bookings-body");
const bookingSearch = document.getElementById("booking-search");
const bookingStatusFilter = document.getElementById("booking-status-filter");
const refreshBookingsBtn = document.getElementById("refresh-bookings-btn");
const dailyActivityList = document.getElementById("daily-activity-list");


// ========================================
// ACTIVITY HISTORY ELEMENTS
// ========================================

const activityHistoryList = document.getElementById("activity-history-list");
const activityHistoryCount = document.getElementById("activity-history-count");
const activityHistoryPagination = document.getElementById("activity-history-pagination");

const activitySearch = document.getElementById("activity-search");
const activityDateFrom = document.getElementById("activity-date-from");
const activityDateTo = document.getElementById("activity-date-to");
const activityTypeFilter = document.getElementById("activity-type-filter");
const activityStaffFilter = document.getElementById("activity-staff-filter");

const applyActivityFiltersBtn = document.getElementById("apply-activity-filters");
const clearActivityFiltersBtn = document.getElementById("clear-activity-filters");
const refreshActivityHistoryBtn = document.getElementById("refresh-activity-history");



// ========================================
// ACTIVITY HISTORY STATE
// ========================================

let activityCurrentPage = 1;
const activityPageLimit = 10;
let activitySearchTimer = null;


// Store all bookings retrieved from the backend
// ========================================
// BOOKING PAGINATION STATE
// ========================================

let allBookings = [];

let currentBookingPage = 1;
const bookingsPerPage = 10;

let totalBookingPages = 1;
let totalBookingRecords = 0;

let bookingSearchTimer = null;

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
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

function formatDisplayDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateForInput(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}





// ========================================
// DAILY ACTIVITY
// ========================================

function formatActivityDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Accra"
  }).format(date);
}


// ========================================
// DISPLAY DAILY ACTIVITIES
// ========================================

function displayDailyActivities(activities) {
  if (!dailyActivityList) return;

  if (!Array.isArray(activities) || activities.length === 0) {
    dailyActivityList.innerHTML = `
      <div class="activity-empty">
        <i class="fa-solid fa-clock"></i>
        <p>No activities recorded today.</p>
        <span>Staff activities will appear here as they happen.</span>
      </div>
    `;
    return;
  }

  const activityTypes = {
    booking_created: {
      title: "New Booking",
      icon: "fa-calendar-plus",
      className: "booking"
    },

    payment_received: {
      title: "Payment Received",
      icon: "fa-money-bill-wave",
      className: "payment"
    },

    booking_updated: {
      title: "Booking Updated",
      icon: "fa-pen-to-square",
      className: "update"
    }
  };

  dailyActivityList.innerHTML = activities.map(activity => {
    const type = activityTypes[activity.action] || {
      title: "Activity",
      icon: "fa-clock",
      className: "default"
    };

    const staffName =
      activity.performedBy?.fullName || "Unknown user";

    const staffRole =
      activity.performedBy?.role || "Staff";

    const description = activity.description || "Activity recorded.";

    const paymentDetails =
      activity.action === "payment_received"
        ? `
          <div class="activity-payment-details">
            <strong>${formatCurrency(activity.amount)}</strong>
            <span>${escapeHTML(activity.paymentMethod || "Unknown method")}</span>
          </div>
        `
        : "";

    return `
      <div class="activity-item">

        <div class="activity-icon ${type.className}">
          <i class="fa-solid ${type.icon}"></i>
        </div>

        <div class="activity-content">

          <div class="activity-heading">
            <strong>${type.title}</strong>
            <span class="activity-time">
              ${escapeHTML(formatActivityDate(activity.createdAt))}
            </span>
          </div>

          <p>${escapeHTML(description)}</p>

          ${paymentDetails}

          <span class="activity-user">
            <i class="fa-solid fa-user"></i>
            ${escapeHTML(staffName)}
            <span class="activity-role">${escapeHTML(staffRole)}</span>
          </span>

        </div>

      </div>
    `;
  }).join("");
}


// ========================================
// LOAD DAILY ACTIVITIES FROM BACKEND
// ========================================

async function loadDailyActivity() {
  if (!dailyActivityList) return;

  const token = getToken();

  if (!token) {
    dailyActivityList.innerHTML = `
      <div class="activity-error">
        Unable to load activities. Please log in again.
      </div>
    `;
    return;
  }

  dailyActivityList.innerHTML = `
    <div class="activity-loading">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading daily activities...</p>
    </div>
  `;

  try {
    const response = await fetch(
      `${backendURL}/api/admin/activities?limit=10`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.status === 401 || response.status === 403) {
      throw new Error("Your session has expired or access was denied.");
    }

    if (!response.ok) {
      throw new Error(`Activity request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Unable to load activities.");
    }

    displayDailyActivities(data.activities || []);

  } catch (error) {
    console.error("Daily activity loading error:", error);

    dailyActivityList.innerHTML = `
      <div class="activity-error">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <p>Unable to load daily activities.</p>
        <span>Please try refreshing the dashboard.</span>
      </div>
    `;
  }
}



// ========================================
// LOAD ACTIVITY HISTORY
// ========================================

async function loadActivityHistory(page = 1) {
  if (!activityHistoryList) return;

  activityCurrentPage = page;

  activityHistoryList.innerHTML = `
    <div class="activity-loading">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading activity history...</p>
    </div>
  `;

  try {
    const token = getToken();

    if (!token) {
      throw new Error("Authentication token not found. Please log in again.");
    }

    const params = new URLSearchParams({
      page: activityCurrentPage,
      limit: activityPageLimit,
      search: activitySearch?.value.trim() || "",
      type: activityTypeFilter?.value || "all",
      staff: activityStaffFilter?.value || "all",
      from: activityDateFrom?.value || "",
      to: activityDateTo?.value || ""
    });

    const response = await fetch(
      `${backendURL}/api/admin/activities/history?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load activity history.");
    }

    displayActivityHistory(data.activities || []);
    displayActivityHistoryPagination(data.pagination);
    populateActivityStaffFilter(data.staffOptions || []);

    if (activityHistoryCount) {
      const total = data.pagination?.totalRecords || 0;

      activityHistoryCount.textContent =
        `${total} ${total === 1 ? "activity record" : "activity records"} found`;
    }

  } catch (error) {
    console.error("Activity history loading error:", error);

    activityHistoryList.innerHTML = `
      <div class="activity-error">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <p>${escapeHTML(error.message)}</p>
      </div>
    `;

    if (activityHistoryCount) {
      activityHistoryCount.textContent = "Unable to load activity records.";
    }
  }
}


// ========================================
// POPULATE ACTIVITY STAFF FILTER
// ========================================

function populateActivityStaffFilter(staffOptions) {
  if (!activityStaffFilter) return;

  const selectedStaff = activityStaffFilter.value || "all";

  activityStaffFilter.innerHTML = `
    <option value="all">All Staff</option>
  `;

  staffOptions.forEach((staff) => {
    if (!staff._id) return;

    const option = document.createElement("option");

    option.value = staff._id;
    option.textContent = staff.fullName || "Unnamed Staff";

    activityStaffFilter.appendChild(option);
  });

  // Preserve the selected staff member if still available
  if (
    [...activityStaffFilter.options].some(
      option => option.value === selectedStaff
    )
  ) {
    activityStaffFilter.value = selectedStaff;
  }
}



// ========================================
// ACTIVITY HISTORY PAGINATION
// ========================================

function displayActivityHistoryPagination(pagination) {
  if (!activityHistoryPagination) return;

  const currentPage = pagination?.currentPage || 1;
  const totalPages = pagination?.totalPages || 0;
  const totalRecords = pagination?.totalRecords || 0;

  if (totalPages <= 1) {
    activityHistoryPagination.innerHTML = "";
    return;
  }

  activityHistoryPagination.innerHTML = `
    <div class="pagination-info">
      Showing page ${currentPage} of ${totalPages}
      (${totalRecords} records)
    </div>

    <div class="pagination-buttons">
      <button
        type="button"
        class="secondary-btn"
        id="activity-prev-page"
        ${currentPage <= 1 ? "disabled" : ""}
      >
        <i class="fa-solid fa-chevron-left"></i>
        Previous
      </button>

      <button
        type="button"
        class="secondary-btn"
        id="activity-next-page"
        ${currentPage >= totalPages ? "disabled" : ""}
      >
        Next
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    </div>
  `;

  document
    .getElementById("activity-prev-page")
    ?.addEventListener("click", () => {
      if (activityCurrentPage > 1) {
        loadActivityHistory(activityCurrentPage - 1);
      }
    });

  document
    .getElementById("activity-next-page")
    ?.addEventListener("click", () => {
      if (activityCurrentPage < totalPages) {
        loadActivityHistory(activityCurrentPage + 1);
      }
    });
}




// ========================================
// ACTIVITY HISTORY EVENT LISTENERS
// ========================================

// Apply filters
applyActivityFiltersBtn?.addEventListener("click", () => {
  loadActivityHistory(1);
});

// Refresh activity history
refreshActivityHistoryBtn?.addEventListener("click", () => {
  loadActivityHistory(activityCurrentPage);
});

// Clear filters
clearActivityFiltersBtn?.addEventListener("click", () => {
  if (activitySearch) activitySearch.value = "";
  if (activityDateFrom) activityDateFrom.value = "";
  if (activityDateTo) activityDateTo.value = "";
  if (activityTypeFilter) activityTypeFilter.value = "all";
  if (activityStaffFilter) activityStaffFilter.value = "all";

  loadActivityHistory(1);
});

// Search activities as the administrator types
activitySearch?.addEventListener("input", () => {
  clearTimeout(activitySearchTimer);

  activitySearchTimer = setTimeout(() => {
    loadActivityHistory(1);
  }, 500);
});

// ========================================
// DISPLAY ACTIVITY HISTORY
// ========================================

function displayActivityHistory(activities) {
  if (!activityHistoryList) return;

  if (!activities || activities.length === 0) {
    activityHistoryList.innerHTML = `
      <div class="activity-empty">
        <i class="fa-solid fa-clock-rotate-left"></i>
        <p>No activity records found.</p>
      </div>
    `;
    return;
  }

  activityHistoryList.innerHTML = activities.map((activity) => {
    let title = "Activity Recorded";
    let icon = "fa-clock";

    switch (activity.action) {
      case "booking_created":
        title = "New Booking";
        icon = "fa-calendar-plus";
        break;

      case "payment_received":
        title = "Payment Received";
        icon = "fa-money-bill-wave";
        break;

      case "booking_updated":
        title = "Booking Updated";
        icon = "fa-pen-to-square";
        break;
    }

    const staffName =
      activity.performedBy?.fullName || "Unknown Staff";

    const staffRole =
      activity.performedBy?.role || "Staff";

    const guestName = activity.guestName
      ? `<span class="activity-guest">
           <i class="fa-solid fa-user"></i>
           ${escapeHTML(activity.guestName)}
         </span>`
      : "";

    const paymentDetails =
      activity.action === "payment_received"
        ? `
          <div class="activity-payment-details">
            <strong>${formatCurrency(activity.amount || 0)}</strong>
            <span>${escapeHTML(activity.paymentMethod || "Payment method not specified")}</span>
          </div>
        `
        : "";

    return `
      <div class="activity-item">
        <div class="activity-icon">
          <i class="fa-solid ${icon}"></i>
        </div>

        <div class="activity-content">
          <div class="activity-heading">
            <strong>${title}</strong>
            <span class="activity-time">
              ${formatActivityDate(activity.createdAt)}
            </span>
          </div>

          <p>${escapeHTML(activity.description || "")}</p>

          ${guestName}

          ${paymentDetails}

          <div class="activity-user">
            <i class="fa-solid fa-user-shield"></i>
            ${escapeHTML(staffName)}
            <span class="activity-role">${escapeHTML(staffRole)}</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// ========================================
// DASHBOARD LOADING STATES
// ========================================

function showOverviewLoading() {
  const statIds = [
    "total-bookings",
    "total-revenue",
    "pending-bookings",
    "total-staff",
  ];

  statIds.forEach((id) => {
    const element = document.getElementById(id);
    if (!element) return;

    const card = element.closest(".stat-card");
    if (card) card.classList.add("is-loading");

    element.innerHTML = '<span class="skeleton skeleton-value"></span>';

    const description = card?.querySelector("p");
    if (description) {
      description.innerHTML =
        '<span class="skeleton skeleton-description"></span>';
    }
  });

  const recentBody = document.getElementById("recent-bookings-body");

  if (recentBody) {
    recentBody.innerHTML = Array.from(
      { length: 4 },
      () => `
      <tr class="skeleton-row">
        ${Array.from(
          { length: 6 },
          () => `
          <td>
            <span class="skeleton skeleton-line"></span>
          </td>
        `,
        ).join("")}
      </tr>
    `,
    ).join("");
  }

  const summaryIds = ["confirmed-bookings", "summary-pending"];

  summaryIds.forEach((id) => setText(id, "--"));
}

function hideOverviewLoading() {
  document.querySelectorAll(".stat-card.is-loading").forEach((card) => {
    card.classList.remove("is-loading");
  });
}

function showBookingLoading() {
  if (!allBookingsBody) return;

  allBookingsBody.innerHTML = `
    <tr>
      <td colspan="8">
        <div class="booking-loading">
          <span class="loading-spinner"></span>
          <span>Loading reservations...</span>
        </div>
      </td>
    </tr>
  `;

  setText("booking-results-count", "Fetching bookings...");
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
      year: "numeric",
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

  document.addEventListener("click", (event) => {
    if (
      window.innerWidth <= 768 &&
      sidebar.classList.contains("show") &&
      !sidebar.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      sidebar.classList.remove("show");
    }
  });
}


// ========================================
// DASHBOARD PAGE NAVIGATION
// ========================================

const menuItems = document.querySelectorAll(".menu-item");

const pageSections = document.querySelectorAll(".page-section");

const pageHeadings = {
  overview: {
    title: "Dashboard Overview",
    subtitle: "Welcome back to your administration panel."
  },

  "booking-management": {
    title: "Booking Management",
    subtitle: "View and manage all guest reservations."
  },

  "activity-history": {
    title: "Activity History",
    subtitle: "Monitor activities performed by your team."
  },

  food: {
    title: "Food Management",
    subtitle: "Monitor food sales, revenue and inventory."
  }
};


// ========================================
// SWITCH BETWEEN DASHBOARD SECTIONS
// ========================================

function showDashboardPage(pageId) {
  const selectedPage = document.getElementById(pageId);

  // Only display sections that actually exist.
  if (!selectedPage || !selectedPage.classList.contains("page-section")) {
    return;
  }

  if (pageId === "activity-history") {
  loadActivityHistory(1);
}

if (pageId === "food") {
  loadFoodSales();
  loadFoodRevenue();
}

  // Hide all sections.
  pageSections.forEach((section) => {
    section.classList.remove("active");
  });

  // Display selected section.
  selectedPage.classList.add("active");

  // Update sidebar active link.
  menuItems.forEach((item) => {
    item.classList.toggle(
      "active",
      item.getAttribute("href") === `#${pageId}`
    );
  });

  // Update topbar heading.
  const heading = pageHeadings[pageId];

  if (heading) {
    const titleElement = document.querySelector(".topbar-left h2");
    const subtitleElement = document.querySelector(".topbar-left p");

    if (titleElement) {
      titleElement.textContent = heading.title;
    }

    if (subtitleElement) {
      subtitleElement.textContent = heading.subtitle;
    }
  }

  // Close mobile sidebar after navigation.
  if (window.innerWidth <= 768 && sidebar) {
    sidebar.classList.remove("show");
  }

  // Update browser URL without reloading.
  if (window.location.hash !== `#${pageId}`) {
    window.location.hash = pageId;
  }

  // Return to top of the page.
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}



// ========================================
// NAVIGATION CLICK EVENTS
// ========================================

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');

  if (!link) return;

  const pageId = link.getAttribute("href").substring(1);

  const targetPage = document.getElementById(pageId);

  // Only intercept links pointing to actual dashboard sections.
  if (!targetPage || !targetPage.classList.contains("page-section")) {
    return;
  }

  event.preventDefault();

  showDashboardPage(pageId);
});


// ========================================
// HANDLE DIRECT PAGE HASH
// ========================================

function initializePageNavigation() {
  const requestedPage = window.location.hash.substring(1);

  if (
    requestedPage &&
    document.getElementById(requestedPage)?.classList.contains("page-section")
  ) {
    showDashboardPage(requestedPage);
  } else {
    showDashboardPage("overview");
  }
}

initializePageNavigation();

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

// ========================================
// LOAD ADMIN PROFILE
// ========================================

async function loadAdminProfile() {
  const token = getToken();

  if (!token) {
    window.location.replace("../index.html");
    return false;
  }

  try {
    const response = await fetch(`${backendURL}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      localStorage.removeItem("userToken");
      localStorage.removeItem("userId");
      localStorage.removeItem("userRole");

      window.location.replace("../index.html");
      return false;
    }

    const data = await response.json();

    if (!data.user || data.user.role !== "admin") {
      window.location.replace("../index.html");
      return false;
    }

    const fullName = data.user.fullName || "Administrator";

    setText("admin-name", fullName);
    updateWelcomeGreeting(fullName);

    return true;
  } catch (error) {
    console.error("Admin profile error:", error);

    return false;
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

  // Show loading skeletons
  showOverviewLoading();

  try {
    const response = await fetch(`${backendURL}/api/admin/dashboard`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Your session is invalid or you do not have administrator access.",
      );
    }

    if (!response.ok) {
      throw new Error(`Dashboard request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Dashboard request failed.");
    }

    const stats = data.statistics || {};

    // ========================================
    // MAIN DAILY STATISTICS
    // ========================================

    setText("total-bookings", stats.totalBookings ?? 0);

    setText("total-revenue", formatCurrency(stats.totalRevenue));

    setText("pending-bookings", stats.bookedBookings ?? 0);

    setText("total-staff", stats.totalStaff ?? 0);

    // ========================================
    // TODAY'S BOOKING SUMMARY
    // ========================================

    setText("confirmed-bookings", stats.bookedBookings ?? 0);

    setText("summary-pending", stats.availableBookings ?? 0);

    // ========================================
    // TODAY'S CHECK-INS AND CHECK-OUTS
    // ========================================

    setText("total-check-ins", stats.totalCheckIns ?? 0);

    setText("total-check-outs", stats.totalCheckOuts ?? 0);

    // ========================================
    // RECENT BOOKINGS
    // ========================================

    displayRecentBookings(data.recentBookings || []);
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    // Display fallback values
    setText("total-bookings", "--");
    setText("total-revenue", "--");
    setText("pending-bookings", "--");
    setText("total-staff", "--");

    setText("confirmed-bookings", "--");
    setText("summary-pending", "--");

    setText("total-check-ins", "--");
    setText("total-check-outs", "--");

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
  } finally {
    // Always remove loading skeletons after success or failure
    hideOverviewLoading();
  }
}



// ========================================
// LOAD FOOD SALES HISTORY
// ========================================

async function loadFoodSales(period = "all", from = "", to = "") {
  const salesBody = document.getElementById("food-sales-body");

  if (!salesBody) return;

  const token = getToken();

  if (!token) {
    salesBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Please log in again to view food sales.
        </td>
      </tr>
    `;
    return;
  }

  salesBody.innerHTML = `
    <tr>
      <td colspan="7" class="empty-state">
        Loading food sales...
      </td>
    </tr>
  `;

  try {
const params = new URLSearchParams({ period });

if (period === "custom") {
  params.append("from", from);
  params.append("to", to);
}

const response = await fetch(
  `${backendURL}/api/admin/food-sales?${params.toString()}`,
  {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load food sales.");
    }

    const sales = data.sales || [];

    if (sales.length === 0) {
      salesBody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            No food purchases have been recorded yet.
          </td>
        </tr>
      `;
      return;
    }

    salesBody.innerHTML = sales.map(sale => `
      <tr>
        <td>${escapeHTML(formatActivityDate(sale.createdAt))}</td>
        <td>${escapeHTML(sale.foodName || "N/A")}</td>
        <td>${Number(sale.quantity) || 0}</td>
        <td>${formatCurrency(sale.unitPrice)}</td>
        <td>${formatCurrency(sale.totalAmount)}</td>
        <td>${escapeHTML(sale.recordedBy?.fullName || "Unknown Staff")}</td>
        <td>
          <span class="status ${sale.paymentStatus === "paid" ? "confirmed" : "pending"}">
            ${escapeHTML(sale.paymentStatus || "Unknown")}
          </span>
        </td>
      </tr>
    `).join("");

  } catch (error) {
    console.error("Food sales loading error:", error);

    salesBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Unable to load food sales. Please try again.
        </td>
      </tr>
    `;
  }
}


// ========================================
// LOAD FOOD REVENUE STATISTICS
// ========================================

async function loadFoodRevenue() {
  const token = getToken();

  if (!token) return;

  setText("food-total-revenue", "Loading...");
  setText("food-items-sold", "...");
  setText("food-transactions", "...");
  setText("best-selling-food", "...");
  setText("best-selling-food-quantity", "Loading...");

  try {
    const response = await fetch(
      `${backendURL}/api/admin/food-revenue`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load food revenue.");
    }

    setText("food-total-revenue", formatCurrency(data.totalRevenue));
    setText("food-items-sold", data.totalItemsSold ?? 0);
    setText("food-transactions", data.totalTransactions ?? 0);

    if (data.bestSellingFood) {
      setText("best-selling-food", data.bestSellingFood._id);
      setText(
        "best-selling-food-quantity",
        `${data.bestSellingFood.quantitySold} portions sold`
      );
    } else {
      setText("best-selling-food", "--");
      setText("best-selling-food-quantity", "No sales recorded yet");
    }

  } catch (error) {
    console.error("Food revenue loading error:", error);

    setText("food-total-revenue", "--");
    setText("food-items-sold", "--");
    setText("food-transactions", "--");
    setText("best-selling-food", "--");
    setText("best-selling-food-quantity", "Unable to load statistics");
  }
}



// ========================================
// LOAD FOOD REVENUE STATISTICS
// ========================================

async function loadFoodRevenue() {
  const token = getToken();

  if (!token) return;

  setText("food-total-revenue", "Loading...");
  setText("food-items-sold", "...");
  setText("food-transactions", "...");
  setText("best-selling-food", "...");
  setText("best-selling-food-quantity", "Loading...");

  try {
    const response = await fetch(
      `${backendURL}/api/admin/food-revenue`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load food revenue.");
    }

    setText("food-total-revenue", formatCurrency(data.totalRevenue));
    setText("food-items-sold", data.totalItemsSold ?? 0);
    setText("food-transactions", data.totalTransactions ?? 0);

    if (data.bestSellingFood) {
      setText("best-selling-food", data.bestSellingFood._id);
      setText(
        "best-selling-food-quantity",
        `${data.bestSellingFood.quantitySold} portions sold`
      );
    } else {
      setText("best-selling-food", "--");
      setText("best-selling-food-quantity", "No sales recorded yet");
    }

  } catch (error) {
    console.error("Food revenue loading error:", error);

    setText("food-total-revenue", "--");
    setText("food-items-sold", "--");
    setText("food-transactions", "--");
    setText("best-selling-food", "--");
    setText("best-selling-food-quantity", "Unable to load statistics");
  }
}

// ========================================
// LOAD FOOD REVENUE STATISTICS
// ========================================

async function loadFoodRevenue() {
  const token = getToken();

  if (!token) return;

  setText("food-total-revenue", "Loading...");
  setText("food-items-sold", "...");
  setText("food-transactions", "...");
  setText("best-selling-food", "...");
  setText("best-selling-food-quantity", "Loading...");

  try {
    const response = await fetch(
      `${backendURL}/api/admin/food-revenue`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load food revenue.");
    }

    setText("food-total-revenue", formatCurrency(data.totalRevenue));
    setText("food-items-sold", data.totalItemsSold ?? 0);
    setText("food-transactions", data.totalTransactions ?? 0);

    if (data.bestSellingFood) {
      setText("best-selling-food", data.bestSellingFood._id);
      setText(
        "best-selling-food-quantity",
        `${data.bestSellingFood.quantitySold} portions sold`
      );
    } else {
      setText("best-selling-food", "--");
      setText("best-selling-food-quantity", "No sales recorded yet");
    }

  } catch (error) {
    console.error("Food revenue loading error:", error);

    setText("food-total-revenue", "--");
    setText("food-items-sold", "--");
    setText("food-transactions", "--");
    setText("best-selling-food", "--");
    setText("best-selling-food-quantity", "Unable to load statistics");
  }
}




// ========================================
// DASHBOARD LOADING STATES
// ========================================

function showOverviewLoading() {
  const statIds = [
    "total-bookings",
    "total-revenue",
    "pending-bookings",
    "total-staff",
  ];

  statIds.forEach((id) => {
    const element = document.getElementById(id);
    if (!element) return;

    const card = element.closest(".stat-card");

    if (card) {
      card.classList.add("is-loading");
    }

    element.innerHTML = `
      <span class="skeleton skeleton-value"></span>
    `;
  });

  // Recent bookings skeleton
  const recentBody = document.getElementById("recent-bookings-body");

  if (recentBody) {
    recentBody.innerHTML = Array.from(
      { length: 4 },
      () => `
      <tr class="skeleton-row">
        ${Array.from(
          { length: 6 },
          () => `
          <td>
            <span class="skeleton skeleton-line"></span>
          </td>
        `,
        ).join("")}
      </tr>
    `,
    ).join("");
  }

  setText("confirmed-bookings", "--");
  setText("summary-pending", "--");
}

// Remove skeleton loading
function hideOverviewLoading() {
  document.querySelectorAll(".stat-card.is-loading").forEach((card) => {
    card.classList.remove("is-loading");
  });
}

// ========================================
// DISPLAY RECENT BOOKINGS
// ========================================

function displayRecentBookings(bookings) {
  const tableBody = document.getElementById("recent-bookings-body");

  if (!tableBody) return;

  if (!bookings || bookings.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">No bookings found.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = bookings
    .map((booking) => {
      const status = booking.status || "unknown";

      const statusClass = status === "booked" ? "confirmed" : "pending";

      return `
      <tr>
        <td>${escapeHTML(booking.clientName || "N/A")}</td>

        <td>${escapeHTML(booking._id || "N/A")}</td>

        <td>${formatDisplayDate(booking.arrivalDate)}</td>

        <td>${formatDisplayDate(booking.departureDate)}</td>

        <td>${formatCurrency(booking.amountPaid)}</td>

        <td>
          <span class="status ${statusClass}">
            ${escapeHTML(status)}
          </span>
        </td>
      </tr>
    `;
    })
    .join("");
}

// ========================================
// LOAD BOOKINGS - SERVER-SIDE PAGINATION
// ========================================

async function loadAllBookings() {
  const token = getToken();

  if (!token || !allBookingsBody) return;

  allBookingsBody.innerHTML = `
    <tr>
      <td colspan="8" class="empty-state">
        Loading bookings...
      </td>
    </tr>
  `;

  try {
    const searchTerm = bookingSearch?.value.trim() || "";
    const selectedStatus = bookingStatusFilter?.value || "all";

    const params = new URLSearchParams({
      page: currentBookingPage,
      limit: bookingsPerPage,
      search: searchTerm,
      status: selectedStatus,
    });

    const response = await fetch(
      `${backendURL}/api/admin/bookings?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.status === 401 || response.status === 403) {
      throw new Error("Your session has expired or access was denied.");
    }

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Unable to load bookings.");
    }

    allBookings = Array.isArray(data.bookings) ? data.bookings : [];

    totalBookingRecords = Number(data.total) || 0;
    totalBookingPages = Number(data.totalPages) || 0;

    // Keep the current page within the available range
    if (totalBookingPages > 0 && currentBookingPage > totalBookingPages) {
      currentBookingPage = totalBookingPages;
      return loadAllBookings();
    }

    setText("booking-menu-count", totalBookingRecords);

    displayAllBookings(allBookings);
    renderBookingPagination();
  } catch (error) {
    console.error("Load all bookings error:", error);

    allBookingsBody.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">
          Unable to load bookings. Please try again.
        </td>
      </tr>
    `;

    setText("booking-results-count", "Unable to load bookings");

    const pagination = document.getElementById("booking-pagination");

    if (pagination) pagination.innerHTML = "";
  }
}

// ========================================
// SEARCH AND FILTER BOOKINGS
// ========================================

function filterBookings() {
  clearTimeout(bookingSearchTimer);

  currentBookingPage = 1;

  bookingSearchTimer = setTimeout(() => {
    loadAllBookings();
  }, 400);
}

// ========================================
// DISPLAY CURRENT PAGE BOOKINGS
// ========================================

function displayAllBookings(bookings) {
  if (!allBookingsBody) return;

  if (!bookings || bookings.length === 0) {
    allBookingsBody.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">
          No bookings found.
        </td>
      </tr>
    `;

    setText("booking-results-count", "0 bookings found");

    return;
  }

  allBookingsBody.innerHTML = bookings
    .map((booking) => {
      const status = booking.status || "unknown";

      const statusClass = status === "booked" ? "confirmed" : "pending";

      return `
      <tr>
        <td>${escapeHTML(booking.clientName || "N/A")}</td>

        <td>${escapeHTML(booking.phoneNumber || "N/A")}</td>

        <td>${escapeHTML(booking.roomBooked || "N/A")}</td>

        <td>${formatDisplayDate(booking.arrivalDate)}</td>

        <td>${formatDisplayDate(booking.departureDate)}</td>

        <td>${formatCurrency(booking.amountPaid)}</td>

        <td>
          <span class="status ${statusClass}">
            ${escapeHTML(status)}
          </span>
        </td>

        <td class="booking-actions">
          <button
            type="button"
            class="view-booking-btn"
            data-id="${escapeHTML(booking._id)}">
            View
          </button>

          <button
            type="button"
            class="edit-booking-btn"
            data-id="${escapeHTML(booking._id)}">
            Edit
          </button>
        </td>
      </tr>
    `;
    })
    .join("");

  const start = (currentBookingPage - 1) * bookingsPerPage + 1;
  const end = Math.min(
    currentBookingPage * bookingsPerPage,
    totalBookingRecords,
  );

  setText(
    "booking-results-count",
    `Showing ${start}–${end} of ${totalBookingRecords} bookings`,
  );
}

// ========================================
// BOOKING PAGINATION CONTROLS
// ========================================

function renderBookingPagination() {
  let pagination = document.getElementById("booking-pagination");

  if (!pagination) return;

  if (totalBookingPages <= 1) {
    pagination.innerHTML = "";
    return;
  }

  let pageButtons = "";

  const startPage = Math.max(1, currentBookingPage - 2);
  const endPage = Math.min(totalBookingPages, currentBookingPage + 2);

  for (let page = startPage; page <= endPage; page++) {
    pageButtons += `
      <button
        type="button"
        class="pagination-number ${page === currentBookingPage ? "active" : ""}"
        data-page="${page}"
        ${page === currentBookingPage ? 'aria-current="page"' : ""}>
        ${page}
      </button>
    `;
  }

  pagination.innerHTML = `
    <div class="pagination-info">
      Page ${currentBookingPage} of ${totalBookingPages}
    </div>

    <div class="pagination-controls">

      <button
        type="button"
        class="pagination-prev"
        data-page="${currentBookingPage - 1}"
        ${currentBookingPage === 1 ? "disabled" : ""}>
        <i class="fas fa-chevron-left"></i>
        Previous
      </button>

      ${
        currentBookingPage > 3
          ? `
        <button
          type="button"
          class="pagination-number"
          data-page="1">
          1
        </button>
        ${currentBookingPage > 4 ? "<span>...</span>" : ""}
      `
          : ""
      }

      ${pageButtons}

      ${
        currentBookingPage < totalBookingPages - 2
          ? `
        ${currentBookingPage < totalBookingPages - 3 ? "<span>...</span>" : ""}
        <button
          type="button"
          class="pagination-number"
          data-page="${totalBookingPages}">
          ${totalBookingPages}
        </button>
      `
          : ""
      }

      <button
        type="button"
        class="pagination-next"
        data-page="${currentBookingPage + 1}"
        ${currentBookingPage === totalBookingPages ? "disabled" : ""}>
        Next
        <i class="fas fa-chevron-right"></i>
      </button>

    </div>
  `;
}

// ========================================
// PAGINATION BUTTON EVENTS
// ========================================

document.addEventListener("click", (event) => {
  const button = event.target.closest("#booking-pagination button[data-page]");

  if (!button || button.disabled) return;

  const nextPage = Number(button.dataset.page);

  if (
    !Number.isInteger(nextPage) ||
    nextPage < 1 ||
    nextPage > totalBookingPages ||
    nextPage === currentBookingPage
  ) {
    return;
  }

  currentBookingPage = nextPage;

  loadAllBookings();
});

// ========================================
// BOOKING VIEW AND EDIT MODAL
// ========================================

function closeBookingModal() {
  document.getElementById("booking-modal")?.remove();
}

function openBookingModal(booking, mode = "view") {
  closeBookingModal();

  const isEditing = mode === "edit";
  const token = getToken();

  // ========================================
  // BOOKING FIELDS
  // Payment fields are deliberately excluded.
  // ========================================

  const fields = [
    { name: "clientName", label: "Guest Name", type: "text" },
    { name: "phoneNumber", label: "Phone Number", type: "tel" },
    { name: "roomBooked", label: "Room Booked", type: "text" },
    { name: "daysOfStay", label: "Days of Stay", type: "number" },
    { name: "arrivalDate", label: "Arrival Date", type: "date" },
    { name: "departureDate", label: "Departure Date", type: "date" },
    { name: "timeIn", label: "Check-in Time", type: "time" },
    { name: "timeOfDeparture", label: "Departure Time", type: "time" },
  ];

  // ========================================
  // FORMATTING HELPERS
  // ========================================

  function getFieldValue(name) {
    const value = booking[name];

    if (name === "arrivalDate" || name === "departureDate") {
      return formatDateForInput(value);
    }

    return value ?? "";
  }

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
      minimumFractionDigits: 2,
    }).format(Number(amount) || 0);
  }

  function formatPaymentDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return new Intl.DateTimeFormat("en-GH", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Accra",
    }).format(parsedDate);
  }

  const payments = Array.isArray(booking.payments) ? booking.payments : [];

  const totalPaid = Number(booking.amountPaid) || 0;

  // ========================================
  // PAYMENT HISTORY HTML
  // ========================================

  const paymentHistoryHTML =
    payments.length > 0
      ? payments
          .map(
            (payment) => `
        <div class="payment-history-item">

          <div class="payment-history-details">

            <strong>
              ${formatMoney(payment.amount)}
            </strong>

            <span>
              ${escapeHTML(payment.paymentMethod || "Unknown method")}
            </span>

            ${payment.note ? `<small>${escapeHTML(payment.note)}</small>` : ""}

          </div>

          <div class="payment-history-date">
            ${escapeHTML(formatPaymentDate(payment.paymentDate))}
          </div>

        </div>
      `,
          )
          .join("")
      : `
        <p class="no-payment-history">
          No individual payment records are available.
        </p>
      `;

  // ========================================
  // CREATE MODAL
  // ========================================

  const modal = document.createElement("div");

  modal.id = "booking-modal";
  modal.className = "booking-modal";

  modal.innerHTML = `
    <div class="booking-modal-content">

      <!-- MODAL HEADER -->

      <div class="booking-modal-header">

        <div>
          <h2>
            ${isEditing ? "Edit Booking" : "Booking Details"}
          </h2>

          <p>
            ${
              isEditing
                ? "Update reservation information."
                : "View reservation and payment information."
            }
          </p>
        </div>

        <button
          type="button"
          class="modal-close-btn"
          aria-label="Close">
          &times;
        </button>

      </div>


      <!-- ================================= -->
      <!-- BOOKING DETAILS FORM              -->
      <!-- ================================= -->

      <form id="booking-edit-form">

        <div class="booking-form-grid">

          ${fields
            .map(
              (field) => `
            <div class="booking-form-group">

              <label for="edit-${field.name}">
                ${field.label}
              </label>

              <input
                type="${field.type}"
                id="edit-${field.name}"
                name="${field.name}"
                value="${escapeHTML(getFieldValue(field.name))}"
                ${field.type === "number" ? 'min="1" step="1"' : ""}
                ${isEditing ? "" : "disabled"}
                required
              >

            </div>
          `,
            )
            .join("")}

          <div class="booking-form-group">

            <label for="edit-status">
              Booking Status
            </label>

            <select
              id="edit-status"
              name="status"
              ${isEditing ? "" : "disabled"}
              required>

              <option
                value="booked"
                ${booking.status === "booked" ? "selected" : ""}>
                Booked
              </option>

              <option
                value="available"
                ${booking.status === "available" ? "selected" : ""}>
                Available
              </option>

            </select>

          </div>

        </div>


        <!-- BOOKING FORM FOOTER -->

        <div class="booking-modal-footer">

          <button
            type="button"
            class="secondary-btn modal-cancel-btn">

            ${isEditing ? "Cancel" : "Close"}

          </button>

          ${
            isEditing
              ? `
                <button
                  type="submit"
                  class="primary-btn"
                  id="save-booking-btn">

                  Save Changes

                </button>
              `
              : `
                <button
                  type="button"
                  class="primary-btn modal-edit-btn">

                  Edit Booking

                </button>
              `
          }

        </div>

      </form>


      <!-- ================================= -->
      <!-- PAYMENT SUMMARY                   -->
      <!-- OUTSIDE BOOKING FORM              -->
      <!-- ================================= -->

      <div class="booking-payment-section">

        <h3>Payment Summary</h3>

        <div class="payment-total-card">

          <span>Total Amount Received</span>

          <strong>
            ${formatMoney(totalPaid)}
          </strong>

        </div>

        <h4>Payment History</h4>

        <div class="payment-history-list">
          ${paymentHistoryHTML}
        </div>

        ${
          totalPaid > 0 && payments.length === 0
            ? `
              <p class="legacy-payment-notice">
                This booking has an existing amount paid, but its
                individual payment dates were not recorded.
              </p>
            `
            : ""
        }

      </div>


      <!-- ================================= -->
      <!-- RECORD ADDITIONAL PAYMENT         -->
      <!-- AVAILABLE IN VIEW AND EDIT MODE   -->
      <!-- ================================= -->

      <div class="booking-payment-section">

        <h3>Record Additional Payment</h3>

        <form id="record-payment-form">

          <div class="booking-form-grid">

            <div class="booking-form-group">

              <label for="payment-amount">
                Amount Received (GH₵)
              </label>

              <input
                type="number"
                id="payment-amount"
                name="amount"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                required
              >

            </div>


            <div class="booking-form-group">

              <label for="payment-method">
                Payment Method
              </label>

              <select
                id="payment-method"
                name="paymentMethod"
                required>

                <option value="">
                  Select method
                </option>

                <option value="cash">
                  Cash
                </option>

                <option value="momo">
                  MoMo
                </option>

              </select>

            </div>


            <div class="booking-form-group">

              <label for="payment-note">
                Payment Note (Optional)
              </label>

              <input
                type="text"
                id="payment-note"
                name="note"
                placeholder="e.g. Balance payment"
              >

            </div>

          </div>


          <button
            type="submit"
            class="primary-btn"
            id="record-payment-btn">

            Record Payment

          </button>

        </form>

      </div>

    </div>
  `;

  document.body.appendChild(modal);

  // ========================================
  // CLOSE BUTTONS
  // ========================================

  modal
    .querySelector(".modal-close-btn")
    .addEventListener("click", closeBookingModal);

  modal
    .querySelector(".modal-cancel-btn")
    .addEventListener("click", closeBookingModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeBookingModal();
    }
  });

  // ========================================
  // VIEW MODE: SWITCH TO EDIT
  // ========================================

  if (!isEditing) {
    modal.querySelector(".modal-edit-btn").addEventListener("click", () => {
      openBookingModal(booking, "edit");
    });
  }

  // ========================================
  // RECORD ADDITIONAL PAYMENT
  // AVAILABLE IN BOTH MODES
  // ========================================

  const paymentForm = modal.querySelector("#record-payment-form");

  paymentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!token) {
      alert("Your session has expired. Please log in again.");
      window.location.replace("../index.html");
      return;
    }

    const formData = new FormData(paymentForm);

    const amount = Number(formData.get("amount"));
    const paymentMethod = formData.get("paymentMethod");
    const note = String(formData.get("note") || "").trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Enter a valid payment amount greater than zero.");
      return;
    }

    if (!["cash", "momo"].includes(paymentMethod)) {
      alert("Please select a valid payment method.");
      return;
    }

    const paymentButton = paymentForm.querySelector("#record-payment-btn");

    paymentButton.disabled = true;
    paymentButton.textContent = "Recording Payment...";

    try {
      const response = await fetch(
        `${backendURL}/api/bookings/${encodeURIComponent(booking._id)}/payments`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            amount,
            paymentMethod,
            note,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to record payment.");
      }

      alert("Payment recorded successfully!");

      // Refresh bookings and dashboard statistics.
      await Promise.all([
  loadAllBookings(),
  loadDashboardStats(),
  loadDailyActivity()
]);

      // Find the refreshed booking.
      const refreshedBooking = allBookings.find(
        (item) => String(item._id) === String(booking._id),
      );

      closeBookingModal();

      if (refreshedBooking) {
        openBookingModal(refreshedBooking, "view");
      } else {
        alert(
          "Payment was recorded, but the updated booking could not be loaded. Please refresh the page.",
        );
      }
    } catch (error) {
      console.error("Record payment error:", error);

      alert(error.message || "Unable to record payment.");

      paymentButton.disabled = false;
      paymentButton.textContent = "Record Payment";
    }
  });

  // ========================================
  // EDIT MODE: SAVE BOOKING
  // ========================================

  if (isEditing) {
    const form = modal.querySelector("#booking-edit-form");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const saveButton = form.querySelector("#save-booking-btn");

      if (!token) {
        alert("Your session has expired. Please log in again.");
        window.location.replace("../index.html");
        return;
      }

      const formData = new FormData(form);

      const updates = Object.fromEntries(formData.entries());

      updates.clientName = updates.clientName.trim();
      updates.phoneNumber = updates.phoneNumber.trim();
      updates.roomBooked = updates.roomBooked.trim();

      updates.daysOfStay = Number(updates.daysOfStay);

      // ====================================
      // REQUIRED FIELD VALIDATION
      // ====================================

      if (
        !updates.clientName ||
        !updates.phoneNumber ||
        !updates.roomBooked ||
        !updates.arrivalDate ||
        !updates.departureDate
      ) {
        alert("Please complete all required booking fields.");
        return;
      }

      // ====================================
      // DAYS OF STAY VALIDATION
      // ====================================

      if (!Number.isInteger(updates.daysOfStay) || updates.daysOfStay < 1) {
        alert("Days of stay must be at least 1.");
        return;
      }

      // ====================================
      // DATE VALIDATION
      // ====================================

      if (updates.departureDate <= updates.arrivalDate) {
        alert("Departure date must be after arrival date.");
        return;
      }

      // ====================================
      // STATUS VALIDATION
      // ====================================

      if (!["booked", "available"].includes(updates.status)) {
        alert("Please select a valid booking status.");
        return;
      }

      saveButton.disabled = true;
      saveButton.textContent = "Saving...";

      try {
        const response = await fetch(
          `${backendURL}/api/admin/bookings/${encodeURIComponent(booking._id)}`,
          {
            method: "PUT",

            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify(updates),
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to update booking.");
        }

        alert("Booking updated successfully!");

        // Refresh bookings and dashboard statistics.
        await Promise.all([
  loadAllBookings(),
  loadDashboardStats(),
  loadDailyActivity()
]);

        // Find updated booking.
        const updatedBooking = allBookings.find(
          (item) => String(item._id) === String(booking._id),
        );

        closeBookingModal();

        if (updatedBooking) {
          openBookingModal(updatedBooking, "view");
        }
      } catch (error) {
        console.error("Update booking error:", error);

        alert(error.message || "Something went wrong while updating.");

        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
      }
    });
  }
}

// ========================================
// BOOKING ACTION BUTTON EVENTS
// ========================================

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest(".view-booking-btn");
  const editButton = event.target.closest(".edit-booking-btn");

  if (!viewButton && !editButton) return;

  const clickedButton = viewButton || editButton;
  const bookingId = clickedButton.dataset.id;

  console.log("Clicked booking ID:", bookingId);

  const booking = allBookings.find(
    (item) => String(item._id) === String(bookingId),
  );

  if (!booking) {
    console.error("Booking not found:", bookingId);
    alert("Booking could not be found. Please refresh the table.");
    return;
  }

  if (viewButton) {
    openBookingModal(booking, "view");
  }

  if (editButton) {
    openBookingModal(booking, "edit");
  }
});

// ========================================
// BOOKING SEARCH AND FILTER EVENTS
// ========================================

if (bookingSearch) {
  bookingSearch.addEventListener("input", filterBookings);
}

if (bookingStatusFilter) {
  bookingStatusFilter.addEventListener("change", filterBookings);
}

// ========================================
// REFRESH BOOKINGS BUTTON
// ========================================

if (refreshBookingsBtn) {
  refreshBookingsBtn.addEventListener("click", async () => {
    refreshBookingsBtn.disabled = true;

    try {
      await loadAllBookings();
    } finally {
      refreshBookingsBtn.disabled = false;
    }
  });
}

// ========================================
// REFRESH DASHBOARD BUTTON
// ========================================

if (refreshBtn) {
  refreshBtn.addEventListener("click", async () => {
    const icon = refreshBtn.querySelector("i");

    if (icon) {
      icon.classList.add("fa-spin");
    }

    refreshBtn.disabled = true;

    try {
      await Promise.all([
  loadDashboardStats(),
  loadAllBookings(),
  loadDailyActivity()
]);
    } finally {
      if (icon) {
        icon.classList.remove("fa-spin");
      }

      refreshBtn.disabled = false;
    }
  });
}


// REFRESH FOOD MANAGEMENT DATA
const refreshFoodBtn = document.getElementById("refresh-food-btn");

refreshFoodBtn?.addEventListener("click", async () => {
  refreshFoodBtn.disabled = true;

  try {
    await Promise.all([
      loadFoodSales(
        foodDateFilter?.value || "all",
        foodDateFrom?.value || "",
        foodDateTo?.value || ""
      ),
      loadFoodRevenue()
    ]);
  } catch (error) {
    console.error("Food data refresh error:", error);
  } finally {
    refreshFoodBtn.disabled = false;
  }
});


// FOOD SALES DATE FILTERS
const foodDateFilter = document.getElementById("food-date-filter");
const foodCustomDateRange = document.getElementById("food-custom-date-range");
const foodDateFrom = document.getElementById("food-date-from");
const foodDateTo = document.getElementById("food-date-to");
const applyFoodDateFilter = document.getElementById("apply-food-date-filter");

// Show or hide custom date fields
foodDateFilter?.addEventListener("change", () => {
  const isCustom = foodDateFilter.value === "custom";

  foodCustomDateRange.hidden = !isCustom;
});

// Apply selected date filter
applyFoodDateFilter?.addEventListener("click", async () => {
  const period = foodDateFilter.value;

  const from = foodDateFrom.value;
  const to = foodDateTo.value;

  if (period === "custom") {
    if (!from || !to) {
      alert("Please select both the start date and end date.");
      return;
    }

    if (from > to) {
      alert("The start date cannot be later than the end date.");
      return;
    }
  }

  applyFoodDateFilter.disabled = true;

  try {
    await loadFoodSales(period, from, to);
  } finally {
    applyFoodDateFilter.disabled = false;
  }
});

// ========================================
// LOGOUT
// ========================================

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    const confirmLogout = confirm("Are you sure you want to sign out?");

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
  try {
    const isAdmin = await loadAdminProfile();

    if (!isAdmin) return;

    await Promise.all([
      loadDashboardStats(),
      loadAllBookings(),
      loadDailyActivity()
    ]);

  } catch (error) {
    console.error("Dashboard initialization error:", error);
  }
}

initializeDashboard();