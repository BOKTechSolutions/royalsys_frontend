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
const activityHistoryPagination = document.getElementById(
  "activity-history-pagination",
);

const activitySearch = document.getElementById("activity-search");
const activityDateFrom = document.getElementById("activity-date-from");
const activityDateTo = document.getElementById("activity-date-to");
const activityTypeFilter = document.getElementById("activity-type-filter");
const activityStaffFilter = document.getElementById("activity-staff-filter");

const applyActivityFiltersBtn = document.getElementById(
  "apply-activity-filters",
);
const clearActivityFiltersBtn = document.getElementById(
  "clear-activity-filters",
);
const refreshActivityHistoryBtn = document.getElementById(
  "refresh-activity-history",
);

let revenueBreakdownChart = null;
let financialOverviewChart = null;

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

let allStaff = [];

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
    timeZone: "Africa/Accra",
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
      className: "booking",
    },

    payment_received: {
      title: "Payment Received",
      icon: "fa-money-bill-wave",
      className: "payment",
    },

    booking_updated: {
      title: "Booking Updated",
      icon: "fa-pen-to-square",
      className: "update",
    },
  };

  dailyActivityList.innerHTML = activities
    .map((activity) => {
      const type = activityTypes[activity.action] || {
        title: "Activity",
        icon: "fa-clock",
        className: "default",
      };

      const staffName = activity.performedBy?.fullName || "Unknown user";

      const staffRole = activity.performedBy?.role || "Staff";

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
    })
    .join("");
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
          Authorization: `Bearer ${token}`,
        },
      },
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
      to: activityDateTo?.value || "",
    });

    const response = await fetch(
      `${backendURL}/api/admin/activities/history?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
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

      activityHistoryCount.textContent = `${total} ${total === 1 ? "activity record" : "activity records"} found`;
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
      (option) => option.value === selectedStaff,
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

  activityHistoryList.innerHTML = activities
    .map((activity) => {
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

      const staffName = activity.performedBy?.fullName || "Unknown Staff";

      const staffRole = activity.performedBy?.role || "Staff";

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
    })
    .join("");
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
  const sidebarClose = document.getElementById("sidebar-close");

  // Open sidebar
  menuToggle.addEventListener("click", () => {
    sidebar.classList.add("show");
  });

  // Close sidebar using X button
  if (sidebarClose) {
    sidebarClose.addEventListener("click", () => {
      sidebar.classList.remove("show");
    });
  }

  // Close sidebar when clicking outside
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
    subtitle: "Welcome back to your administration panel.",
  },

  "booking-management": {
    title: "Booking Management",
    subtitle: "View and manage all guest reservations.",
  },

  food: {
    title: "Food Management",
    subtitle: "Monitor food sales, revenue and inventory.",
  },

  drinks: {
    title: "Drinks Management",
    subtitle: "Monitor drink sales, revenue and inventory.",
  },

  shop: {
    title: "Shop Management",
    subtitle: "Monitor shop sales, revenue and inventory.",
  },

  staff: {
    title: "Staff Management",
    subtitle: "Manage staff accounts, roles and access.",
  },
  attendance: {
    title: "Attendance Management",
    subtitle:
      "Monitor staff check-ins, check-outs, shifts and attendance records.",
  },

  expenses: {
    title: "Expenses Management",
    subtitle: "Monitor and manage expenses recorded by staff.",
  },

  reports: {
    title: "Reports & Analytics",
    subtitle: "Review revenue, expenses and business performance.",
  },

  "activity-history": {
    title: "Activity History",
    subtitle: "Monitor activities performed by your team.",
  },

  settings: {
    title: "Settings",
    subtitle: "Manage your administration preferences and system settings.",
  },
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

  // Load staff whenever Staff Management is opened.
  if (pageId === "staff") {
    loadStaff();
  }

  // Hide all sections.
  pageSections.forEach((section) => {
    section.classList.remove("active");
  });

  // Display selected section.
  selectedPage.classList.add("active");

  // Update sidebar active link.
  menuItems.forEach((item) => {
    item.classList.toggle("active", item.getAttribute("href") === `#${pageId}`);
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
    behavior: "smooth",
  });
}

// ========================================
// LOAD DRINK SALES HISTORY
// ========================================

async function loadDrinkSales(period = "all", from = "", to = "") {
  const salesBody = document.getElementById("drink-sales-body");

  if (!salesBody) return;

  const token = getToken();

  if (!token) {
    salesBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Please log in again to view drink sales.
        </td>
      </tr>
    `;
    return;
  }

  salesBody.innerHTML = `
    <tr>
      <td colspan="7" class="empty-state">
        Loading drink sales...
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
      `${backendURL}/api/admin/drink-sales?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load drink sales.");
    }

    const sales = data.sales || [];

    if (sales.length === 0) {
      salesBody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            No drink purchases have been recorded yet.
          </td>
        </tr>
      `;
      return;
    }

    salesBody.innerHTML = sales
      .map(
        (sale) => `
      <tr>
        <td>${escapeHTML(formatActivityDate(sale.createdAt))}</td>
        <td>${escapeHTML(sale.drinkName || "N/A")}</td>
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
    `,
      )
      .join("");
  } catch (error) {
    console.error("Drink sales loading error:", error);

    salesBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Unable to load drink sales. Please try again.
        </td>
      </tr>
    `;
  }
}

// ========================================
// LOAD SHOP SALES HISTORY
// ========================================

async function loadShopSales(period = "all", from = "", to = "") {
  const salesBody = document.getElementById("shop-sales-body");

  if (!salesBody) return;

  const token = getToken();

  if (!token) {
    salesBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Please log in again to view shop sales.
        </td>
      </tr>
    `;
    return;
  }

  salesBody.innerHTML = `
    <tr>
      <td colspan="7" class="empty-state">
        Loading shop sales...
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
      `${backendURL}/api/admin/shop-sales?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load shop sales.");
    }

    const sales = data.sales || [];

    if (sales.length === 0) {
      salesBody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            No shop purchases have been recorded yet.
          </td>
        </tr>
      `;
      return;
    }

    salesBody.innerHTML = sales
      .map(
        (sale) => `
      <tr>
        <td>${escapeHTML(formatActivityDate(sale.createdAt))}</td>
        <td>${escapeHTML(sale.itemName || "N/A")}</td>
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
    `,
      )
      .join("");
  } catch (error) {
    console.error("Shop sales loading error:", error);

    salesBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Unable to load shop sales. Please try again.
        </td>
      </tr>
    `;
  }
}

// ========================================
// LOAD EXPENSES
// ========================================

async function loadExpenses() {
  const expensesBody = document.getElementById("expenses-table-body");

  if (!expensesBody) return;

  const token = getToken();

  if (!token) {
    expensesBody.innerHTML = `
      <tr><td colspan="7">Please log in again to view expenses.</td></tr>
    `;
    return;
  }

  expensesBody.innerHTML = `
    <tr><td colspan="7">Loading expenses...</td></tr>
  `;

  try {
    const response = await fetch(`${backendURL}/api/admin/expenses`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load expenses.");
    }

    window.allExpenses = data.expenses || [];
    const allExpenses = window.allExpenses;

    const from = document.getElementById("expense-date-from")?.value;
    const to = document.getElementById("expense-date-to")?.value;
    const category =
      document.getElementById("expense-category-filter")?.value || "all";

    const expenses = allExpenses.filter((expense) => {
      const expenseDate = new Date(expense.createdAt);

      const afterFrom = !from || expenseDate >= new Date(`${from}T00:00:00`);
      const beforeTo = !to || expenseDate <= new Date(`${to}T23:59:59.999`);
      const matchesCategory =
        category === "all" || expense.category === category;

      return afterFrom && beforeTo && matchesCategory;
    });

    const totalExpenses = expenses.reduce(
      (total, expense) => total + (Number(expense.amount) || 0),
      0,
    );

    const highestExpense = expenses.reduce(
      (highest, expense) => Math.max(highest, Number(expense.amount) || 0),
      0,
    );

    setText("total-expenses", formatCurrency(totalExpenses));
    setText("expense-transactions", expenses.length);
    setText("highest-expense", formatCurrency(highestExpense));

    if (expenses.length === 0) {
      expensesBody.innerHTML = `
        <tr><td colspan="7">No expenses match your filters.</td></tr>
      `;
      return;
    }

    expensesBody.innerHTML = expenses
      .map(
        (expense) => `
      <tr>
        <td>${escapeHTML(formatActivityDate(expense.createdAt))}</td>
        <td>${escapeHTML(expense.name || "N/A")}</td>
        <td>${escapeHTML(expense.category || "Other")}</td>
        <td>${formatCurrency(expense.amount)}</td>
        <td>${escapeHTML(expense.paymentMethod || "N/A")}</td>
        <td>${escapeHTML(expense.userId?.fullName || "Unknown Staff")}</td>

        <td class="expense-actions">
  <button
    type="button"
    class="expense-edit-btn"
    onclick="editExpense('${expense._id}')"
    title="Edit expense"
  >
    <i class="fa-solid fa-pen-to-square"></i>
  </button>

  <button
    type="button"
    class="expense-delete-btn"
    onclick="deleteExpense('${expense._id}')"
    title="Delete expense"
  >
    <i class="fa-solid fa-trash"></i>
  </button>
</td>

      </tr>
    `,
      )
      .join("");
  } catch (error) {
    console.error("Expenses loading error:", error);

    expensesBody.innerHTML = `
      <tr><td colspan="7">Unable to load expenses. Please try again.</td></tr>
    `;
  }
}

// ========================================
// EXPENSE MANAGEMENT CONTROLS
// ========================================

function initializeExpenseControls() {
  const refreshButton = document.getElementById("refresh-expenses-btn");
  const applyFilterButton = document.getElementById("apply-expense-filter");

  // Refresh expenses
  if (refreshButton && !refreshButton.dataset.initialized) {
    refreshButton.dataset.initialized = "true";

    refreshButton.addEventListener("click", async () => {
      refreshButton.disabled = true;
      refreshButton.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i> Refreshing...
      `;

      try {
        await loadExpenses();
      } finally {
        refreshButton.disabled = false;
        refreshButton.innerHTML = `
          <i class="fa-solid fa-rotate"></i> Refresh
        `;
      }
    });
  }

  // Apply date and category filters
  if (applyFilterButton && !applyFilterButton.dataset.initialized) {
    applyFilterButton.dataset.initialized = "true";

    applyFilterButton.addEventListener("click", () => {
      const from = document.getElementById("expense-date-from").value;
      const to = document.getElementById("expense-date-to").value;

      if (from && to && new Date(from) > new Date(to)) {
        alert("The starting date cannot be later than the ending date.");
        return;
      }

      loadExpenses();
    });
  }
}

initializeExpenseControls();

// ========================================
// EXPENSE NOTIFICATIONS
// ========================================

function showExpenseToast(message, type = "success") {
  Toastify({
    text: message,
    duration: 3000,
    gravity: "top",
    position: "right",
    close: true,
    style: {
      background: type === "success" ? "#198754" : "#dc3545",
    },
  }).showToast();
}

// ========================================
// EDIT EXPENSE
// ========================================

window.editExpense = function (expenseId) {
  const expense = (window.allExpenses || []).find(
    (item) => String(item._id) === String(expenseId),
  );

  if (!expense) {
    showExpenseToast("Expense record not found.", "error");
    return;
  }

  document.getElementById("edit-expense-id").value = expense._id;
  document.getElementById("edit-expense-name").value = expense.name || "";
  document.getElementById("edit-expense-category").value =
    expense.category || "Other";
  document.getElementById("edit-expense-amount").value = expense.amount || "";
  document.getElementById("edit-expense-payment").value =
    expense.paymentMethod || "Cash";
  document.getElementById("edit-expense-description").value =
    expense.description || "";

  document.getElementById("edit-expense-modal").style.display = "flex";
};

// ========================================
// CLOSE EDIT EXPENSE MODAL
// ========================================

function closeExpenseModal() {
  document.getElementById("edit-expense-modal").style.display = "none";
}

document
  .getElementById("close-expense-modal")
  ?.addEventListener("click", closeExpenseModal);

document
  .getElementById("cancel-expense-edit")
  ?.addEventListener("click", closeExpenseModal);

document
  .getElementById("edit-expense-modal")
  ?.addEventListener("click", (event) => {
    if (event.target.id === "edit-expense-modal") {
      closeExpenseModal();
    }
  });

// ========================================
// SAVE EDITED EXPENSE
// ========================================

document
  .getElementById("edit-expense-form")
  ?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = getToken();
    const expenseId = document.getElementById("edit-expense-id").value;

    if (!token) {
      showExpenseToast(
        "Your session has expired. Please log in again.",
        "error",
      );
      return;
    }

    const amount = Number(document.getElementById("edit-expense-amount").value);

    const expenseData = {
      name: document.getElementById("edit-expense-name").value.trim(),
      category: document.getElementById("edit-expense-category").value,
      amount,
      paymentMethod: document.getElementById("edit-expense-payment").value,
      description: document
        .getElementById("edit-expense-description")
        .value.trim(),
    };

    if (!expenseData.name || !Number.isFinite(amount) || amount <= 0) {
      showExpenseToast("Please enter valid expense details.", "error");
      return;
    }

    const saveButton = document.getElementById("save-expense-edit");

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
      const response = await fetch(
        `${backendURL}/api/admin/expenses/${encodeURIComponent(expenseId)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(expenseData),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update expense.");
      }

      closeExpenseModal();

      await loadExpenses();

      showExpenseToast("Expense updated successfully!");
    } catch (error) {
      console.error("Update expense error:", error);
      showExpenseToast(error.message || "Failed to update expense.", "error");
    } finally {
      saveButton.disabled = false;
      saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
    }
  });

// ========================================
// DELETE EXPENSE
// ========================================

window.deleteExpense = function (expenseId) {
  if (document.getElementById("delete-expense-confirm")) return;

  const popup = document.createElement("div");
  popup.id = "delete-expense-confirm";

  popup.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.55);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 100000;
    padding: 20px;
  `;

  popup.innerHTML = `
    <div style="
      background: white;
      padding: 28px;
      border-radius: 12px;
      width: 100%;
      max-width: 380px;
      text-align: center;
    ">
      <div style="font-size: 32px; color: #dc3545; margin-bottom: 12px;">
        <i class="fa-solid fa-trash"></i>
      </div>

      <h3 style="color: #17345f; margin-bottom: 10px;">
        Delete Expense?
      </h3>

      <p style="color: #666; margin-bottom: 22px;">
        Are you sure you want to permanently delete this expense?
        This action cannot be undone.
      </p>

      <div style="display: flex; gap: 10px;">
        <button type="button" id="cancel-delete-expense"
          style="flex:1; padding:11px; border:0; border-radius:6px; cursor:pointer;">
          Cancel
        </button>

        <button type="button" id="confirm-delete-expense"
          style="flex:1; padding:11px; background:#dc3545; color:white; border:0; border-radius:6px; cursor:pointer;">
          Delete
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(popup);

  document.getElementById("cancel-delete-expense").onclick = () => {
    popup.remove();
  };

  document.getElementById("confirm-delete-expense").onclick = async () => {
    const token = getToken();

    if (!token) {
      popup.remove();
      showExpenseToast(
        "Your session has expired. Please log in again.",
        "error",
      );
      return;
    }

    const deleteButton = document.getElementById("confirm-delete-expense");

    deleteButton.disabled = true;
    deleteButton.textContent = "Deleting...";

    try {
      const response = await fetch(
        `${backendURL}/api/admin/expenses/${encodeURIComponent(expenseId)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete expense.");
      }

      popup.remove();

      await loadExpenses();

      showExpenseToast("Expense deleted successfully!");
    } catch (error) {
      console.error("Delete expense error:", error);

      popup.remove();

      showExpenseToast(error.message || "Failed to delete expense.", "error");
    }
  };
};

// ========================================
// LOAD SHOP REVENUE SUMMARY
// ========================================

async function loadShopRevenue() {
  const token = getToken();

  if (!token) return;

  setText("shop-total-revenue", "Loading...");
  setText("shop-items-sold", "Loading...");
  setText("shop-transactions", "Loading...");
  setText("best-selling-shop-item", "Loading...");
  setText("best-selling-shop-item-quantity", "Loading...");

  try {
    const response = await fetch(`${backendURL}/api/admin/shop-revenue`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load shop revenue.");
    }

    setText("shop-total-revenue", formatCurrency(data.totalRevenue));

    setText("shop-items-sold", data.totalItemsSold ?? 0);

    setText("shop-transactions", data.totalTransactions ?? 0);

    if (data.bestSellingShopItem) {
      setText("best-selling-shop-item", data.bestSellingShopItem._id);

      setText(
        "best-selling-shop-item-quantity",
        `${data.bestSellingShopItem.quantitySold} items sold`,
      );
    } else {
      setText("best-selling-shop-item", "--");

      setText("best-selling-shop-item-quantity", "No sales recorded yet");
    }
  } catch (error) {
    console.error("Shop revenue loading error:", error);

    setText("shop-total-revenue", "--");
    setText("shop-items-sold", "--");
    setText("shop-transactions", "--");
    setText("best-selling-shop-item", "--");

    setText("best-selling-shop-item-quantity", "Unable to load shop revenue");
  }
}

// ========================================
// LOAD DRINK REVENUE SUMMARY
// ========================================

async function loadDrinkRevenue() {
  const token = getToken();

  if (!token) return;

  setText("drink-total-revenue", "Loading...");
  setText("drink-items-sold", "Loading...");
  setText("drink-transactions", "Loading...");
  setText("best-selling-drink", "Loading...");
  setText("best-selling-drink-quantity", "Loading...");

  try {
    const response = await fetch(`${backendURL}/api/admin/drink-revenue`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load drink revenue.");
    }

    setText("drink-total-revenue", formatCurrency(data.totalRevenue));

    setText("drink-items-sold", data.totalItemsSold ?? 0);

    setText("drink-transactions", data.totalTransactions ?? 0);

    if (data.bestSellingDrink) {
      setText("best-selling-drink", data.bestSellingDrink._id);

      setText(
        "best-selling-drink-quantity",
        `${data.bestSellingDrink.quantitySold} drinks sold`,
      );
    } else {
      setText("best-selling-drink", "--");
      setText("best-selling-drink-quantity", "No sales recorded yet");
    }
  } catch (error) {
    console.error("Drink revenue loading error:", error);

    setText("drink-total-revenue", "--");
    setText("drink-items-sold", "--");
    setText("drink-transactions", "--");
    setText("best-selling-drink", "--");
    setText("best-selling-drink-quantity", "Unable to load drink revenue");
  }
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

    // ADMIN NAME
    const fullName = data.user.fullName || "Administrator";

    setText("admin-name", fullName);
    updateWelcomeGreeting(fullName);

    // ADMIN PROFILE IMAGE
    const adminImage = document.getElementById("admin-profile-image");

    if (adminImage) {
      adminImage.src =
        data.user.profileImage || "../images/business-logocompany9.png";

      adminImage.onerror = function () {
        this.onerror = null;
        this.src = "../images/business-logocompany9.png";
      };
    }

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

// ==========================================
// LOAD STAFF ACCOUNTS
// ==========================================

async function loadStaff() {
  const tbody = document.getElementById("staff-table-body");

  if (!tbody) return;

  try {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">Loading staff accounts...</td>
      </tr>
    `;

    const response = await fetch(`${backendURL}/api/admin/staff`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load staff.");
    }

    allStaff = data.staff || [];

    // Update summary cards
    setText("total-staff-count", allStaff.length);

    setText(
      "total-admin-count",
      allStaff.filter((user) => user.role === "admin").length,
    );

    setText(
      "total-regular-staff",
      allStaff.filter((user) => user.role === "staff").length,
    );

    // Get search and role filter values
    const searchInput = document.getElementById("staff-search");
    const roleFilter = document.getElementById("staff-role-filter");

    const searchTerm = searchInput?.value.trim().toLowerCase() || "";
    const selectedRole = roleFilter?.value || "all";

    // Apply search and role filters
    const filteredStaff = allStaff.filter((user) => {
      const matchesSearch =
        (user.fullName || "").toLowerCase().includes(searchTerm) ||
        (user.email || "").toLowerCase().includes(searchTerm) ||
        (user.phone || "").toLowerCase().includes(searchTerm);

      const matchesRole = selectedRole === "all" || user.role === selectedRole;

      return matchesSearch && matchesRole;
    });

    if (!filteredStaff.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">No matching staff accounts found.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filteredStaff
      .map((user) => {
        // Account status
        const isActive = user.isActive !== false;

        const statusBadge = isActive
          ? `<span class="staff-status-badge staff-status-active">Active</span>`
          : `<span class="staff-status-badge staff-status-inactive">Inactive</span>`;

        // Role badge
        const roleBadge =
          user.role === "admin"
            ? `<span class="staff-role-badge staff-role-admin">Administrator</span>`
            : `<span class="staff-role-badge staff-role-regular">Staff</span>`;

        // Activate / Deactivate button
        const statusButton = isActive
          ? `
            <button
              type="button"
              class="staff-status-toggle-btn staff-deactivate-btn"
              data-user-id="${escapeHTML(user._id)}"
              data-is-active="true"
              title="Deactivate Account"
            >
              <i class="fa-solid fa-user-slash"></i>
              Deactivate
            </button>
          `
          : `
            <button
              type="button"
              class="staff-status-toggle-btn staff-activate-btn"
              data-user-id="${escapeHTML(user._id)}"
              data-is-active="false"
              title="Activate Account"
            >
              <i class="fa-solid fa-user-check"></i>
              Activate
            </button>
          `;

        return `
          <tr>
            <td>${escapeHTML(user.fullName || "-")}</td>

            <td>${escapeHTML(user.email || "-")}</td>

            <td>${escapeHTML(user.phone || "-")}</td>

            <td>${roleBadge}</td>

            <td>${statusBadge}</td>

            <td>
              <div class="expense-actions">

                <button
                  type="button"
                  class="staff-view-btn"
                  data-user-id="${escapeHTML(user._id)}"
                  title="View Staff Details"
                >
                  <i class="fa-solid fa-eye"></i>
                </button>

                <button
                  type="button"
                  class="staff-edit-btn"
                  data-user-id="${escapeHTML(user._id)}"
                  title="Edit Staff Information"
                >
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>

                ${statusButton}

              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  } catch (error) {
    console.error("Staff loading error:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="6">Unable to load staff accounts.</td>
      </tr>
    `;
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
          Authorization: `Bearer ${token}`,
        },
      },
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

    salesBody.innerHTML = sales
      .map(
        (sale) => `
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
    `,
      )
      .join("");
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
    const response = await fetch(`${backendURL}/api/admin/food-revenue`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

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
        `${data.bestSellingFood.quantitySold} portions sold`,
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
        loadDailyActivity(),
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
          loadDailyActivity(),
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
        loadDailyActivity(),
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
        foodDateTo?.value || "",
      ),
      loadFoodRevenue(),
    ]);
  } catch (error) {
    console.error("Food data refresh error:", error);
  } finally {
    refreshFoodBtn.disabled = false;
  }
});

// ========================================
// REFRESH DRINKS MANAGEMENT DATA
// ========================================

const refreshDrinksBtn = document.getElementById("refresh-drinks-btn");

refreshDrinksBtn?.addEventListener("click", async () => {
  refreshDrinksBtn.disabled = true;

  try {
    await Promise.all([
      loadDrinkSales(
        drinkDateFilter?.value || "all",
        drinkDateFrom?.value || "",
        drinkDateTo?.value || "",
      ),
      loadDrinkRevenue(),
    ]);
  } catch (error) {
    console.error("Drinks data refresh error:", error);
  } finally {
    refreshDrinksBtn.disabled = false;
  }
});

// ========================================
// REFRESH SHOP MANAGEMENT DATA
// ========================================

const refreshShopBtn = document.getElementById("refresh-shop-btn");

refreshShopBtn?.addEventListener("click", async () => {
  refreshShopBtn.disabled = true;

  try {
    await Promise.all([
      loadShopSales(
        shopDateFilter?.value || "all",
        shopDateFrom?.value || "",
        shopDateTo?.value || "",
      ),
      loadShopRevenue(),
    ]);
  } catch (error) {
    console.error("Shop data refresh error:", error);
  } finally {
    refreshShopBtn.disabled = false;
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
// DRINK SALES DATE FILTERS
// ========================================

const drinkDateFilter = document.getElementById("drink-date-filter");
const drinkCustomDateRange = document.getElementById("drink-custom-date-range");
const drinkDateFrom = document.getElementById("drink-date-from");
const drinkDateTo = document.getElementById("drink-date-to");
const applyDrinkDateFilter = document.getElementById("apply-drink-date-filter");

// Show or hide custom date fields
drinkDateFilter?.addEventListener("change", () => {
  const isCustom = drinkDateFilter.value === "custom";

  if (drinkCustomDateRange) {
    drinkCustomDateRange.hidden = !isCustom;
  }
});

// Apply selected date filter
applyDrinkDateFilter?.addEventListener("click", async () => {
  const period = drinkDateFilter.value;

  const from = drinkDateFrom.value;
  const to = drinkDateTo.value;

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

  applyDrinkDateFilter.disabled = true;

  try {
    await loadDrinkSales(period, from, to);
  } finally {
    applyDrinkDateFilter.disabled = false;
  }
});

// ========================================
// SHOP SALES DATE FILTERS
// ========================================

const shopDateFilter = document.getElementById("shop-date-filter");
const shopCustomDateRange = document.getElementById("shop-custom-date-range");
const shopDateFrom = document.getElementById("shop-date-from");
const shopDateTo = document.getElementById("shop-date-to");
const applyShopDateFilter = document.getElementById("apply-shop-date-filter");

// Show or hide custom date fields
shopDateFilter?.addEventListener("change", () => {
  const isCustom = shopDateFilter.value === "custom";

  if (shopCustomDateRange) {
    shopCustomDateRange.hidden = !isCustom;
  }
});

// Apply selected date filter
applyShopDateFilter?.addEventListener("click", async () => {
  const period = shopDateFilter.value;

  const from = shopDateFrom.value;
  const to = shopDateTo.value;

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

  applyShopDateFilter.disabled = true;

  try {
    await loadShopSales(period, from, to);
  } finally {
    applyShopDateFilter.disabled = false;
  }
});

// ===== LOGOUT WITH CUSTOM CONFIRMATION =====

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    // Prevent multiple confirmation popups
    if (document.getElementById("logout-confirm-popup")) return;

    const popup = document.createElement("div");
    popup.id = "logout-confirm-popup";

    popup.innerHTML = `
      <div class="logout-confirm-card">
        <div class="logout-confirm-icon">
          <i class="fa-solid fa-right-from-bracket"></i>
        </div>

        <h3>Sign Out?</h3>

        <p>Are you sure you want to sign out of your account?</p>

        <div class="logout-confirm-actions">
          <button type="button" id="cancel-logout">
            Cancel
          </button>

          <button type="button" id="confirm-logout">
            Yes, Logout
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(popup);

    // Cancel logout
    document.getElementById("cancel-logout").onclick = () => {
      popup.remove();
    };

    // Confirm logout
    document.getElementById("confirm-logout").onclick = () => {
      localStorage.removeItem("userToken");
      localStorage.removeItem("userId");
      localStorage.removeItem("userRole");

      sessionStorage.clear();

      Toastify({
        text: "Logged out successfully!",
        duration: 1200,
        gravity: "top",
        position: "right",
        style: {
          background: "#198754",
        },
      }).showToast();

      setTimeout(() => {
        window.location.replace("../index.html");
      }, 1200);
    };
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
      loadDailyActivity(),

      // Drinks Management
      loadDrinkSales(),
      loadDrinkRevenue(),

      // Shop Management
      loadShopSales(),
      loadShopRevenue(),

      loadExpenses(),
    ]);
  } catch (error) {
    console.error("Dashboard initialization error:", error);
  }
}

initializeDashboard();

// ========================================
// REPORTS & ANALYTICS
// ========================================

// Store the latest report for export and printing
let currentReportsData = null;
let currentReportPeriod = "";

// Reports elements
const reportsDateFilter = document.getElementById("reports-date-filter");
const reportsDateFrom = document.getElementById("reports-date-from");
const reportsDateTo = document.getElementById("reports-date-to");
const reportsCustomDateRange = document.getElementById(
  "reports-custom-date-range",
);

const applyReportsFilterBtn = document.getElementById("apply-reports-filter");

const refreshReportsBtn = document.getElementById("refresh-reports-btn");

// ========================================
// SHOW / HIDE CUSTOM DATE FILTER
// ========================================

if (reportsDateFilter) {
  reportsDateFilter.addEventListener("change", () => {
    if (reportsCustomDateRange) {
      reportsCustomDateRange.hidden = reportsDateFilter.value !== "custom";
    }
  });
}

// ========================================
// LOAD REPORTS
// ========================================

async function loadReports() {
  const token = getToken();

  if (!token) {
    console.error("No authentication token found.");
    return;
  }

  if (!reportsDateFilter) return;

  const period = reportsDateFilter.value || "month";

  const params = new URLSearchParams();
  params.set("period", period);

  if (period === "custom") {
    const from = reportsDateFrom?.value;
    const to = reportsDateTo?.value;

    if (!from || !to) {
      console.error("Please select both custom dates.");
      return;
    }

    if (from > to) {
      console.error("The start date cannot be after the end date.");
      return;
    }

    params.set("from", from);
    params.set("to", to);
  }

  try {
    if (refreshReportsBtn) {
      refreshReportsBtn.disabled = true;
    }

    const response = await fetch(
      `${backendURL}/api/admin/reports?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load reports.");
    }
    currentReportsData = data;
    currentReportPeriod = period;

    // Summary statistics
    const statistics = data.statistics;
    const breakdown = data.revenueBreakdown;
    const financial = data.financialOverview;

    setText("reports-total-revenue", formatCurrency(statistics.totalRevenue));

    setText("reports-total-expenses", formatCurrency(statistics.totalExpenses));

    setText("reports-net-profit", formatCurrency(statistics.netProfit));

    setText("reports-total-bookings", statistics.totalBookings);

    // Revenue breakdown
    setText(
      "reports-booking-revenue",
      formatCurrency(breakdown.bookingRevenue),
    );

    setText("reports-food-revenue", formatCurrency(breakdown.foodRevenue));

    setText("reports-drink-revenue", formatCurrency(breakdown.drinkRevenue));

    setText("reports-shop-revenue", formatCurrency(breakdown.shopRevenue));

    // Update charts
    updateRevenueBreakdownChart(breakdown);
    updateFinancialOverviewChart(financial);

    // Load detailed transactions using the same date filter
    await loadReportTransactions();
  } catch (error) {
    console.error("Reports loading error:", error);
  } finally {
    if (refreshReportsBtn) {
      refreshReportsBtn.disabled = false;
    }
  }
}

// ========================================
// REVENUE BREAKDOWN CHART
// ========================================

function updateRevenueBreakdownChart(breakdown) {
  const canvas = document.getElementById("revenueBreakdownChart");

  if (!canvas || typeof Chart === "undefined") return;

  if (
    revenueBreakdownChart &&
    typeof revenueBreakdownChart.destroy === "function"
  ) {
    revenueBreakdownChart.destroy();
  }

  revenueBreakdownChart = null;
  revenueBreakdownChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: ["Room Bookings", "Food Sales", "Drinks Sales", "Shop Sales"],

      datasets: [
        {
          label: "Revenue (GH₵)",
          data: [
            breakdown.bookingRevenue,
            breakdown.foodRevenue,
            breakdown.drinkRevenue,
            breakdown.shopRevenue,
          ],
          backgroundColor: ["#17345f", "#41679c", "#28a745", "#e0a800"],
          borderRadius: 7,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: false,
        },
      },

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// ==========================================
// STAFF MANAGEMENT EVENTS
// ==========================================

// Staff search filter
const staffSearch = document.getElementById("staff-search");

if (staffSearch) {
  staffSearch.addEventListener("input", loadStaff);
}

// Staff role filter
const staffRoleFilter = document.getElementById("staff-role-filter");

if (staffRoleFilter) {
  staffRoleFilter.addEventListener("change", loadStaff);
}

// ========================================
// LOAD DETAILED TRANSACTIONS
// ========================================

async function loadReportTransactions() {
  const token = getToken();
  const tbody = document.getElementById("reports-transactions-body");

  if (!token || !tbody || !reportsDateFilter) return;

  const period = reportsDateFilter.value || "month";

  const params = new URLSearchParams();
  params.set("period", period);

  if (period === "custom") {
    const from = reportsDateFrom?.value;
    const to = reportsDateTo?.value;

    if (!from || !to || from > to) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">Please select a valid date range.</td>
        </tr>
      `;
      return;
    }

    params.set("from", from);
    params.set("to", to);
  }

  tbody.innerHTML = `
    <tr>
      <td colspan="5">Loading transactions...</td>
    </tr>
  `;

  try {
    const response = await fetch(
      `${backendURL}/api/admin/transactions?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load transactions.");
    }

    allReportTransactions = data.transactions || [];

    renderReportTransactions();
  } catch (error) {
    console.error("Transaction loading error:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="5">Unable to load transactions. Please try again.</td>
      </tr>
    `;
  }
}

// ========================================
// TRANSACTION SEARCH AND FILTER VARIABLES
// ========================================

let allReportTransactions = [];

const transactionSearchInput = document.getElementById(
  "reports-transaction-search",
);

const transactionCategoryFilter = document.getElementById(
  "reports-transaction-category",
);

function renderReportTransactions() {
  const tbody = document.getElementById("reports-transactions-body");
  if (!tbody) return;

  const searchTerm = (transactionSearchInput?.value || "").trim().toLowerCase();

  const selectedCategory = transactionCategoryFilter?.value || "all";

  const filteredTransactions = allReportTransactions.filter((transaction) => {
    const matchesCategory =
      selectedCategory === "all" ||
      (selectedCategory === "expense"
        ? transaction.type === "Expense"
        : transaction.category === selectedCategory);

    const searchableText = [
      transaction.customer,
      transaction.type,
      transaction.category,
      transaction.description,
      transaction.paymentMethod,
    ]
      .join(" ")
      .toLowerCase();

    return matchesCategory && searchableText.includes(searchTerm);
  });

  const total = filteredTransactions.reduce(
    (sum, transaction) => sum + (Number(transaction.amount) || 0),
    0,
  );

  setText("reports-transaction-count", filteredTransactions.length);
  setText("reports-transaction-total", formatCurrency(total));

  if (!filteredTransactions.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">No matching transactions found.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filteredTransactions
    .map(
      (transaction) => `
    <tr>
      <td>
        ${escapeHTML(new Date(transaction.date).toLocaleDateString("en-GH"))}
      </td>

      <td>${escapeHTML(transaction.type)}</td>

      <td>${escapeHTML(transaction.category)}</td>

      <td>${escapeHTML(transaction.description)}</td>

      <td>${formatCurrency(transaction.amount)}</td>
    </tr>
  `,
    )
    .join("");
}

// Transaction search listener
if (transactionSearchInput) {
  transactionSearchInput.addEventListener("input", renderReportTransactions);
}

// Transaction category filter listener
if (transactionCategoryFilter) {
  transactionCategoryFilter.addEventListener(
    "change",
    renderReportTransactions,
  );
}

// ========================================
// FINANCIAL OVERVIEW CHART
// ========================================

function updateFinancialOverviewChart(financial) {
  const canvas = document.getElementById("financialOverviewChart");

  if (!canvas || typeof Chart === "undefined") return;

  if (
    financialOverviewChart &&
    typeof financialOverviewChart.destroy === "function"
  ) {
    financialOverviewChart.destroy();
  }

  financialOverviewChart = null;
  financialOverviewChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: ["Revenue", "Expenses", "Net Profit"],

      datasets: [
        {
          label: "Amount (GH₵)",
          data: [financial.revenue, financial.expenses, financial.profit],
          backgroundColor: ["#28a745", "#dc3545", "#17345f"],
          borderRadius: 7,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: false,
        },
      },

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// ========================================
// REPORT BUTTON EVENTS
// ========================================

if (applyReportsFilterBtn) {
  applyReportsFilterBtn.addEventListener("click", loadReports);
}

if (refreshReportsBtn) {
  refreshReportsBtn.addEventListener("click", loadReports);
}

// ========================================
// INITIAL REPORT LOAD
// ========================================

loadReports();

// ========================================
// REPORT EXPORT - CSV / EXCEL
// ========================================

const exportReportsBtn = document.getElementById("export-reports-btn");
const printReportsBtn = document.getElementById("print-reports-btn");

function getReportPeriodLabel() {
  const period = currentReportPeriod;

  if (period === "custom") {
    return `${reportsDateFrom?.value || ""} to ${reportsDateTo?.value || ""}`;
  }

  const labels = {
    all: "All Time",
    today: "Today",
    week: "This Week",
    month: "This Month",
    year: "This Year",
  };

  return labels[period] || period;
}

function exportReportsToCSV() {
  if (!currentReportsData) {
    alert("Please load a report before exporting.");
    return;
  }

  const { statistics, revenueBreakdown } = currentReportsData;

  const rows = [
    ["ROYAL GEORGE GUESTHOUSE"],
    ["FINANCIAL REPORT"],
    ["Report Period", getReportPeriodLabel()],
    ["Generated On", new Date().toLocaleString("en-GH")],
    [],
    ["FINANCIAL SUMMARY"],
    ["Description", "Amount (GHS)"],
    ["Total Revenue", statistics.totalRevenue],
    ["Total Expenses", statistics.totalExpenses],
    ["Estimated Net Profit", statistics.netProfit],
    ["Total Bookings", statistics.totalBookings],
    [],
    ["REVENUE BREAKDOWN"],
    ["Department", "Revenue (GHS)"],
    ["Room Bookings", revenueBreakdown.bookingRevenue],
    ["Food Sales", revenueBreakdown.foodRevenue],
    ["Drinks Sales", revenueBreakdown.drinkRevenue],
    ["Shop Sales", revenueBreakdown.shopRevenue],
  ];

  const csvContent = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value ?? "");
          return `"${text.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `Royal-George-Report-${new Date().toISOString().slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

// ========================================
// PRINT / SAVE REPORT AS PDF
// ========================================

function printReportsAsPDF() {
  if (!currentReportsData) {
    alert("Please load a report before printing.");
    return;
  }

  const { statistics, revenueBreakdown } = currentReportsData;

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow pop-ups to print your report.");
    return;
  }

  const money = (amount) => formatCurrency(amount);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Royal George Guesthouse Financial Report</title>

      <style>
        body {
          font-family: Arial, sans-serif;
          color: #222;
          padding: 35px;
          max-width: 900px;
          margin: auto;
        }

        .report-header {
          text-align: center;
          border-bottom: 3px solid #17345f;
          padding-bottom: 20px;
          margin-bottom: 25px;
        }

        .report-header h1 {
          color: #17345f;
          margin-bottom: 8px;
        }

        .report-header p {
          color: #666;
          margin: 5px 0;
        }

        h2 {
          color: #17345f;
          margin-top: 30px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }

        th, td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }

        th {
          background: #17345f;
          color: white;
        }

        .total-row {
          font-weight: bold;
          background: #f1f4f8;
        }

        .profit {
          color: #198754;
        }

        .footer {
          margin-top: 45px;
          padding-top: 15px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #777;
          font-size: 12px;
        }

        @media print {
          body {
            padding: 0;
          }

          button {
            display: none;
          }
        }
      </style>
    </head>

    <body>

      <div class="report-header">
        <h1>ROYAL GEORGE GUESTHOUSE</h1>
        <h2>Financial Report</h2>
        <p>Report Period: ${escapeHTML(getReportPeriodLabel())}</p>
        <p>Generated: ${escapeHTML(new Date().toLocaleString("en-GH"))}</p>
      </div>

      <h2>Financial Summary</h2>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Amount</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>Total Revenue</td>
            <td>${money(statistics.totalRevenue)}</td>
          </tr>

          <tr>
            <td>Total Expenses</td>
            <td>${money(statistics.totalExpenses)}</td>
          </tr>

          <tr class="total-row">
            <td>Estimated Net Profit</td>
            <td class="profit">${money(statistics.netProfit)}</td>
          </tr>

          <tr>
            <td>Total Bookings</td>
            <td>${statistics.totalBookings}</td>
          </tr>
        </tbody>
      </table>

      <h2>Revenue Breakdown</h2>

      <table>
        <thead>
          <tr>
            <th>Department</th>
            <th>Revenue</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>Room Bookings</td>
            <td>${money(revenueBreakdown.bookingRevenue)}</td>
          </tr>

          <tr>
            <td>Food Sales</td>
            <td>${money(revenueBreakdown.foodRevenue)}</td>
          </tr>

          <tr>
            <td>Drinks Sales</td>
            <td>${money(revenueBreakdown.drinkRevenue)}</td>
          </tr>

          <tr>
            <td>Shop Sales</td>
            <td>${money(revenueBreakdown.shopRevenue)}</td>
          </tr>
        </tbody>
      </table>

      <div class="footer">
        Royal George Guesthouse | Internal Financial Report
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>

    </body>
    </html>
  `);

  printWindow.document.close();
}

// ========================================
// EXPORT BUTTON EVENTS
// ========================================

if (exportReportsBtn) {
  exportReportsBtn.addEventListener("click", exportReportsToCSV);
}

if (printReportsBtn) {
  printReportsBtn.addEventListener("click", printReportsAsPDF);
}

// ==========================================
// STAFF DETAILS MODAL
// ==========================================

const staffModal = document.getElementById("staff-modal");

function openStaffDetails(user) {
  if (!user || !staffModal) return;

  document.getElementById("staff-detail-name").textContent =
    user.fullName || "-";

  document.getElementById("staff-detail-email").textContent = user.email || "-";

  document.getElementById("staff-detail-phone").textContent = user.phone || "-";

  document.getElementById("staff-detail-role").textContent = user.role || "-";

  const createdDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-GH", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  document.getElementById("staff-detail-date").textContent = createdDate;

  staffModal.style.display = "flex";
}

// VIEW BUTTON EVENT
const staffTableBody = document.getElementById("staff-table-body");

if (staffTableBody) {
  staffTableBody.addEventListener("click", (event) => {
    const viewButton = event.target.closest(".staff-view-btn");

    if (!viewButton) return;

    const userId = viewButton.dataset.userId;

    const selectedStaff = allStaff.find(
      (user) => String(user._id) === String(userId),
    );

    if (selectedStaff) {
      openStaffDetails(selectedStaff);
    }
  });
}

// CLOSE MODAL BUTTONS
function closeStaffModal() {
  if (staffModal) {
    staffModal.style.display = "none";
  }
}

document
  .getElementById("close-staff-modal")
  ?.addEventListener("click", closeStaffModal);

document
  .getElementById("close-staff-details")
  ?.addEventListener("click", closeStaffModal);

// CLOSE WHEN CLICKING OUTSIDE THE MODAL
if (staffModal) {
  staffModal.addEventListener("click", (event) => {
    if (event.target === staffModal) {
      closeStaffModal();
    }
  });
}

// ==========================================
// OPEN EDIT STAFF MODAL
// ==========================================

const editStaffModal = document.getElementById("edit-staff-modal");

function openEditStaffModal(user) {
  if (!user || !editStaffModal) return;

  document.getElementById("edit-staff-id").value = user._id || "";
  document.getElementById("edit-staff-name").value = user.fullName || "";
  document.getElementById("edit-staff-email").value = user.email || "";
  document.getElementById("edit-staff-phone").value = user.phone || "";

  editStaffModal.style.display = "flex";
}

// EDIT BUTTON EVENT
if (staffTableBody) {
  staffTableBody.addEventListener("click", (event) => {
    const editButton = event.target.closest(".staff-edit-btn");

    if (!editButton) return;

    const userId = editButton.dataset.userId;

    const selectedStaff = allStaff.find(
      (user) => String(user._id) === String(userId),
    );

    if (selectedStaff) {
      openEditStaffModal(selectedStaff);
    }
  });
}

// CLOSE EDIT MODAL
function closeEditStaffModal() {
  if (editStaffModal) {
    editStaffModal.style.display = "none";
  }
}

document
  .getElementById("close-edit-staff-modal")
  ?.addEventListener("click", closeEditStaffModal);

document
  .getElementById("cancel-edit-staff")
  ?.addEventListener("click", closeEditStaffModal);

// CLOSE WHEN CLICKING OUTSIDE
if (editStaffModal) {
  editStaffModal.addEventListener("click", (event) => {
    if (event.target === editStaffModal) {
      closeEditStaffModal();
    }
  });
}

// ==========================================
// ACTIVATE / DEACTIVATE STAFF ACCOUNT
// ==========================================

if (staffTableBody) {
  staffTableBody.addEventListener("click", async (event) => {
    const statusButton = event.target.closest(".staff-status-toggle-btn");

    if (!statusButton) return;

    const userId = statusButton.dataset.userId;
    const currentlyActive = statusButton.dataset.isActive === "true";

    const newStatus = !currentlyActive;

    const selectedStaff = allStaff.find(
      (user) => String(user._id) === String(userId),
    );

    if (!selectedStaff) return;

    // Prevent changing your own account status
    if (
      String(selectedStaff._id) === String(localStorage.getItem("userId")) &&
      newStatus === false
    ) {
      Toastify({
        text: "You cannot deactivate your own account.",
        duration: 3000,
        gravity: "top",
        position: "right",
        backgroundColor: "#dc3545",
      }).showToast();

      return;
    }

    const action = newStatus ? "activate" : "deactivate";

    try {
      statusButton.disabled = true;
      statusButton.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

      const response = await fetch(
        `${backendURL}/api/admin/staff/${encodeURIComponent(userId)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            isActive: newStatus,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Unable to ${action} account.`);
      }

      // Refresh staff table with updated database information
      await loadStaff();

      Toastify({
        text: data.message,
        duration: 3000,
        gravity: "top",
        position: "right",
        backgroundColor: "#198754",
      }).showToast();
    } catch (error) {
      console.error("Staff status update error:", error);

      Toastify({
        text: error.message || "Unable to update account status.",
        duration: 4000,
        gravity: "top",
        position: "right",
        backgroundColor: "#dc3545",
      }).showToast();

      await loadStaff();
    }
  });
}

// ==========================================
// SAVE EDITED STAFF INFORMATION
// ==========================================

const editStaffForm = document.getElementById("edit-staff-form");

if (editStaffForm) {
  editStaffForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userId = document.getElementById("edit-staff-id").value;
    const saveButton = document.getElementById("save-edit-staff");

    const fullName = document.getElementById("edit-staff-name").value.trim();
    const email = document.getElementById("edit-staff-email").value.trim();
    const phone = document.getElementById("edit-staff-phone").value.trim();

    if (!userId || !fullName || !email) {
      Toastify({
        text: "Please provide the full name and email address.",
        duration: 3000,
        gravity: "top",
        position: "right",
        backgroundColor: "#dc3545",
      }).showToast();

      return;
    }

    try {
      saveButton.disabled = true;
      saveButton.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

      const response = await fetch(
        `${backendURL}/api/admin/staff/${encodeURIComponent(userId)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            fullName,
            email,
            phone,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update staff information.");
      }

      // Update the local staff record.
      const index = allStaff.findIndex(
        (user) => String(user._id) === String(userId),
      );

      if (index !== -1) {
        allStaff[index] = {
          ...allStaff[index],
          ...data.user,
        };
      }

      closeEditStaffModal();

      // Refresh the staff table.
      await loadStaff();

      Toastify({
        text: data.message || "Staff information updated successfully.",
        duration: 3000,
        gravity: "top",
        position: "right",
        backgroundColor: "#198754",
      }).showToast();
    } catch (error) {
      console.error("Update staff error:", error);

      Toastify({
        text: error.message || "Unable to update staff information.",
        duration: 4000,
        gravity: "top",
        position: "right",
        backgroundColor: "#dc3545",
      }).showToast();
    } finally {
      saveButton.disabled = false;
      saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
    }
  });
}

const refreshStaffBtn = document.getElementById("refresh-staff-btn");

if (refreshStaffBtn) {
  refreshStaffBtn.addEventListener("click", () => {
    loadStaff();
  });
}

// ==========================================
// ATTENDANCE MANAGEMENT
// ==========================================

let attendanceInitialized = false;

// ==========================================
// LOAD ATTENDANCE OVERVIEW
// ==========================================

async function loadAttendanceOverview() {
  const token = getToken();

  if (!token) return;

  const onDutyBody = document.getElementById("attendance-on-duty-body");

  if (onDutyBody) {
    onDutyBody.innerHTML = `
      <tr><td colspan="5">Loading staff attendance...</td></tr>
    `;
  }

  try {
    const response = await fetch(
      `${backendURL}/api/admin/attendance/overview`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load attendance overview.");
    }

    setText("attendance-active-count", data.activeStaff ?? 0);
    setText("attendance-present-count", data.presentToday ?? 0);
    setText("attendance-late-count", data.lateToday ?? 0);

    const onDuty = data.onDuty || [];

    if (!onDutyBody) return;

    if (onDuty.length === 0) {
      onDutyBody.innerHTML = `
        <tr>
          <td colspan="5">No staff are currently on duty.</td>
        </tr>
      `;
      return;
    }

    onDutyBody.innerHTML = onDuty
      .map(
        (record) => `
      <tr>
        <td>${escapeHTML(record.staffName || "Unknown Staff")}</td>

        <td>
          ${escapeHTML(record.shift === "day" ? "Day Shift" : "Night Shift")}
        </td>

        <td>${escapeHTML(formatAttendanceTime(record.clockIn))}</td>

        <td>${escapeHTML(record.workDate || "-")}</td>

        <td>
          <span class="attendance-status status-duty">
            On Duty
          </span>
        </td>
      </tr>
    `,
      )
      .join("");
  } catch (error) {
    console.error("Attendance overview error:", error);

    if (onDutyBody) {
      onDutyBody.innerHTML = `
        <tr>
          <td colspan="5">Unable to load staff currently on duty.</td>
        </tr>
      `;
    }
  }
}

// ==========================================
// ATTENDANCE DATE AND TIME FORMATTING
// ==========================================

function formatAttendanceTime(date) {
  if (!date) return "--";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "--";

  return new Intl.DateTimeFormat("en-GH", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Accra",
  }).format(parsedDate);
}

function formatAttendanceDate(date) {
  if (!date) return "--";

  const parsedDate = new Date(`${date}T12:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(parsedDate);
}

// ==========================================
// LOAD STAFF INTO ATTENDANCE FILTER
// ==========================================

async function loadAttendanceStaffFilter() {
  const staffFilter = document.getElementById("attendance-staff-filter");

  if (!staffFilter) return;

  const token = getToken();

  if (!token) return;

  try {
    const response = await fetch(`${backendURL}/api/admin/staff`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load staff.");
    }

    const currentSelection = staffFilter.value;

    const staff = (data.users || []).filter(
      (user) =>
        ["staff", "admin"].includes(user.role) && user.isActive !== false,
    );

    staffFilter.innerHTML = `
      <option value="all">All Staff</option>
      ${staff
        .map(
          (user) => `
        <option value="${escapeHTML(user._id)}">
          ${escapeHTML(user.fullName || "Unnamed Staff")}
        </option>
      `,
        )
        .join("")}
    `;

    if (
      currentSelection !== "all" &&
      staff.some((user) => String(user._id) === currentSelection)
    ) {
      staffFilter.value = currentSelection;
    }
  } catch (error) {
    console.error("Attendance staff filter error:", error);
  }
}

// ==========================================
// LOAD ATTENDANCE RECORDS
// ==========================================

async function loadAttendanceRecords() {
  const tbody = document.getElementById("attendance-records-body");

  if (!tbody) return;

  const token = getToken();

  if (!token) {
    tbody.innerHTML = `
      <tr><td colspan="8">Please log in again.</td></tr>
    `;
    return;
  }

  tbody.innerHTML = `
    <tr><td colspan="8">Loading attendance records...</td></tr>
  `;

  try {
    const period =
      document.getElementById("attendance-period-filter")?.value || "today";

    const staffId =
      document.getElementById("attendance-staff-filter")?.value || "all";

    const shift =
      document.getElementById("attendance-shift-filter")?.value || "all";

    const status =
      document.getElementById("attendance-status-filter")?.value || "all";

    const params = new URLSearchParams({ period });

    if (staffId !== "all") params.set("staffId", staffId);
    if (shift !== "all") params.set("shift", shift);
    if (status !== "all") params.set("status", status);

    if (period === "custom") {
      const from = document.getElementById("attendance-date-from")?.value;
      const to = document.getElementById("attendance-date-to")?.value;

      if (!from || !to) {
        tbody.innerHTML = `
          <tr><td colspan="8">Please select both custom dates.</td></tr>
        `;
        return;
      }

      if (from > to) {
        tbody.innerHTML = `
          <tr><td colspan="8">The start date cannot be later than the end date.</td></tr>
        `;
        return;
      }

      params.set("from", from);
      params.set("to", to);
    }

    const response = await fetch(
      `${backendURL}/api/admin/attendance?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load attendance records.");
    }

    const records = data.records || [];

    setText(
      "attendance-average-hours",
      Number(data.averageWorkingHours || 0).toFixed(2),
    );

    setText(
      "attendance-results-count",
      `${data.totalRecords ?? records.length} attendance records`,
    );

    if (records.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8">No attendance records found for these filters.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = records
      .map((record) => {
        const status = record.status || "incomplete";

        const statusLabels = {
          "on-duty": "On Duty",
          present: "Present",
          late: "Late",
          incomplete: "Incomplete",
        };

        const statusClasses = {
          "on-duty": "status-duty",
          present: "status-present",
          late: "status-late",
          incomplete: "status-incomplete",
        };

        return `
        <tr>
          <td>${escapeHTML(record.staffName || "Unknown Staff")}</td>

          <td>${escapeHTML(formatAttendanceDate(record.workDate))}</td>

          <td>
            ${escapeHTML(record.shift === "day" ? "Day Shift" : "Night Shift")}
          </td>

          <td>${escapeHTML(formatAttendanceTime(record.clockIn))}</td>

          <td>${escapeHTML(formatAttendanceTime(record.clockOut))}</td>

          <td>${Number(record.workingHours || 0).toFixed(2)} hrs</td>

          <td>${Number(record.lateMinutes || 0)}</td>

          <td>
            <span class="attendance-status ${statusClasses[status] || "status-incomplete"}">
              ${escapeHTML(statusLabels[status] || status)}
            </span>
          </td>
        </tr>
      `;
      })
      .join("");
  } catch (error) {
    console.error("Attendance records error:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="8">Unable to load attendance records. Please try again.</td>
      </tr>
    `;
  }
}

// ==========================================
// INITIALIZE ATTENDANCE MANAGEMENT
// ==========================================

async function initializeAttendanceManagement() {
  if (!document.getElementById("attendance")) return;

  await Promise.all([
    loadAttendanceOverview(),
    loadAttendanceStaffFilter(),
    loadAttendanceRecords(),
  ]);

  attendanceInitialized = true;
}

// ==========================================
// ATTENDANCE FILTER CONTROLS
// ==========================================

const attendancePeriodFilter = document.getElementById(
  "attendance-period-filter",
);

const attendanceCustomDates = document.getElementById(
  "attendance-custom-dates",
);

attendancePeriodFilter?.addEventListener("change", () => {
  if (attendanceCustomDates) {
    attendanceCustomDates.style.display =
      attendancePeriodFilter.value === "custom" ? "grid" : "none";
  }
});

document
  .getElementById("apply-attendance-filters")
  ?.addEventListener("click", async () => {
    await loadAttendanceRecords();
  });

document
  .getElementById("refresh-attendance-btn")
  ?.addEventListener("click", async () => {
    const button = document.getElementById("refresh-attendance-btn");

    button.disabled = true;

    try {
      await Promise.all([
        loadAttendanceOverview(),
        loadAttendanceStaffFilter(),
        loadAttendanceRecords(),
      ]);
    } finally {
      button.disabled = false;
    }
  });

// ==========================================
// OPEN ATTENDANCE SECTION
// ==========================================

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="#attendance"]');

  if (!link) return;

  setTimeout(() => {
    initializeAttendanceManagement();
  }, 100);
});

// ==========================================
// DIRECT ATTENDANCE PAGE LOAD
// ==========================================

if (window.location.hash === "#attendance") {
  initializeAttendanceManagement();
}



// ========================================
// SETTINGS - GUESTHOUSE INFORMATION
// ========================================

document.addEventListener("click", (event) => {
  const settingsButton = event.target.closest(".settings-open-btn");

  if (!settingsButton) return;

  const settingsType = settingsButton.dataset.settings;
  const settingsContent = document.getElementById("settings-content");

  if (!settingsContent) return;

  if (settingsType === "guesthouse") {
    settingsContent.hidden = false;

    settingsContent.innerHTML = `
      <div class="settings-panel-header">
        <div>
          <h3><i class="fa-solid fa-hotel"></i> Guesthouse Information</h3>
          <p>Update your guesthouse business details.</p>
        </div>

        <button type="button" id="close-settings-panel" class="settings-close-btn">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="guesthouse-settings-form">

        <div class="settings-form-grid">

          <div class="form-group">
            <label for="guesthouse-name">Guesthouse Name</label>
            <input
              type="text"
              id="guesthouse-name"
              placeholder="Royal George Guesthouse"
              required
            >
          </div>

          <div class="form-group">
            <label for="guesthouse-phone">Contact Phone</label>
            <input
              type="tel"
              id="guesthouse-phone"
              placeholder="Enter contact number"
            >
          </div>

          <div class="form-group">
            <label for="guesthouse-email">Email Address</label>
            <input
              type="email"
              id="guesthouse-email"
              placeholder="Enter business email"
            >
          </div>

          <div class="form-group">
            <label for="guesthouse-website">Website</label>
            <input
              type="url"
              id="guesthouse-website"
              placeholder="https://example.com"
            >
          </div>

          <div class="form-group full-width">
            <label for="guesthouse-address">Physical Address</label>
            <textarea
              id="guesthouse-address"
              rows="3"
              placeholder="Enter the guesthouse address"
            ></textarea>
          </div>

          <div class="form-group full-width">
            <label for="guesthouse-logo">Guesthouse Logo</label>
            <input
              type="file"
              id="guesthouse-logo"
              accept="image/png,image/jpeg,image/webp"
            >
            <small>Accepted formats: JPG, PNG and WEBP.</small>
          </div>

        </div>

        <div class="settings-form-actions">
          <button type="button" class="secondary-btn" id="cancel-guesthouse-settings">
            Cancel
          </button>

          <button type="submit" class="primary-btn" disabled>
            <i class="fa-solid fa-floppy-disk"></i>
            Save Changes
          </button>
        </div>

        <p class="settings-notice">
          Saving will be enabled after the guesthouse settings API is connected.
        </p>

      </form>
    `;

    settingsContent.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
  else if (settingsType === "account") {
  settingsContent.hidden = false;

  settingsContent.innerHTML = `
    <div class="settings-panel-header">
      <div>
        <h3>
          <i class="fa-solid fa-user-gear"></i>
          Admin Account
        </h3>
        <p>Manage your administrator profile and personal information.</p>
      </div>

      <button
        type="button"
        id="close-settings-panel"
        class="settings-close-btn"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <div class="admin-account-settings">
      <div class="settings-info">
        <i class="fa-solid fa-circle-user"></i>
        <div>
          <h4>Administrator Profile</h4>
          <p>Update your name, phone number, email address and profile picture.</p>
        </div>
      </div>

      <a
        href="../Pages/Profile/profile.html"
        class="settings-open-btn"
      >
        Manage Admin Profile
        <i class="fa-solid fa-arrow-right"></i>
      </a>
    </div>
  `;

  settingsContent.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

else if (settingsType === "security") {
  settingsContent.hidden = false;

  settingsContent.innerHTML = `
    <div class="settings-panel-header">
      <div>
        <h3>
          <i class="fa-solid fa-shield-halved"></i>
          Security Settings
        </h3>
        <p>Manage your administrator password and account security.</p>
      </div>

      <button
        type="button"
        id="close-settings-panel"
        class="settings-close-btn"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <div class="security-settings-panel">

      <div class="security-info">
        <i class="fa-solid fa-lock"></i>
        <div>
          <h4>Change Password</h4>
          <p>
            Use a strong password to protect your administrator account.
            Your current password is required.
          </p>
        </div>
      </div>

      <form id="admin-change-password-form">

        <div class="form-group">
          <label for="current-password">Current Password</label>
          <input
            type="password"
            id="current-password"
            placeholder="Enter your current password"
            required
          >
        </div>

        <div class="form-group">
          <label for="new-password">New Password</label>
          <input
            type="password"
            id="new-password"
            placeholder="Enter your new password"
            minlength="8"
            required
          >
        </div>

        <div class="form-group">
          <label for="confirm-password">Confirm New Password</label>
          <input
            type="password"
            id="confirm-password"
            placeholder="Confirm your new password"
            minlength="8"
            required
          >
        </div>

        <div class="security-form-actions">
          <button type="reset" class="secondary-btn">
            Clear Fields
          </button>

          <button type="submit" class="primary-btn">
            <i class="fa-solid fa-key"></i>
            Update Password
          </button>
        </div>

        <p id="password-change-message" class="security-message"></p>

      </form>
    </div>
  `;

  settingsContent.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

else if (settingsType === "attendance") {
  settingsContent.hidden = false;

  settingsContent.innerHTML = `
    <div class="settings-panel-header">
      <div>
        <h3>
          <i class="fa-solid fa-clock"></i>
          Attendance Configuration
        </h3>
        <p>Manage staff shifts and late-arrival rules.</p>
      </div>

      <button
        type="button"
        id="close-settings-panel"
        class="settings-close-btn"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <div class="attendance-settings-panel">

      <div class="attendance-settings-info">
        <i class="fa-solid fa-calendar-check"></i>
        <div>
          <h4>Shift Schedule</h4>
          <p>
            Set the official starting times for day and night shifts.
            Times use Ghana local time (Africa/Accra).
          </p>
        </div>
      </div>

      <form id="attendance-settings-form">

        <div class="attendance-config-grid">

          <div class="attendance-config-card">
            <div class="attendance-config-heading">
              <i class="fa-solid fa-sun"></i>
              <h4>Day Shift</h4>
            </div>

            <div class="form-group">
              <label for="day-shift-start">Shift Start Time</label>
              <input
                type="time"
                id="day-shift-start"
                value="06:00"
                required
              >
            </div>

            <p class="attendance-config-note">
              Current schedule: 6:00 AM
            </p>
          </div>

          <div class="attendance-config-card">
            <div class="attendance-config-heading">
              <i class="fa-solid fa-moon"></i>
              <h4>Night Shift</h4>
            </div>

            <div class="form-group">
              <label for="night-shift-start">Shift Start Time</label>
              <input
                type="time"
                id="night-shift-start"
                value="18:00"
                required
              >
            </div>

            <p class="attendance-config-note">
              Current schedule: 6:00 PM
            </p>
          </div>

        </div>

        <div class="attendance-grace-card">
          <div class="attendance-config-heading">
            <i class="fa-solid fa-hourglass-half"></i>
            <h4>Late Arrival Grace Period</h4>
          </div>

          <p>
            How many minutes after the official shift start should
            staff be allowed before being marked late?
          </p>

          <div class="form-group">
            <label for="attendance-grace-period">
              Grace Period (Minutes)
            </label>

            <input
              type="number"
              id="attendance-grace-period"
              min="0"
              max="180"
              value="30"
              required
            >
          </div>

          <div class="grace-example">
            <i class="fa-solid fa-circle-info"></i>
            <span>
              Example: With a 30-minute grace period, a 6:00 AM
              shift becomes late after 6:30 AM.
            </span>
          </div>
        </div>

        <div class="attendance-settings-actions">
          <button
            type="reset"
            class="secondary-btn"
          >
            Reset Fields
          </button>

          <button
            type="submit"
            class="primary-btn"
            disabled
          >
            <i class="fa-solid fa-floppy-disk"></i>
            Save Configuration
          </button>
        </div>

        <p class="attendance-settings-notice">
          Saving will be enabled after the attendance configuration
          API is connected.
        </p>

      </form>
    </div>
  `;

  settingsContent.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

else if (settingsType === "preferences") {
  settingsContent.innerHTML = `
    <div class="settings-panel-header">
      <div>
        <h3>System Preferences</h3>
        <p>Configure how information is displayed throughout the system.</p>
      </div>

      <button type="button" class="settings-close-btn" id="close-settings-panel">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <div class="system-preferences-panel">

      <div class="settings-info">
        <i class="fa-solid fa-circle-info"></i>
        <p>
          These preferences control the currency, timezone and date
          format used throughout the guesthouse management system.
        </p>
      </div>

      <form id="system-preferences-form">

        <div class="preference-field">
          <label for="system-currency">Currency</label>
          <select id="system-currency" required>
            <option value="GHS" selected>GHS - Ghana Cedi (₵)</option>
            <option value="USD">USD - US Dollar ($)</option>
            <option value="GBP">GBP - British Pound (£)</option>
            <option value="EUR">EUR - Euro (€)</option>
            <option value="NGN">NGN - Nigerian Naira (₦)</option>
          </select>
          <small>Used when displaying payments, revenue and expenses.</small>
        </div>

        <div class="preference-field">
          <label for="system-timezone">Timezone</label>
          <select id="system-timezone" required>
            <option value="Africa/Accra" selected>
              Africa/Accra (GMT)
            </option>
            <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
            <option value="Europe/London">Europe/London</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Asia/Dubai">Asia/Dubai</option>
          </select>
          <small>Used for displaying dates and times in the system.</small>
        </div>

        <div class="preference-field">
          <label for="system-date-format">Date Format</label>
          <select id="system-date-format" required>
            <option value="DD/MM/YYYY" selected>DD/MM/YYYY (26/12/2026)</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY (12/26/2026)</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-26)</option>
          </select>
          <small>Controls how dates are displayed throughout the dashboard.</small>
        </div>

        <div id="preferences-message"></div>

        <div class="settings-form-actions">
          <button type="reset" class="secondary-btn">
            <i class="fa-solid fa-rotate-left"></i>
            Reset Fields
          </button>

          <button type="submit" class="primary-btn" disabled>
            <i class="fa-solid fa-save"></i>
            Save Preferences
          </button>
        </div>

      </form>
    </div>
  `;
}

});

// Close settings panel
document.addEventListener("click", (event) => {
  if (
    event.target.closest("#close-settings-panel") ||
    event.target.closest("#cancel-guesthouse-settings")
  ) {
    const settingsContent = document.getElementById("settings-content");

    if (settingsContent) {
      settingsContent.hidden = true;
      settingsContent.innerHTML = "";
    }
  }
});


// ===== BOKEDGE SUPPORT POPUP =====

const supportTrigger = document.getElementById("supportTrigger");
const supportOverlay = document.getElementById("supportOverlay");
const supportClose = document.getElementById("supportClose");

supportTrigger?.addEventListener("click", () => {
    supportOverlay.classList.add("active");
});

supportClose?.addEventListener("click", () => {
    supportOverlay.classList.remove("active");
});

supportOverlay?.addEventListener("click", (e) => {
    if (e.target === supportOverlay) {
        supportOverlay.classList.remove("active");
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        supportOverlay?.classList.remove("active");
    }
});