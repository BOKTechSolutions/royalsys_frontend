
const backendURL = "https://rg-backend-iinternal.onrender.com";

// Selected employee
let selectedStaff = null;
let staffRecords = [];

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

const attendanceMessage = document.getElementById("attendanceMessage");


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

document.addEventListener("DOMContentLoaded", () => {
    // Wait 10 seconds before displaying the attendance page
    setTimeout(async () => {
        pageLoader.style.display = "none";
        attendancePage.style.display = "block";

        await loadStaff();
    }, 3000);
});


// ==========================================
// LOAD STAFF
// ==========================================

async function loadStaff() {
    staffLoading.style.display = "flex";
    staffList.innerHTML = "";

    try {
        const response = await fetch(
            `${backendURL}/api/attendance/staff`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load staff.");
        }

        staffLoading.style.display = "none";

        if (!data.staff || data.staff.length === 0) {
            staffList.innerHTML = `
                <p class="empty-records">
                    No active staff members found.
                </p>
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
            <p class="attendance-message error">
                ${escapeHTML(error.message)}
            </p>
            <button type="button" onclick="loadStaff()">
                Try Again
            </button>
        `;

        console.error("Staff loading error:", error);
    }
}


// ==========================================
// SELECT STAFF
// ==========================================

staffList.addEventListener("click", event => {
    const card = event.target.closest(".staff-card");

    if (!card) return;

    selectedStaff = {
        id: card.dataset.staffId,
        name: card.dataset.staffName
    };

    document.querySelectorAll(".staff-card").forEach(item => {
        item.classList.remove("selected");
    });

    card.classList.add("selected");

    document.getElementById("selectedStaffName").textContent =
        selectedStaff.name;

    attendanceForm.classList.remove("hidden");

    attendancePin.value = "";
    shiftSelect.value = "";

    clearMessage();
    resetHistory();

    attendanceForm.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
});


// ==========================================
// CHANGE SELECTED STAFF
// ==========================================

document.getElementById("changeStaffBtn").addEventListener("click", () => {
    selectedStaff = null;

    attendanceForm.classList.add("hidden");
    attendancePin.value = "";

    clearMessage();
    resetHistory();

    document.querySelectorAll(".staff-card").forEach(card => {
        card.classList.remove("selected");
    });
});


// ==========================================
// LOAD PERSONAL ATTENDANCE HISTORY
// ==========================================

async function loadMyHistory() {
    if (!selectedStaff) return;

    const pin = attendancePin.value.trim();

    if (!/^\d{6}$/.test(pin)) {
        return;
    }

    try {
        const response = await fetch(
            `${backendURL}/api/attendance/my-history`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    staffId: selectedStaff.id,
                    pin
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load history.");
        }

        staffRecords = data.records || [];

        updateSummary(data.summary);
        displayHistory(staffRecords);

    } catch (error) {
        console.error("Attendance history error:", error);
    }
}


// Load history when the staff member finishes entering their PIN
attendancePin.addEventListener("blur", loadMyHistory);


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

    history.innerHTML = records.map(record => `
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

            <td>
                ${record.shift === "day" ? "Day Shift" : "Night Shift"}
            </td>

            <td>
                <span class="attendance-status ${getStatusClass(record.status)}">
                    ${escapeHTML(formatStatus(record.status))}
                </span>
            </td>
        </tr>
    `).join("");
}


function resetHistory() {
    document.getElementById("attendanceHistory").innerHTML = `
        <tr>
            <td colspan="6" class="empty-records">
                No records found
            </td>
        </tr>
    `;

    updateSummary({
        daysPresent: 0,
        lateArrivals: 0,
        averageHours: 0
    });
}


// ==========================================
// CLOCK IN
// ==========================================

clockInBtn.addEventListener("click", async () => {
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

    if (!shift) {
        showMessage("Please select your shift.", "error");
        return;
    }

    await submitAttendance(
        "/api/attendance/clock-in",
        {
            staffId: selectedStaff.id,
            pin,
            shift
        },
        clockInBtn,
        "Clock In"
    );
});


// ==========================================
// CLOCK OUT
// ==========================================

clockOutBtn.addEventListener("click", async () => {
    if (!selectedStaff) {
        showMessage("Please select your name.", "error");
        return;
    }

    const pin = attendancePin.value.trim();

    if (!/^\d{6}$/.test(pin)) {
        showMessage("Enter your six-digit attendance PIN.", "error");
        return;
    }

    await submitAttendance(
        "/api/attendance/clock-out",
        {
            staffId: selectedStaff.id,
            pin
        },
        clockOutBtn,
        "Clock Out"
    );
});


// ==========================================
// SUBMIT ATTENDANCE
// ==========================================

async function submitAttendance(endpoint, body, button, originalText) {
    button.disabled = true;
    button.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        Processing...
    `;

    clearMessage();

    try {
        const response = await fetch(`${backendURL}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Attendance request failed.");
        }

        showMessage(data.message, "success");

        // Refresh the employee's attendance history
        await loadMyHistory();

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        button.disabled = false;

        button.innerHTML = originalText === "Clock In"
            ? '<i class="fas fa-sign-in-alt"></i> Clock In'
            : '<i class="fas fa-sign-out-alt"></i> Clock Out';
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
