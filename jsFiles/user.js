// ============================================
// LifeFlow — User Dashboard Logic
// ============================================

const BASE_URL = "http://localhost:3000";

// ===== AUTH CHECK =====
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token || !user) {
  window.location.href = "index.html";
}

// ===== WELCOME MSG =====
const welcomeMsg = document.getElementById("welcomeMsg");
if (welcomeMsg && user) {
  welcomeMsg.textContent = `Welcome, ${user.name}`;
}

// ===== SIDEBAR TOGGLE =====
document.getElementById("sidebarToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ===== SECTION NAVIGATION =====
function showSection(sectionId, btn) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));

  document.getElementById(sectionId).classList.add("active");
  if (btn) btn.classList.add("active");

  // Close sidebar on mobile
  document.getElementById("sidebar").classList.remove("open");
}

// ===== DONOR REGISTRATION =====
document.getElementById("donorForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("donorMsg");
  msg.textContent = "";
  msg.className = "form-msg";

  const data = {
    name: document.getElementById("donorName").value.trim(),
    age: document.getElementById("donorAge").value,
    bloodGroup: document.getElementById("donorBlood").value,
    city: document.getElementById("donorCity").value.trim(),
    contact: document.getElementById("donorContact").value.trim()
  };

  try {
    const res = await fetch(`${BASE_URL}/donor/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    msg.textContent = result.message || "Donor registered successfully!";
    msg.classList.add("success");
    document.getElementById("donorForm").reset();
  } catch {
    msg.textContent = "Server error. Please try again.";
    msg.classList.add("error");
  }
});

// ===== BLOOD REQUEST =====
document.getElementById("requestForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("requestMsg");
  msg.textContent = "";
  msg.className = "form-msg";

  const data = {
    patientName: document.getElementById("patientName").value.trim(),
    bloodGroup: document.getElementById("requestBloodGroup").value,
    units: document.getElementById("units").value,
    urgency: document.getElementById("urgency").value,
    hospital: document.getElementById("hospital").value.trim(),
    city: document.getElementById("requestCity").value.trim(),
    contact: document.getElementById("requestContact").value.trim(),
    userId: user.id
  };

  try {
    const res = await fetch(`${BASE_URL}/blood/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    msg.textContent = result.message || "Blood request submitted!";
    msg.classList.add("success");
    document.getElementById("requestForm").reset();
  } catch {
    msg.textContent = "Server error. Please try again.";
    msg.classList.add("error");
  }
});

// ===== MY REQUESTS =====
async function loadMyRequests() {
  if (!user) return;
  try {
    const res = await fetch(`${BASE_URL}/requests/my/${user.id}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    const table = document.getElementById("myRequestsTable");
    const noReq = document.getElementById("noRequests");
    table.innerHTML = "";

    if (data.length === 0) {
      noReq.classList.remove("hidden");
      return;
    }

    noReq.classList.add("hidden");
    data.forEach(req => {
      const statusClass = req.status.toLowerCase();
      const urgencyClass = (req.urgency || 'normal').toLowerCase();
      table.innerHTML += `
        <tr>
          <td>${req.patient_name}</td>
          <td>${req.blood_group}</td>
          <td>${req.units}</td>
          <td>${req.hospital_name || '-'}</td>
          <td><span class="badge badge-${urgencyClass}">${req.urgency || 'Normal'}</span></td>
          <td>
            <span class="badge badge-${statusClass}">${req.status}</span>
            ${req.status === 'Rejected' && req.reject_reason ? `<br><small style="color:var(--text-muted);font-size:11px;">Reason: ${req.reject_reason}</small>` : ''}
          </td>
        </tr>
      `;
    });
  } catch (err) {
    console.error("Could not load requests:", err);
  }
}

// ===== SEARCH DONORS =====
async function searchDonors() {
  const bloodGroup = document.getElementById("searchBlood").value;
  const city = document.getElementById("searchCity").value.trim();

  let url = `${BASE_URL}/donors/search?`;
  if (bloodGroup !== "all") url += `blood_group=${encodeURIComponent(bloodGroup)}&`;
  if (city) url += `city=${encodeURIComponent(city)}`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    const table = document.getElementById("donorSearchResults");
    const noMsg = document.getElementById("noDonors");
    table.innerHTML = "";

    if (data.length === 0) {
      noMsg.classList.remove("hidden");
      return;
    }

    noMsg.classList.add("hidden");
    data.forEach(d => {
      table.innerHTML += `
        <tr>
          <td>${d.name}</td>
          <td>${d.age}</td>
          <td>${d.blood_group}</td>
          <td>${d.city}</td>
          <td>${d.contact}</td>
        </tr>
      `;
    });
  } catch (err) {
    console.error("Could not search donors:", err);
  }
}

// ===== LOAD CAMPS =====
async function loadCamps() {
  try {
    const res = await fetch(`${BASE_URL}/camps`);
    const camps = await res.json();
    const list = document.getElementById("userCampsList");
    const noMsg = document.getElementById("noCamps");
    list.innerHTML = "";

    if (camps.length === 0) {
      noMsg.classList.remove("hidden");
      return;
    }

    noMsg.classList.add("hidden");
    camps.forEach(camp => {
      const statusClass = (camp.status || 'Upcoming').toLowerCase();
      const dateStr = new Date(camp.camp_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

      list.innerHTML += `
        <div class="camp-card">
          <span class="camp-status ${statusClass}">${camp.status || 'Upcoming'}</span>
          <h4>${camp.name}</h4>
          <div class="camp-meta">
            <span>📍 ${camp.location}</span>
            <span>📅 ${dateStr}</span>
            ${camp.time_start ? `<span>🕐 ${camp.time_start} - ${camp.time_end || 'TBD'}</span>` : ''}
            ${camp.organizer ? `<span>🏢 ${camp.organizer}</span>` : ''}
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.error("Could not load camps:", err);
  }
}

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  window.location.href = "index.html";
}

// ===== INIT =====
loadMyRequests();
loadCamps();