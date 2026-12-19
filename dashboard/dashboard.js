function showSection(section){
  const content = document.getElementById("dynamicContent");

  // Define all sections in an object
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
                    <input type="text" id="phoneNumber" placeholder="Enter Phone Number" required>
                </div>
                <div class="form-group">
                     <label for="daysOfStay">Days of Stay</label>
                    <input type="number" id="daysOfStay" placeholder="Enter Days of Stay" required>
                </div>
                <div class="form-group">
                    <label for="paymentMethod">Payment Method</label>
                    <select id="paymentMethod">
                        <option value="cash">Cash</option>
                        <option value="momo">Mobile Money</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="amountPaid">Amount Paid</label>
                    <input type="number" id="amountPaid" placeholder="Enter Amount Paid" required>
                </div>
                <div class="form-group">
                    <label for="roomBooked">Room Booked</label>
                    <select id="roomBooked" required>
                        <option value="" disabled selected>Select a room</option>
                        <!-- Rooms 1 to 24 -->
                        <option value="Room 1">Room 1</option>
                        <option value="Room 2">Room 2</option>
                        <option value="Room 3">Room 3</option>
                        <option value="Room 4">Room 4</option>
                        <option value="Room 5">Room 5</option>
                        <option value="Room 6">Room 6</option>
                        <option value="Room 7">Room 7</option>
                        <option value="Room 8">Room 8</option>
                        <option value="Room 9">Room 9</option>
                        <option value="Room 10">Room 10</option>
                        <option value="Room 11">Room 11</option>
                        <option value="Room 12">Room 12</option>
                        <option value="Room 13">Room 13</option>
                        <option value="Room 14">Room 14</option>
                        <option value="Room 15">Room 15</option>
                        <option value="Room 16">Room 16</option>
                        <option value="Room 17">Room 17</option>
                        <option value="Room 18">Room 18</option>
                        <option value="Room 19">Room 19</option>
                        <option value="Room 20">Room 20</option>
                        <option value="Room 21">Room 21</option>
                        <option value="Room 22">Room 22</option>
                        <option value="Room 23">Room 23</option>
                        <option value="Room 24">Room 24</option>
                        <!-- Other rooms... -->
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
            <div class="booking-card"></div>
        `,

    food: `
<h3>Foods</h3>
<form id="foodForm">
    <label for="foodItem">Select Food Item</label>
    <select id="foodItem" required>
        <option value="">-- Select a Food --</option>
        <optgroup label="Fufu Dishes">
            <option value="Fufu with Palmnut soup">Fufu with Palmnut soup</option>
            <option value="Fufu with Groundnut soup">Fufu with Groundnut soup</option>
            <option value="Fufu with Ebunuebunu soup">Fufu with Ebunuebunu soup</option>
            <option value="Fufu with Goat light soup">Fufu with Goat light soup</option>
            <option value="Fufu with Chicken light soup">Fufu with Chicken light soup</option>
            <option value="Fufu with Beef light soup">Fufu with Beef light soup</option>
            <option value="Fufu with Lamb light soup">Fufu with Lamb light soup</option>
        </optgroup>

        <optgroup label="Banku Dishes">
            <option value="Banku with Okra stew">Banku with Okra stew</option>
            <option value="Banku with Palmnut soup">Banku with Palmnut soup</option>
            <option value="Banku with Groundnut soup">Banku with Groundnut soup</option>
            <option value="Banku with Ebunuebunu soup">Banku with Ebunuebunu soup</option>
            <option value="Banku with Goat light soup">Banku with Goat light soup</option>
            <option value="Banku with Chicken light soup">Banku with Chicken light soup</option>
            <option value="Banku with Beef light soup">Banku with Beef light soup</option>
            <option value="Banku with Grilled Tilapia & red/black sauce">Banku with Grilled Tilapia & red/black sauce</option>
        </optgroup>
        
        <optgroup label="Rice Balls Dishes">
            <option value="Rice balls with Palmnut soup">Rice balls with Palmnut soup</option>
            <option value="Rice balls with Groundnut soup">Rice balls with Groundnut soup</option>
            <option value="Rice balls with Ebunuebunu soup">Rice balls with Ebunuebunu soup</option>
            <option value="Rice balls with Goat light soup">Rice balls with Goat light soup</option>
            <option value="Rice balls with Chicken light soup">Rice balls with Chicken light soup</option>
            <option value="Rice balls with Beef light soup">Rice balls with Beef light soup</option>
        </optgroup>

        <optgroup label="Rice Dishes">
            <option value="Fried rice +  fish">Fried rice + fish</option>
            <option value="Fried rice + chicken/ fish">Fried rice + chicken</option>
            <option value="Jollof + grilled fish">Jollof + grilled  fish</option>
            <option value="Jollof + grilled chicken">Jollof + grilled chicken</option>
            <option value="Plain rice + soup">Plain rice + soup</option>
            <option value="Plain rice + palava sauce">Plain rice + palava sauce</option>
            <option value="Plain rice and egg stew">Plain rice and egg stew</option>
            <option value="Plain rice and tomato stew">Plain rice and tomato stew</option>
            <option value="Assorted rice">Assorted rice</option>
            <option value="Plain rice and Stew">Plain rice and stew</option>
        </optgroup>

        <optgroup label="Yam & Plantain Dishes">
            <option value="Fried Yam + grilled tilapia">Fried Yam + grilled tilapia</option>
            <option value="Fried yam + chicken">Fried yam + chicken</option>
            <option value="Boiled yam + soup">Boiled yam + soup</option>
            <option value="Boiled yam + palava sauce">Boiled yam + palava sauce</option>
            <option value="Boiled yam + abomu">Boiled yam + abomu</option>
            <option value="Apem ampasie + palava sauce">Apem ampasie + palava sauce</option>
            <option value="Apem ampasie +  abomu">Apem ampasie + abomu</option>
        </optgroup>

        <optgroup label="Other Local Dishes">
            <option value="Aprapransa">Aprapransa</option>
            <option value="Gari foto + fish">Gari foto + fish </option>
            <option value="Gari foto + chicken">Gari foto + chicken</option>
            <option value="Gizzard meals">Gizzard meals</option>
            <option value="Indomie">Indomie</option>
        </optgroup>

        <optgroup label="Continental Dishes">
            <option value="Pasta">Pasta</option>
            <option value="Roast chicken and vegetables">roast chicken + vegetables</option>
            <option value="Roast meal, roast potatoes">Roast meal, roast potatoes</option>
        </optgroup>
    </select>

    <label for="foodPrice">Price</label>
    <input type="number" id="foodPrice" placeholder="Enter Price" required>

    <label for="foodQuantity">Quantity</label>
    <input type="number" id="foodQuantity" placeholder="Enter Quantity" required>

    <button type="submit">Save Food</button>
</form>

        `,

    drinks: `
            <h3>Drinks</h3>
<form id="drinkForm">
    <label for="drinkItem">Select Drink</label>
    <select id="drinkItem" required>
        <option value="">-- Select a Drink --</option>

        <optgroup label="1: Beers">
            <option value="Shandy">Shandy</option>
            <option value="Club - B">Club - B</option>
            <option value="Club - S">Club - S</option>
            <option value="Original - B">Original - B</option>
            <option value="Original - S">Original - S</option>
            <option value="Guinness">Guinness</option>
            <option value="Hunters">Hunters</option>
            <option value="Savana">Savana</option>
            <option value="Orijin">ORIJIN</option>
            <option value="Eagle">Eagle</option>
            <option value="Budweiser">Budweiser</option>
            <option value="Carisberg">Carisberg</option>
        </optgroup>

        <optgroup label="2:Soft drinks">
            <option value="Pet malt">Pet malt</option>
            <option value="Bottled malt">Bottled malt</option>
            <option value="Can malt">Can malt</option>
            <option value="Betta-malt">Beta-malt</option>
            <option value="Can Coke">Can-Coke</option>
            <option value="Pet Coke">Pet Coke</option>
            <option value="Pet Fanta">Pet Fanta</option>
            <option value="Bel-Active">Bel-Active</option>
            <option value="BB Cocktail">BB Cocktail</option>
        </optgroup>

        <optgroup label="3: Milk Shakes">
            <option value="Vitamilk">Vitamilk</option>
        </optgroup>

        <optgroup label="4: Energy Drinks">
            <option value="Lucozade">Lucozade</option>
            <option value="Redbull">Redbull</option>
            <option value="Vody">Vody</option>
        </optgroup>

        <optgroup label="5: Spirits">
            <option value="Jackdaniels">Jackdaniels</option>
            <option value="Vodka">Vodka</option>
            <option value="SmirnOFF">SmirnOFF</option>
            <option value="Kiss">Kiss</option>
        </optgroup>

        <optgroup label="6: Carton Drinks">
            <option value="Don-simon">Don-simon</option>
            <option value="Cerease">Cerease</option>
            <option value="Frutelli">Frutelli</option>
            <option value="Tampico">Tampico</option>
        </optgroup>

        <optgroup label="7: Water">
            <option value="Medium Water">Medium Water</option>
            <option value="Big Water">Big Water</option>
        </optgroup>
    </select>

    <label for="drinkPrice">Price</label>
    <input type="number" id="drinkPrice" placeholder="Enter Price" required>

    <label for="drinkQuantity">Quantity</label>
    <input type="number" id="drinkQuantity" placeholder="Enter Quantity" required>

    <button type="submit">Add Drink</button>
</form>
        `,
        rooms: `
  <h3>Room Status Panel</h3>
  <div id="roomsPanel" class="rooms-grid">
    ${[...Array(24)].map((_, i) => {
      const roomNumber = i + 1;
      return `
        <div class="room-card" id="room-${roomNumber}" data-room="${roomNumber}" data-booked="false" data-ready="false">
          <h4>Room ${roomNumber}</h4>
          <p>Status: <span class="status-text">Not Booked</span></p>
          <button onclick="toggleBooking(${roomNumber})">Book Now</button>
          <button onclick="toggleClean(${roomNumber})">Mark Cleaned</button>
          <button onclick="toggleReady(${roomNumber})">Ready for Booking</button>
        </div>
      `;
    }).join('')}
  </div>
`
,

shop: `
    <h3>Shop Items</h3>
    <form id="shopForm">
        <label for="shopItem">Item Name</label>
        <select id="shopItem" required>
            <option value="">-- Select Item --</option>
            <option value="Sure Spray Women">Sure Spray Women</option>
            <option value="Sure Spray Men">Sure Spray Men</option>
            <option value="Body Splash Women">Body Splash Women</option>
            <option value="Body Splash Men">Body Splash Men</option>
            <option value="Nivea Roll-on">Nivea Roll-on</option>
            <option value="Sponge">Sponge</option>
            <option value="Kiss Condom">Kiss Condom</option>
            <option value="Fiesta Condom">Fiesta Condom</option>
            <option value="Pepsodent Medium">Pepsodent Medium</option>
            <option value="VIP Toothbrushes">VIP Toothbrushes</option>
            <option value="Colgate Toothbrush">Colgate Toothbrush</option>
            <option value="Yazz Toothbrush">Yazz Toothbrush</option>
            <option value="Baby Oil Small">Baby Oil Small</option>
            <option value="Baby Oil Big">Baby Oil Big</option>
            <option value="London Biscuit">London Biscuit</option>
            <option value="Nutrisnax Biscuit">Nutrisnax Biscuit</option>
            <option value="Milk Shortcake Big">Milk Shortcake Big</option>
            <option value="Milk Shortcake Small">Milk Shortcake Small</option>
            <option value="Perk Biscuit">Perk Biscuit</option>
            <option value="Mentos Tablet">Mentos Tablet</option>
            <option value="Mentos Sachet">Mentos Sachet</option>
            <option value="Nkatie Burger Big">Nkatie Burger Big</option>
            <option value="Nkatie Burger Small">Nkatie Burger Small</option>
            <option value="3to perfume">3to perfume</option>
        </select>
        
        <label for="shopPrice">Price</label>
        <input type="number" id="shopPrice" placeholder="Enter Price" required>

        <label for="shopQuantity">Quantity</label>
        <input type="number" id="shopQuantity" placeholder="Enter Quantity" required>
        
        <button type="submit">Save Item</button>
    </form>
`,

expenses: `
    <h3>Expenses</h3>
    <form id="expenseForm">
        <label for="expenseName">Description</label>
        <textarea id="expenseName" placeholder="Enter description of the expense" rows="3" required></textarea>
        
        <label for="expenseAmount">Amount</label>
        <input type="number" id="expenseAmount" placeholder="Enter Amount" required>
        
        <button type="submit">Save Expense</button>
    </form>
`,

  };

  // Inject HTML content
content.innerHTML = sections[section] || "<h3>Section not found</h3>";

  // Reusable Function to Send Form Data
async function sendFormData(form, data, endpoint, successMsg) {
    const token = localStorage.getItem("userToken");

    if (!token) {
        showNotification("Your session has expired. Please log in again.", "error");
        return;
    }

    try {
        const response = await fetch(
            `https://rg-backend-iinternal.onrender.com/api/${endpoint}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(data)
            }
        );

        // Safely handle JSON and non-JSON responses
        const responseText = await response.text();
        let result = {};

        try {
            result = responseText ? JSON.parse(responseText) : {};
        } catch {
            result = { error: responseText || "Unexpected server response" };
        }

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
        showNotification(
            "Unable to connect to the server. Please try again.",
            "error"
        );
    }
}

  // Booking Form Submission
  if (section === "booking") {
    const bookingForm = document.getElementById("bookingForm");
  
    if (bookingForm) {
      bookingForm.addEventListener("submit", async (event) => {
        event.preventDefault();
  
        const submitButton = bookingForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Saving...";
  
        try {
          const bookingData = {
            clientName: document.getElementById("clientName").value.trim(),
            phoneNumber: document.getElementById("phoneNumber").value.trim(),
            daysOfStay: parseInt(document.getElementById("daysOfStay").value.trim()),
            paymentMethod: document.getElementById("paymentMethod").value.trim(),
            amountPaid: parseFloat(document.getElementById("amountPaid").value.trim()),
            roomBooked: document.getElementById("roomBooked").value.trim(),
            arrivalDate: document.getElementById("arrivalDate").value.trim(),
            departureDate: document.getElementById("departureDate").value.trim(),
            timeIn: formatTimeTo24Hour(document.getElementById("timeIn").value.trim()),
            timeOfDeparture: formatTimeTo24Hour(document.getElementById("timeOfDeparture").value.trim()),
          };
  
          await sendFormData(
            bookingForm,
            bookingData,
            "bookings",
            "Booking saved successfully!"
          );
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "Save Booking";
        }
      });
    }
  }
  

  // Food Form Submission
  if (section === "food") {
    const foodForm = document.getElementById("foodForm");
  
    if (foodForm) {
      foodForm.addEventListener("submit", async (event) => {
        event.preventDefault();
  
        const submitButton = foodForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Saving...";
  
        try {
          const foodData = {
            name: document.getElementById("foodItem").value.trim(),
            price: parseFloat(document.getElementById("foodPrice").value.trim()),
            quantity: parseInt(
              document.getElementById("foodQuantity").value.trim()
            ),
          };
  
          await sendFormData(
            foodForm,
            foodData,
            "foods",
            "Food saved successfully!"
          );
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "Save Food";
        }
      });
    }
  }
  

  // Drink Form Submission
  if (section === "drinks") {
    const drinkForm = document.getElementById("drinkForm");
  
    if (drinkForm) {
      drinkForm.addEventListener("submit", async (event) => {
        event.preventDefault();
  
        const submitButton = drinkForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Saving...";
  
        try {
          const drinkData = {
            name: document.getElementById("drinkItem").value.trim(),
            price: parseFloat(document.getElementById("drinkPrice").value.trim()),
            quantity: parseInt(
              document.getElementById("drinkQuantity").value.trim()
            ),
          };
  
          await sendFormData(
            drinkForm,
            drinkData,
            "drinks",
            "Drink saved successfully!"
          );
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "Save Drink";
        }
      });
    }
  }
  

  // Shop Item Form Submission
  if (section === "shop") {
    const shopForm = document.getElementById("shopForm");
  
    if (shopForm) {
      shopForm.addEventListener("submit", async (event) => {
        event.preventDefault();
  
        const submitButton = shopForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Saving...";
  
        try {
          const shopData = {
            name: document.getElementById("shopItem").value.trim(),
            price: parseFloat(document.getElementById("shopPrice").value.trim()),
            quantity: parseInt(
              document.getElementById("shopQuantity").value.trim()
            ),
          };
  
          await sendFormData(
            shopForm,
            shopData,
            "shop",
            "Shop item saved successfully!"
          );
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "Save Item";
        }
      });
    }
  }
  

  // Expense Form Submission
  if (section === "expenses") {
    const expenseForm = document.getElementById("expenseForm");
  
    if (expenseForm) {
      expenseForm.addEventListener("submit", async (event) => {
        event.preventDefault();
  
        const submitButton = expenseForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Saving...";
  
        try {
          const expenseData = {
            name: document.getElementById("expenseName").value.trim(),
            amount: parseFloat(
              document.getElementById("expenseAmount").value.trim()
            ),
          };
  
          await sendFormData(
            expenseForm,
            expenseData,
            "expenses",
            "Expense saved successfully!"
          );
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "Save Expense";
        }
      });
    }
  }
  

    // History Form Submission
    if (section === "history") {
      const historyForm = document.getElementById("historyForm");
      const historyResults = document.getElementById("historyResults");
    
      if (historyForm) {
        historyForm.addEventListener("submit", async (event) => {
          event.preventDefault();
    
          const searchQuery = document.getElementById("search").value.trim();
          const token = localStorage.getItem("userToken");
          const submitButton = historyForm.querySelector('button[type="submit"]');
    
          if (!searchQuery) {
            showNotification("Please enter a client name to search.", "error");
            return;
          }
    
          if (!token) {
            showNotification("You must be logged in to search bookings.", "error");
            return;
          }
    
          submitButton.disabled = true;
          submitButton.textContent = "Searching...";
    
          try {
            const response = await fetch(
              `https://rg-backend-iinternal.onrender.com/api/bookings/search?clientName=${encodeURIComponent(searchQuery)}`,
              {
                method: "GET",
                headers: {
                  "Authorization": `Bearer ${token}`,
                  "Content-Type": "application/json"
                }
              }
            );
    
            const results = await response.json();
    
            if (response.ok) {
              if (results.length === 0) {
                historyResults.innerHTML = "<p>No bookings found for that name.</p>";
              } else {
                historyResults.innerHTML = results
                  .map((booking) => `
                    <div class="booking-card">
                      <h4>${booking.clientName}</h4>
                      <p><strong>Phone:</strong> ${booking.phoneNumber}</p>
                      <p><strong>Room:</strong> ${booking.roomBooked}</p>
                      <p><strong>Arrival:</strong> ${formatDate(booking.arrivalDate)} at ${formatTimeTo24Hour(booking.timeIn)}</p>
                      <p><strong>Departure:</strong> ${formatDate(booking.departureDate)} at ${formatTimeTo24Hour(booking.timeOfDeparture)}</p>
                      <p><strong>Days of Stay:</strong> ${booking.daysOfStay}</p>
                      <p><strong>Payment:</strong> ${booking.paymentMethod}</p>
                       <p><strong>Amount Paid:</strong> GH₵${Number(booking.amountPaid).toLocaleString()}</p>
                    </div>
                  `)
                  .join("");
              }
            } else {
              showNotification("Error: " + (results.error || "Unauthorized"), "error");
            }
          } catch (error) {
            console.error("Error fetching history:", error);
            showNotification("Failed to fetch booking history.", "error");
          } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Search";
          }
        });
      }
    }
    
}


// Function to format time to 24-hour format
function formatTimeTo24Hour(timeStr) {
  if (!timeStr.includes(" ")) return timeStr;

  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (modifier.toLowerCase() === "pm" && hours < 12) {
    hours += 12;
  } else if (modifier.toLowerCase() === "am" && hours === 12) {
    hours = 0;
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}`;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


// Logout function (recommended)
function logout() {
  // Clear saved auth/session
  localStorage.removeItem("token");
  localStorage.removeItem("userToken");
  localStorage.removeItem("userId");

  // Optional: clear everything (if you don't store other important data)
  // localStorage.clear();

  // Redirect to login page
  window.location.href = "../index.html";
}

// notification function
function showNotification(message, type = "success") {
  const notification = document.getElementById("notification");
  notification.textContent = message;
  notification.className = `notification show ${type}`;

  // Hide after 3 seconds
  setTimeout(() => {
    notification.className = "notification hidden";
  }, 5000);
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
        const response = await fetch(
            `https://rg-backend-iinternal.onrender.com/api/user/${encodeURIComponent(userId)}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Profile request failed: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && data.user && data.user.profileImage) {
            userImage.src = data.user.profileImage;
        }

    } catch (error) {
        console.error("Failed to load dashboard profile image:", error);
    }
}

// Load profile image when dashboard opens
document.addEventListener("DOMContentLoaded", loadDashboardProfileImage);

