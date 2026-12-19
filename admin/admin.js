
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

// Store all bookings retrieved from the backend
let allBookings = [];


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

  if (element) {
    element.textContent = value;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => {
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

function formatDisplayDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric"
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

  document.addEventListener("click", event => {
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
        Authorization: `Bearer ${token}`
      }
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

  try {
    const response = await fetch(`${backendURL}/api/admin/dashboard`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Your session is invalid or you do not have administrator access."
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

    // Main statistics

    setText("total-bookings", stats.totalBookings ?? 0);

    setText(
      "total-revenue",
      formatCurrency(stats.totalRevenue)
    );

    // This card displays the number of BOOKED reservations.
    // The HTML ID remains pending-bookings for compatibility.

    setText("pending-bookings", stats.bookedBookings ?? 0);

    setText("total-staff", stats.totalStaff ?? 0);


    // Booking summary

    setText("confirmed-bookings", stats.bookedBookings ?? 0);

    setText("summary-pending", stats.availableBookings ?? 0);


    // Recent bookings

    displayRecentBookings(data.recentBookings || []);

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    setText("total-bookings", "--");
    setText("total-revenue", "--");
    setText("pending-bookings", "--");
    setText("total-staff", "--");

    setText("confirmed-bookings", "--");
    setText("summary-pending", "--");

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

  if (!bookings || bookings.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">No bookings found.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = bookings.map(booking => {
    const status = booking.status || "unknown";

    const statusClass = status === "booked"
      ? "confirmed"
      : "pending";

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
  }).join("");
}


// ========================================
// LOAD ALL BOOKINGS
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
    const response = await fetch(
      `${backendURL}/api/admin/bookings`,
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
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Unable to load bookings.");
    }

    allBookings = Array.isArray(data.bookings)
      ? data.bookings
      : [];

    setText("booking-menu-count", allBookings.length);

    filterBookings();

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
  }
}


// ========================================
// FILTER BOOKINGS
// ========================================

function filterBookings() {
  const searchTerm =
    bookingSearch?.value.trim().toLowerCase() || "";

  const selectedStatus =
    bookingStatusFilter?.value || "all";

  const filteredBookings = allBookings.filter(booking => {
    const guestName = String(booking.clientName || "").toLowerCase();

    const phone = String(booking.phoneNumber || "").toLowerCase();

    const bookingId = String(booking._id || "").toLowerCase();

    const matchesSearch =
      guestName.includes(searchTerm) ||
      phone.includes(searchTerm) ||
      bookingId.includes(searchTerm);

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

  allBookingsBody.innerHTML = bookings.map(booking => {
    const status = booking.status || "unknown";

    const statusClass = status === "booked"
      ? "confirmed"
      : "pending";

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
  }).join("");

  setText(
    "booking-results-count",
    `${bookings.length} bookings found`
  );
}


// ========================================
// BOOKING VIEW AND EDIT MODAL
// ========================================

function closeBookingModal() {
  document.getElementById("booking-modal")?.remove();
}


function openBookingModal(booking, mode = "view") {
  closeBookingModal();

  const isEditing = mode === "edit";

  const fields = [
    {
      name: "clientName",
      label: "Guest Name",
      type: "text"
    },
    {
      name: "phoneNumber",
      label: "Phone Number",
      type: "tel"
    },
    {
      name: "roomBooked",
      label: "Room Booked",
      type: "text"
    },
    {
      name: "daysOfStay",
      label: "Days of Stay",
      type: "number"
    },
    {
      name: "paymentMethod",
      label: "Payment Method",
      type: "text"
    },
    {
      name: "amountPaid",
      label: "Amount Paid (GH₵)",
      type: "number"
    },
    {
      name: "arrivalDate",
      label: "Arrival Date",
      type: "date"
    },
    {
      name: "departureDate",
      label: "Departure Date",
      type: "date"
    },
    {
      name: "timeIn",
      label: "Check-in Time",
      type: "time"
    },
    {
      name: "timeOfDeparture",
      label: "Departure Time",
      type: "time"
    }
  ];

  function getFieldValue(name) {
    const value = booking[name];

    if (name === "arrivalDate" || name === "departureDate") {
      return formatDateForInput(value);
    }

    return value ?? "";
  }

  const modal = document.createElement("div");

  modal.id = "booking-modal";
  modal.className = "booking-modal";

  modal.innerHTML = `
    <div class="booking-modal-content">

      <div class="booking-modal-header">
        <div>
          <h2>${isEditing ? "Edit Booking" : "Booking Details"}</h2>

          <p>
            ${isEditing
              ? "Update reservation information."
              : "View reservation information."}
          </p>
        </div>

        <button
          type="button"
          class="modal-close-btn"
          aria-label="Close">
          &times;
        </button>
      </div>

      <form id="booking-edit-form">

        <div class="booking-form-grid">

          ${fields.map(field => `
            <div class="booking-form-group">

              <label for="edit-${field.name}">
                ${field.label}
              </label>

              <input
                type="${field.type}"
                id="edit-${field.name}"
                name="${field.name}"
                value="${escapeHTML(getFieldValue(field.name))}"
                ${field.type === "number" ? 'min="0" step="any"' : ""}
                ${isEditing ? "" : "disabled"}
              >

            </div>
          `).join("")}

          <div class="booking-form-group">

            <label for="edit-status">
              Booking Status
            </label>

            <select
              id="edit-status"
              name="status"
              ${isEditing ? "" : "disabled"}>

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

        <div class="booking-modal-footer">

          <button
            type="button"
            class="secondary-btn modal-cancel-btn">
            ${isEditing ? "Cancel" : "Close"}
          </button>

          ${isEditing ? `
            <button
              type="submit"
              class="primary-btn"
              id="save-booking-btn">
              Save Changes
            </button>
          ` : `
            <button
              type="button"
              class="primary-btn modal-edit-btn">
              Edit Booking
            </button>
          `}

        </div>

      </form>

    </div>
  `;

  document.body.appendChild(modal);


  // Close buttons

  modal.querySelector(".modal-close-btn")
    .addEventListener("click", closeBookingModal);

  modal.querySelector(".modal-cancel-btn")
    .addEventListener("click", closeBookingModal);


  // Close when clicking outside the modal

  modal.addEventListener("click", event => {
    if (event.target === modal) {
      closeBookingModal();
    }
  });


  // View mode: switch to edit mode

  if (!isEditing) {
    modal.querySelector(".modal-edit-btn")
      .addEventListener("click", () => {
        openBookingModal(booking, "edit");
      });

    return;
  }


  // Edit mode: save booking

  const form = document.getElementById("booking-edit-form");

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const saveButton = document.getElementById("save-booking-btn");

    const token = getToken();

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
    updates.amountPaid = Number(updates.amountPaid);


    // Required fields

    if (
      !updates.clientName ||
      !updates.phoneNumber ||
      !updates.roomBooked
    ) {
      alert("Please complete the guest name, phone number, and room.");

      return;
    }


    // Validate numeric fields

    if (
      !Number.isFinite(updates.daysOfStay) ||
      updates.daysOfStay < 0 ||
      !Number.isFinite(updates.amountPaid) ||
      updates.amountPaid < 0
    ) {
      alert("Days of stay and amount paid must be valid non-negative numbers.");

      return;
    }


    // Validate booking dates

    if (
      updates.arrivalDate &&
      updates.departureDate &&
      new Date(updates.departureDate) < new Date(updates.arrivalDate)
    ) {
      alert("Departure date cannot be before arrival date.");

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
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify(updates)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update booking."
        );
      }

      alert("Booking updated successfully!");

      closeBookingModal();

      // Reload both the booking table and dashboard statistics

      await Promise.all([
        loadAllBookings(),
        loadDashboardStats()
      ]);

    } catch (error) {
      console.error("Update booking error:", error);

      alert(error.message || "Something went wrong while updating.");

      saveButton.disabled = false;
      saveButton.textContent = "Save Changes";
    }
  });
}


// ========================================
// BOOKING ACTION BUTTON EVENTS
// ========================================

if (allBookingsBody) {
  allBookingsBody.addEventListener("click", event => {
    const viewButton = event.target.closest(".view-booking-btn");

    const editButton = event.target.closest(".edit-booking-btn");

    if (!viewButton && !editButton) return;

    const clickedButton = viewButton || editButton;

    const bookingId = clickedButton.dataset.id;

    const booking = allBookings.find(
      item => String(item._id) === String(bookingId)
    );

    if (!booking) {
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
}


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
        loadAllBookings()
      ]);
    } finally {
      if (icon) {
        icon.classList.remove("fa-spin");
      }

      refreshBtn.disabled = false;
    }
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

  if (!isAdmin) return;

  await Promise.all([
    loadDashboardStats(),
    loadAllBookings()
  ]);
}

initializeDashboard();
