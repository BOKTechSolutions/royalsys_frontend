const backendURL = "https://rg-backend-iinternal.onrender.com";

// How long details stay on screen before the station resets
const RESET_AFTER_SUBMIT_MS = 30000;  // no activity after clock in / clock out
const RESET_WHEN_IDLE_MS = 180000;    // no activity while viewing (3 minutes)

// Selected employee
let selectedStaff = null;
let staffRecords = [];

let historyRequest = 0;    // changes whenever older history replies must be ignored
let isSubmitting = false;  // true while clocking in or out
let resetTimer = null;

// HTML elements
const pageLoader = document.getElementById("pageLoader");
const attendancePage = document.getElementById("attendancePage");
const staffLoading = document.getElementById("staffLoading");
const staffList = document.getElementById("staffList");
const attendanceForm = document.getElementById("attendanceForm");

const attendancePin = document.getElementById("attendancePin");
const shiftSelect = document.getElementById("shift");

const clockInBtn = document.getElementById("clockInBtn");
const clockOutBtn = document.getElementById("clockOutBtn");
const changeStaffBtn = document.getElementById("changeStaffBtn");

const attendanceMessage = document.getElementById("attendanceMessage");

const toggleHistoryBtn = document.getElementById("toggleHistoryBtn");
const historyDescription = document.getElementById("historyDescription");

let showAllHistory = false;
// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

document.addEventListener("DOMContentLoaded", async () => {
    const slowNotice = setTimeout(() => {
        pageLoader.querySelector("p").textContent =
            "The server is taking a while to respond. Please wait...";
    }, 8000);

    // Keep the loading screen until the staff list has arrived (or failed)
    await loadStaff();

    clearTimeout(slowNotice);
    pageLoader.style.display = "none";
    attendancePage.style.display = "block";
});


// ==========================================
// LOAD STAFF
// ==========================================

async function loadStaff() {
    staffLoading.style.display = "flex";
    staffList.innerHTML = "";

    try {
        const response = await fetch(`${backendURL}/api/attendance/staff`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load staff.");
        }

        staffLoading.style.display = "none";

        if (!data.staff || data.staff.length === 0) {
            staffList.innerHTML = `
                <p class="empty-records">No active staff members found.</p>
            `;
            return;
        }

        staffList.innerHTML = data.staff.map(person => `
            <button
                type="button"
                class="staff-card"
                data-staff-id="${escapeHTML(person._id)}"
                data-staff-name="${escapeHTML(person.fullName)}"
            >
                <i class="fas fa-user-circle"></i>
                <strong>${escapeHTML(person.fullName)}</strong>
            </button>
        `).join("");

    } catch (error) {
        staffLoading.style.display = "none";

        staffList.innerHTML = `
            <p class="attendance-message error">${escapeHTML(error.message)}</p>
            <button type="button" onclick="loadStaff()">Try Again</button>
        `;

        console.error("Staff loading error:", error);
    }
}


// ==========================================
// SELECT / CHANGE STAFF
// ==========================================

staffList.addEventListener("click", event => {
    const card = event.target.closest(".staff-card");

    if (!card || isSubmitting) return;

    resetStation();

    selectedStaff = {
        id: card.dataset.staffId,
        name: card.dataset.staffName
    };

    card.classList.add("selected");

    document.getElementById("selectedStaffName").textContent =
        selectedStaff.name;

    attendanceForm.classList.remove("hidden");

    attendanceForm.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});

changeStaffBtn.addEventListener("click", () => {
    if (!isSubmitting) resetStation();
});


// ==========================================
// RESET THE SHARED STATION
// ==========================================

function resetStation() {
    clearTimeout(resetTimer);
    resetTimer = null;
    historyRequest++;
    selectedStaff = null;

    attendanceForm.classList.add("hidden");
    attendancePin.value = "";
    shiftSelect.value = "";

    clearMessage();
    resetHistory();

    document.querySelectorAll(".staff-card").forEach(card => {
        card.classList.remove("selected");
    });
}

function scheduleReset(delay) {
    clearTimeout(resetTimer);
    resetTimer = setTimeout(resetStation, delay);
}

// Anyone still using the screen gets the full idle time again
["pointerdown", "pointermove", "keydown", "scroll", "touchstart"].forEach(type => {
    document.addEventListener(type, () => {
        if (resetTimer && !isSubmitting) scheduleReset(RESET_WHEN_IDLE_MS);
    }, { capture: true, passive: true });
});


// ==========================================
// LOAD PERSONAL ATTENDANCE HISTORY
// ==========================================

async function loadMyHistory(staff, pin, showErrors = true) {
    const requestNumber = ++historyRequest;

    try {
        const response = await fetch(
            `${backendURL}/api/attendance/my-history`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ staffId: staff.id, pin })
            }
        );

        const data = await response.json();

        // Someone else was selected, or a newer request started
        if (requestNumber !== historyRequest) return;

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load history.");
        }

        staffRecords = data.records || [];

        updateSummary(data.summary);
        displayHistory(staffRecords);

        // showErrors is true only when the person is just viewing history
        if (showErrors) {
            clearMessage();
            scheduleReset(RESET_WHEN_IDLE_MS);
        }

    } catch (error) {
        if (requestNumber !== historyRequest) return;

        console.error("Attendance history error:", error);

        if (showErrors) {
            resetHistory();
            showMessage(error.message, "error");
        }
    }
}

function resetHistory() {
    staffRecords = [];
    showAllHistory = false;

    document.getElementById("attendanceHistory").innerHTML = `
        <tr>
            <td colspan="6" class="empty-records">
                No records found
            </td>
        </tr>
    `;

    toggleHistoryBtn.hidden = true;

    toggleHistoryBtn.innerHTML =
        'View All History <i class="fas fa-chevron-down"></i>';

    historyDescription.textContent =
        "Your 5 most recent attendance records";

    updateSummary();
}


// Load history when the staff member finishes entering their PIN
attendancePin.addEventListener("blur", () => {
    const pin = attendancePin.value.trim();

    if (selectedStaff && !isSubmitting && /^\d{6}$/.test(pin)) {
        loadMyHistory(selectedStaff, pin);
    }
});

// Hide old details as soon as the PIN is edited
attendancePin.addEventListener("input", () => {
    clearTimeout(resetTimer);
    resetTimer = null;
    historyRequest++;
    clearMessage();
    resetHistory();
});


// ==========================================
// UPDATE SUMMARY CARDS
// ==========================================

function updateSummary(summary = {}) {
    document.getElementById("daysPresent").textContent =
        summary.daysPresent ?? 0;

    document.getElementById("lateArrivals").textContent =
        summary.lateArrivals ?? 0;

    document.getElementById("averageHours").textContent =
        `${Number(summary.averageHours || 0).toFixed(2)} Hrs`;
}


// ==========================================
// DISPLAY ATTENDANCE HISTORY
// ==========================================

function displayHistory(records) {
    const history = document.getElementById("attendanceHistory");

    if (!records || records.length === 0) {
        resetHistory();
        return;
    }

    const visibleRecords = showAllHistory
        ? records
        : records.slice(0, 5);

    history.innerHTML = visibleRecords.map(record => `
        <tr>
            <td>${escapeHTML(formatDate(record.workDate))}</td>
            <td>${escapeHTML(formatTime(record.clockIn))}</td>
            <td>
                ${record.clockOut
                    ? escapeHTML(formatTime(record.clockOut))
                    : "Not clocked out"}
            </td>
            <td>
                ${record.clockOut
                    ? `${Number(record.workingHours || 0).toFixed(2)} Hrs`
                    : "In progress"}
            </td>
            <td>${record.shift === "day" ? "Day Shift" : "Night Shift"}</td>
            <td>
                <span class="attendance-status ${getStatusClass(record.status)}">
                    ${escapeHTML(formatStatus(record.status))}
                </span>
            </td>
        </tr>
    `).join("");

    // Show the toggle only when there are more than five records.
    toggleHistoryBtn.hidden = records.length <= 5;

    if (showAllHistory) {
        toggleHistoryBtn.innerHTML =
            'Show Recent <i class="fas fa-chevron-up"></i>';

        historyDescription.textContent =
            `Showing all ${records.length} attendance records`;
    } else {
        toggleHistoryBtn.innerHTML =
            'View All History <i class="fas fa-chevron-down"></i>';

        historyDescription.textContent =
            records.length > 5
                ? `Showing 5 of ${records.length} attendance records`
                : `${records.length} attendance records`;
    }
}

// ==========================================
// CLOCK IN / CLOCK OUT
// ==========================================

clockInBtn.addEventListener("click", () => {
    handleClock("/api/attendance/clock-in", clockInBtn, true);
});

clockOutBtn.addEventListener("click", () => {
    handleClock("/api/attendance/clock-out", clockOutBtn, false);
});

function handleClock(endpoint, button, needsShift) {
    if (isSubmitting) return;

    if (!selectedStaff) {
        showMessage("Please select your name.", "error");
        return;
    }

    const pin = attendancePin.value.trim();
    const shift = shiftSelect.value;

    if (!/^\d{6}$/.test(pin)) {
        showMessage("Enter your six-digit attendance PIN.", "error");
        return;
    }

    if (needsShift && !shift) {
        showMessage("Please select your shift.", "error");
        return;
    }

    const body = { staffId: selectedStaff.id, pin };
    if (needsShift) body.shift = shift;

    submitAttendance(endpoint, body, button);
}


// ==========================================
// SUBMIT ATTENDANCE
// ==========================================

function setBusy(busy) {
    isSubmitting = busy;

    [clockInBtn, clockOutBtn, changeStaffBtn, attendancePin, shiftSelect]
        .forEach(element => element.disabled = busy);
}

async function submitAttendance(endpoint, body, button) {
    const staff = selectedStaff;
    const originalHTML = button.innerHTML;

    clearTimeout(resetTimer);
    resetTimer = null;
    historyRequest++;  // ignore the history request started by the PIN blur
    setBusy(true);
    clearMessage();

    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

    try {
        const response = await fetch(`${backendURL}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Attendance request failed.");
        }

        showMessage(data.message, "success");
        attendancePin.value = "";

        await loadMyHistory(staff, body.pin, false);

        scheduleReset(RESET_AFTER_SUBMIT_MS);

    } catch (error) {
        showMessage(error.message, "error");
        scheduleReset(RESET_WHEN_IDLE_MS);

    } finally {
        setBusy(false);
        button.innerHTML = originalHTML;
    }
}


// ==========================================
// MESSAGE HANDLING
// ==========================================

function showMessage(message, type) {
    attendanceMessage.textContent = message;
    attendanceMessage.className = `attendance-message ${type}`;
}

function clearMessage() {
    attendanceMessage.textContent = "";
    attendanceMessage.className = "attendance-message";
}


// ==========================================
// DATE AND TIME FORMATTING
// ==========================================

function formatDate(dateString) {
    const date = new Date(`${dateString}T12:00:00Z`);

    return new Intl.DateTimeFormat("en-GH", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Africa/Accra"
    }).format(date);
}

function formatTime(dateString) {
    if (!dateString) return "--";

    return new Intl.DateTimeFormat("en-GH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Africa/Accra"
    }).format(new Date(dateString));
}


function updateLiveClock() {
    const now = new Date();

    document.getElementById("liveTime").textContent =
        new Intl.DateTimeFormat("en-GH", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
            timeZone: "Africa/Accra"
        }).format(now);

    document.getElementById("liveDate").textContent =
        new Intl.DateTimeFormat("en-GH", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "Africa/Accra"
        }).format(now);
}

updateLiveClock();
setInterval(updateLiveClock, 1000);

// ==========================================
// STATUS FORMATTING
// ==========================================

function formatStatus(status) {
    const statuses = {
        "on-duty": "On Duty",
        present: "Present",
        late: "Late",
        incomplete: "Incomplete"
    };

    return statuses[status] || status;
}

function getStatusClass(status) {
    const classes = {
        "on-duty": "status-duty",
        present: "status-present",
        late: "status-late",
        incomplete: "status-incomplete"
    };

    return classes[status] || "";
}


// ==========================================
// HTML ESCAPING
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}