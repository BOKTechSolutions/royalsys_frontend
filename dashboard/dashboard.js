const API_BASE = "https://rg-backend-iinternal.onrender.com/api";

// ======================================
// DROPDOWN HELPERS
// Use "Name", or ["Saved value", "Label shown"] when they differ
// ======================================
function options(items) {
  return items
    .map((item) => {
      const [value, label] = Array.isArray(item) ? item : [item, item];
      return `<option value="${value}">${label}</option>`;
    })
    .join("");
}

function optionGroups(groups) {
  return Object.entries(groups)
    .map(([title, items]) => `<optgroup label="${title}">${options(items)}</optgroup>`)
    .join("");
}

const ROOM_NUMBERS = Array.from({ length: 24 }, (_, i) => i + 1);

const FOOD_MENU = {
  "Fufu Dishes": [
    "Fufu with Palmnut soup", "Fufu with Groundnut soup", "Fufu with Ebunuebunu soup",
    "Fufu with Goat light soup", "Fufu with Chicken light soup",
    "Fufu with Beef light soup", "Fufu with Lamb light soup",
  ],
  "Banku Dishes": [
    "Banku with Okra stew", "Banku with Palmnut soup", "Banku with Groundnut soup",
    "Banku with Ebunuebunu soup", "Banku with Goat light soup",
    "Banku with Chicken light soup", "Banku with Beef light soup",
    "Banku with Grilled Tilapia & red/black sauce",
  ],
  "Rice Balls Dishes": [
    "Rice balls with Palmnut soup", "Rice balls with Groundnut soup",
    "Rice balls with Ebunuebunu soup", "Rice balls with Goat light soup",
    "Rice balls with Chicken light soup", "Rice balls with Beef light soup",
  ],
  "Rice Dishes": [
    "Fried rice + fish", "Fried rice + chicken", "Jollof + grilled fish",
    "Jollof + grilled chicken", "Plain rice + soup", "Plain rice + palava sauce",
    "Plain rice and egg stew", "Plain rice and tomato stew", "Assorted rice",
    ["Plain rice and Stew", "Plain rice and stew"],
  ],
  "Yam &amp; Plantain Dishes": [
    "Fried Yam + grilled tilapia", "Fried yam + chicken", "Boiled yam + soup",
    "Boiled yam + palava sauce", "Boiled yam + abomu",
    "Apem ampasie + palava sauce", "Apem ampasie + abomu",
  ],
  "Other Local Dishes": [
    "Aprapransa", "Gari foto + fish", "Gari foto + chicken", "Gizzard meals", "Indomie",
  ],
  "Continental Dishes": [
    "Pasta",
    ["Roast chicken and vegetables", "Roast chicken + vegetables"],
    "Roast meal, roast potatoes",
  ],
};

const DRINK_MENU = {
  "1: Beers": [
    "Shandy", "Club - B", "Club - S", "Original - B", "Original - S", "Guinness",
    "Hunters", "Savana", ["Orijin", "ORIJIN"], "Eagle", "Budweiser",
    ["Carisberg", "Carlsberg"],
  ],
  "2: Soft drinks": [
    "Pet malt", "Bottled malt", "Can malt", ["Betta-malt", "Beta-malt"],
    ["Can Coke", "Can-Coke"], "Pet Coke", "Pet Fanta", "Bel-Active", "BB Cocktail",
  ],
  "3: Milk Shakes": ["Vitamilk"],
  "4: Energy Drinks": ["Lucozade", "Redbull", "Vody"],
  "5: Spirits": ["Jackdaniels", "Vodka", "SmirnOFF", "Kiss"],
  "6: Carton Drinks": ["Don-simon", "Cerease", "Frutelli", "Tampico"],
  "7: Water": ["Medium Water", "Big Water"],
};

const SHOP_ITEMS = [
  "Sure Spray Women", "Sure Spray Men", "Body Splash Women", "Body Splash Men",
  "Nivea Roll-on", "Sponge", "Kiss Condom", "Fiesta Condom", "Pepsodent Medium",
  "VIP Toothbrushes", "Colgate Toothbrush", "Yazz Toothbrush", "Baby Oil Small",
  "Baby Oil Big", "London Biscuit", "Nutrisnax Biscuit", "Milk Shortcake Big",
  "Milk Shortcake Small", "Perk Biscuit", "Mentos Tablet", "Mentos Sachet",
  "Nkatie Burger Big", "Nkatie Burger Small", "3to perfume",
];

const EXPENSE_CATEGORIES = [
  "Utilities", "Salaries", "Maintenance", "Supplies", "Food Purchases",
  "Transportation", "Internet", "Other",
];

const PAYMENT_OPTIONS = options(["Cash", "Mobile Money"]);

// Shared price + quantity inputs (decimals such as 12.50 are allowed)
function priceAndQuantity(prefix) {
  return `
    <label for="${prefix}Price">Price (GH₵)</label>
    <input type="number" id="${prefix}Price" placeholder="Enter Price" min="0.01" step="0.01" required>

    <label for="${prefix}Quantity">Quantity</label>
    <input type="number" id="${prefix}Quantity" placeholder="Enter Quantity" min="1" step="1" required>
  `;
}

// ======================================
// SECTION TEMPLATES
// ======================================
const sections = {
  booking: `
    <h3>Booking Section</h3>
    <form id="bookingForm">
      <div class="form-group">
        <label for="clientName">Client Name</label>
        <input type="text" id="clientName" placeholder="Enter Client Name" required>
      </div>
      <div class="form-group">
        <label for="phoneNumber">Phone Number</label>
        <input type="tel" id="phoneNumber" placeholder="Enter Phone Number" required>
      </div>
      <div class="form-group">
        <label for="daysOfStay">Days of Stay</label>
        <input type="number" id="daysOfStay" placeholder="Enter Days of Stay" min="1" step="1" required>
      </div>
      <div class="form-group">
        <label for="paymentMethod">Payment Method</label>
        <select id="paymentMethod">${options([["cash", "Cash"], ["momo", "Mobile Money"]])}</select>
      </div>
      <div class="form-group">
        <label for="amountPaid">Amount Paid (GH₵)</label>
        <input type="number" id="amountPaid" placeholder="Enter Amount Paid" min="0" step="0.01" required>
      </div>
      <div class="form-group">
        <label for="roomBooked">Room Booked</label>
        <select id="roomBooked" required>
          <option value="" disabled selected>Select a room</option>
          ${options(ROOM_NUMBERS.map((n) => `Room ${n}`))}
          <option value="Conference Hall">Conference Hall</option>
        </select>
      </div>
      <div class="form-group">
        <label for="arrivalDate">Date of Arrival</label>
        <input type="date" id="arrivalDate" required>
      </div>
      <div class="form-group">
        <label for="timeIn">Time-in (Check-in Time)</label>
        <input type="time" id="timeIn" required>
      </div>
      <div class="form-group">
        <label for="departureDate">Date of Departure</label>
        <input type="date" id="departureDate" required>
      </div>
      <div class="form-group">
        <label for="timeOfDeparture">Time of Departure</label>
        <input type="time" id="timeOfDeparture" required>
      </div>
      <div class="form-group full-width">
        <button type="submit">Save Booking</button>
      </div>
    </form>
  `,

  history: `
    <h3>Booking History</h3>
    <form id="historyForm">
      <label for="search">Search by Client Name</label>
      <input type="text" id="search" placeholder="Enter Client Name">
      <button type="submit">Search</button>
    </form>
    <div id="historyResults"></div>
  `,

  food: `
    <h3>Foods</h3>
    <form id="foodForm">
      <label for="foodItem">Select Food Item</label>
      <select id="foodItem" required>
        <option value="">-- Select a Food --</option>
        ${optionGroups(FOOD_MENU)}
      </select>
      ${priceAndQuantity("food")}
      <button type="submit">Save Food</button>
    </form>
  `,

  drinks: `
    <h3>Drinks</h3>
    <form id="drinkForm">
      <label for="drinkItem">Select Drink</label>
      <select id="drinkItem" required>
        <option value="">-- Select a Drink --</option>
        ${optionGroups(DRINK_MENU)}
      </select>
      ${priceAndQuantity("drink")}
      <label for="drinkPaymentMethod">Payment Method</label>
      <select id="drinkPaymentMethod" required>${PAYMENT_OPTIONS}</select>
      <button type="submit">Record Drink Purchase</button>
    </form>
  `,

  rooms: `
    <h3>Room Status Panel</h3>
    <div id="roomsPanel" class="rooms-grid">
      ${ROOM_NUMBERS.map((n) => `
        <div class="room-card" id="room-${n}" data-room="${n}" data-booked="false" data-ready="false">
          <h4>Room ${n}</h4>
          <p>Status: <span class="status-text">Not Booked</span></p>
          <button onclick="toggleBooking(${n})">Book Now</button>
          <button onclick="toggleClean(${n})">Mark Cleaned</button>
          <button onclick="toggleReady(${n})">Ready for Booking</button>
        </div>
      `).join("")}
    </div>
  `,

  shop: `
    <h3>Shop Items</h3>
    <form id="shopForm">
      <label for="shopItem">Item Name</label>
      <select id="shopItem" required>
        <option value="">-- Select Item --</option>
        ${options(SHOP_ITEMS)}
      </select>
      ${priceAndQuantity("shop")}
      <label for="shopPaymentMethod">Payment Method</label>
      <select id="shopPaymentMethod" required>${PAYMENT_OPTIONS}</select>
      <button type="submit">Record Shop Purchase</button>
    </form>
  `,

  expenses: `
    <h3>Record New Expense</h3>
    <form id="expenseForm">
      <label for="expenseName">Expense Name</label>
      <input type="text" id="expenseName" placeholder="e.g. Electricity Bill" required>

      <label for="expenseCategory">Expense Category</label>
      <select id="expenseCategory" required>
        <option value="">Select Category</option>
        ${options(EXPENSE_CATEGORIES)}
      </select>

      <label for="expenseAmount">Amount (GH₵)</label>
      <input type="number" id="expenseAmount" placeholder="Enter amount" min="0.01" step="0.01" required>

      <label for="expensePaymentMethod">Payment Method</label>
      <select id="expensePaymentMethod" required>
        <option value="">Select Payment Method</option>
        ${PAYMENT_OPTIONS}
      </select>

      <label for="expenseDescription">Additional Description</label>
      <textarea id="expenseDescription" placeholder="Additional details (optional)" rows="3"></textarea>

      <button type="submit">Save Expense</button>
    </form>
  `,
};

// ======================================
// SHOW A SECTION
// ======================================
function showSection(section) {
  const content = document.getElementById("dynamicContent");

  if (!sections[section]) {
    console.error("Unknown section:", section);
    content.innerHTML = "<h3>Section not found</h3>";
    return;
  }

  content.innerHTML = sections[section];

  if (section === "history") {
    setupHistorySearch();
  } else if (formConfigs[section]) {
    setupForm(formConfigs[section]);
  }
}

// ======================================
// FORM SETTINGS
// ======================================
const getValue = (id) => document.getElementById(id).value.trim();

function saleData(prefix) {
  return {
    name: getValue(`${prefix}Item`),
    price: parseFloat(getValue(`${prefix}Price`)),
    quantity: parseInt(getValue(`${prefix}Quantity`), 10),
  };
}

const formConfigs = {
  booking: {
    formId: "bookingForm",
    endpoint: "bookings",
    busyText: "Saving...",
    successMsg: "Booking saved successfully!",
    getData: () => ({
      clientName: getValue("clientName"),
      phoneNumber: getValue("phoneNumber"),
      daysOfStay: parseInt(getValue("daysOfStay"), 10),
      paymentMethod: getValue("paymentMethod"),
      amountPaid: parseFloat(getValue("amountPaid")),
      roomBooked: getValue("roomBooked"),
      arrivalDate: getValue("arrivalDate"),
      departureDate: getValue("departureDate"),
      timeIn: formatTimeTo24Hour(getValue("timeIn")),
      timeOfDeparture: formatTimeTo24Hour(getValue("timeOfDeparture")),
    }),
  },
  food: {
    formId: "foodForm",
    endpoint: "food-sales",
    busyText: "Recording Sale...",
    successMsg: "Food purchase recorded successfully!",
    getData: () => saleData("food"),
  },
  drinks: {
    formId: "drinkForm",
    endpoint: "drink-sales",
    busyText: "Recording...",
    successMsg: "Drink purchase recorded successfully!",
    getData: () => ({ ...saleData("drink"), paymentMethod: getValue("drinkPaymentMethod") }),
  },
  shop: {
    formId: "shopForm",
    endpoint: "shop-sales",
    busyText: "Recording...",
    successMsg: "Shop purchase recorded successfully!",
    getData: () => ({ ...saleData("shop"), paymentMethod: getValue("shopPaymentMethod") }),
  },
  expenses: {
    formId: "expenseForm",
    endpoint: "expenses",
    busyText: "Saving...",
    successMsg: "Expense saved successfully!",
    getData: () => ({
      name: getValue("expenseName"),
      category: getValue("expenseCategory"),
      amount: parseFloat(getValue("expenseAmount")),
      paymentMethod: getValue("expensePaymentMethod"),
      description: getValue("expenseDescription"),
    }),
  },
};

function setupForm({ formId, endpoint, busyText, successMsg, getData }) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = busyText;

    try {
      await sendFormData(form, getData(), endpoint, successMsg);
    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });
}




// ======================================
// TOAST NOTIFICATIONS
// ======================================
function showNotification(message, type = "success") {
  if (typeof Toastify === "undefined") {
    console.error("Toastify library is not loaded.");
    alert(message);
    return;
  }

  Toastify({
    text: message,
    duration: 3500,
    close: true,
    gravity: "top",
    position: "right",
    stopOnFocus: true,
    style: {
      background: type === "error"
        ? "#e74c3c"
        : "#27ae60",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
    },
  }).showToast();
}


// ======================================
// SEND FORM DATA
// ======================================
async function readResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { error: text || "Unexpected server response" };
  }
}

async function sendFormData(form, data, endpoint, successMsg) {
  const token = localStorage.getItem("userToken");

  if (!token) {
    showNotification("Your session has expired. Please log in again.", "error");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await readResponse(response);

    if (!response.ok) {
      showNotification(
        result.error || result.message || `Request failed (${response.status})`,
        "error"
      );
      return;
    }

    showNotification(successMsg, "success");
    form.reset();
  } catch (error) {
    console.error("Save error:", error);
    showNotification("Unable to connect to the server. Please try again.", "error");
  }
}

// ======================================
// BOOKING HISTORY
// ======================================
function escapeHTML(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (char) => map[char]);
}

function bookingCard(booking) {
  return `
    <div class="booking-card">
      <h4>${escapeHTML(booking.clientName)}</h4>
      <p><strong>Phone:</strong> ${escapeHTML(booking.phoneNumber)}</p>
      <p><strong>Room:</strong> ${escapeHTML(booking.roomBooked)}</p>
      <p><strong>Arrival:</strong> ${formatDate(booking.arrivalDate)} at ${escapeHTML(formatTimeTo24Hour(booking.timeIn))}</p>
      <p><strong>Departure:</strong> ${formatDate(booking.departureDate)} at ${escapeHTML(formatTimeTo24Hour(booking.timeOfDeparture))}</p>
      <p><strong>Days of Stay:</strong> ${escapeHTML(booking.daysOfStay)}</p>
      <p><strong>Payment:</strong> ${escapeHTML(booking.paymentMethod)}</p>
      <p><strong>Amount Paid:</strong> GH₵${Number(booking.amountPaid || 0).toLocaleString()}</p>
    </div>
  `;
}


function setupHistorySearch() {
  const form = document.getElementById("historyForm");
  const resultsBox = document.getElementById("historyResults");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = getValue("search");
    const token = localStorage.getItem("userToken");
    const button = form.querySelector('button[type="submit"]');

    if (!query) {
      showNotification("Please enter a client name to search.", "error");
      return;
    }

    if (!token) {
      showNotification("You must be logged in to search bookings.", "error");
      return;
    }

    button.disabled = true;
    button.textContent = "Searching...";

    try {
      const response = await fetch(
        `${API_BASE}/bookings/search?clientName=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const results = await readResponse(response);

      if (
        !response.ok ||
        !results.success ||
        !Array.isArray(results.bookings)
      ) {
        showNotification(
          "Error: " +
          (results.error || results.message || `Request failed (${response.status})`),
          "error"
        );
        return;
      }

      const bookings = results.bookings;

      resultsBox.innerHTML = bookings.length
        ? bookings.map(bookingCard).join("")
        : "<p>No bookings found for that name.</p>";

    } catch (error) {
      console.error("Error fetching history:", error);
      showNotification("Failed to fetch booking history.", "error");

    } finally {
      button.disabled = false;
      button.textContent = "Search";
    }
  });
}


// ======================================
// HELPERS
// ======================================
function formatTimeTo24Hour(timeStr) {
  if (!timeStr) return "";
  if (!timeStr.includes(" ")) return timeStr;

  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (modifier.toLowerCase() === "pm" && hours < 12) {
    hours += 12;
  } else if (modifier.toLowerCase() === "am" && hours === 12) {
    hours = 0;
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (!dateString || Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// OPEN SIGN OUT MODAL
function logout() {
    document.getElementById("logoutModal").classList.add("show");
}

// CLOSE SIGN OUT MODAL
function closeLogoutModal() {
    document.getElementById("logoutModal").classList.remove("show");
}

// CONFIRM SIGN OUT
function confirmLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("userId");

    sessionStorage.clear();

    window.location.href = "../index.html";
}


// ======================================
// LOAD LOGGED-IN USER PROFILE IMAGE
// ======================================
async function loadDashboardProfileImage() {
  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("userToken");
  const userImage = document.getElementById("userImage");

  if (!userImage) {
    console.warn("Dashboard image element #userImage was not found.");
    return;
  }
  if (!userId || !token) {
    console.warn("User ID or authentication token is missing.");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/user/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error(`Profile request failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.success && data.user) {
  // Display logged-in staff member's name
  const welcomeName = document.getElementById("welcomeName");

  if (welcomeName) {
    welcomeName.textContent = data.user.fullName || "Staff";
  }

  // Load profile image
  if (data.user.profileImage) {
    userImage.src = data.user.profileImage;
  }
}
  } catch (error) {
    console.error("Failed to load dashboard profile image:", error);
  }
}

document.addEventListener("DOMContentLoaded", loadDashboardProfileImage);