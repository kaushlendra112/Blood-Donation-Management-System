// ============================================
// LifeFlow — Admin Dashboard Logic
// ============================================

const BASE_URL = "http://localhost:3000";

// ===== AUTH CHECK =====
const token = localStorage.getItem("token");
const admin = JSON.parse(localStorage.getItem("admin") || "null");

if (!token || !admin) {
  window.location.href = "index.html";
}

// Welcome
const adminWelcome = document.getElementById("adminWelcome");
if (adminWelcome && admin) {
  adminWelcome.textContent = `Welcome, ${admin.name}`;
}

// ===== SIDEBAR TOGGLE =====
document.getElementById("sidebarToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ===== SECTION NAV =====
function showSection(id, btn) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (btn) btn.classList.add("active");
  document.getElementById("sidebar").classList.remove("open");
}

// ===== DASHBOARD STATS =====
async function loadStats() {
  try {
    const res = await fetch(`${BASE_URL}/stats`);
    const stats = await res.json();
    document.getElementById("totalDonors").textContent = stats.totalDonors || 0;
    document.getElementById("pendingReqs").textContent = stats.pendingRequests || 0;
    document.getElementById("totalUnits").textContent = stats.totalUnits || 0;
    document.getElementById("totalCamps").textContent = stats.totalCamps || 0;
    document.getElementById("approvedReqs").textContent = stats.approvedRequests || 0;
  } catch (err) {
    console.error("Stats error:", err);
  }
}

// ===== INVENTORY =====
let inventoryData = [];

async function loadInventory() {
  try {
    const res = await fetch(`${BASE_URL}/inventory`);
    inventoryData = await res.json();
    renderInventoryTable();
    renderInventoryChart();
  } catch (err) {
    console.error("Inventory error:", err);
  }
}

function renderInventoryTable() {
  const table = document.getElementById("inventoryTable");
  table.innerHTML = "";
  inventoryData.forEach(item => {
    let statusClass = "badge-stock-high";
    let statusText = "Sufficient";
    if (item.units < 4) { statusClass = "badge-stock-low"; statusText = "Critical"; }
    else if (item.units < 8) { statusClass = "badge-stock-mid"; statusText = "Low"; }

    table.innerHTML += `
      <tr>
        <td><strong>${item.blood_group}</strong></td>
        <td>${item.units}</td>
        <td><span class="badge ${statusClass}">${statusText}</span></td>
        <td>
          <div class="add-unit-row">
            <input type="number" min="1" id="add-${item.blood_group}" placeholder="0" />
            <button class="btn-action btn-add" onclick="addUnits('${item.blood_group}')">+ Add</button>
          </div>
        </td>
      </tr>
    `;
  });
}

async function addUnits(group) {
  const input = document.getElementById(`add-${group}`);
  const units = parseInt(input.value);
  if (!units || units <= 0) return alert("Enter valid units");

  try {
    await fetch(`${BASE_URL}/inventory/${encodeURIComponent(group)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ units })
    });
    input.value = "";
    loadInventory();
    loadStats();
  } catch (err) {
    console.error("Add units error:", err);
  }
}

// ===== INVENTORY CHART =====
let chartInstance = null;

function renderInventoryChart() {
  const ctx = document.getElementById("inventoryChart");
  if (!ctx) return;

  if (chartInstance) chartInstance.destroy();

  const labels = inventoryData.map(d => d.blood_group);
  const values = inventoryData.map(d => d.units);
  const colors = inventoryData.map(d => {
    if (d.units < 4) return 'rgba(231, 76, 60, 0.8)';
    if (d.units < 8) return 'rgba(241, 196, 15, 0.8)';
    return 'rgba(46, 204, 113, 0.8)';
  });

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Units Available',
        data: values,
        backgroundColor: colors,
        borderColor: colors.map(c => c.replace('0.8', '1')),
        borderWidth: 1,
        borderRadius: 6,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#9a9ab0' }
        },
        x: {
          grid: { display: false },
          ticks: { color: '#9a9ab0', font: { weight: 600 } }
        }
      }
    }
  });
}

// ===== DONORS =====
let donorsCache = [];

async function loadDonors() {
  try {
    const res = await fetch(`${BASE_URL}/donors`);
    donorsCache = await res.json();
    renderDonors(donorsCache);
  } catch (err) {
    console.error("Donors error:", err);
  }
}

function renderDonors(list) {
  const table = document.getElementById("donorTable");
  table.innerHTML = "";
  list.forEach(d => {
    table.innerHTML += `
      <tr>
        <td>${d.name}</td>
        <td>${d.age}</td>
        <td><strong>${d.blood_group}</strong></td>
        <td>${d.city || '-'}</td>
        <td>${d.contact || '-'}</td>
        <td>
          <button class="btn-action btn-delete" onclick="deleteDonor(${d.id})">Delete</button>
        </td>
      </tr>
    `;
  });
}

function filterDonors() {
  const bg = document.getElementById("bloodFilter").value;
  const search = document.getElementById("donorSearch").value.toLowerCase().trim();

  let filtered = donorsCache;
  if (bg !== "all") {
    filtered = filtered.filter(d => d.blood_group === bg);
  }
  if (search) {
    filtered = filtered.filter(d => d.name.toLowerCase().includes(search));
  }
  renderDonors(filtered);
}

async function deleteDonor(id) {
  if (!confirm("Are you sure you want to remove this donor?")) return;
  try {
    await fetch(`${BASE_URL}/donors/${id}`, { method: "DELETE" });
    loadDonors();
    loadStats();
  } catch (err) {
    console.error("Delete donor error:", err);
  }
}

// ===== REQUESTS =====
async function loadRequests() {
  try {
    const res = await fetch(`${BASE_URL}/requests`);
    const data = await res.json();
    const table = document.getElementById("requestTable");
    table.innerHTML = "";

    data.forEach(req => {
      const statusClass = req.status.toLowerCase();
      const urgencyClass = (req.urgency || 'normal').toLowerCase();
      const isPending = req.status === 'Pending';

      table.innerHTML += `
        <tr>
          <td>${req.patient_name}</td>
          <td><strong>${req.blood_group}</strong></td>
          <td>${req.units}</td>
          <td>${req.hospital_name || '-'}</td>
          <td>${req.city || '-'}</td>
          <td><span class="badge badge-${urgencyClass}">${req.urgency || 'Normal'}</span></td>
          <td>
            <span class="badge badge-${statusClass}">${req.status}</span>
            ${req.reject_reason ? `<br><small style="color:var(--text-muted);font-size:10px;">Reason: ${req.reject_reason}</small>` : ''}
          </td>
          <td>
            ${isPending ? `
              <button class="btn-action btn-approve" onclick="approveRequest(${req.id})">Approve</button>
              <button class="btn-action btn-reject" onclick="openRejectModal(${req.id})">Reject</button>
            ` : '<span style="color:var(--text-muted);font-size:12px;">—</span>'}
          </td>
        </tr>
      `;
    });
  } catch (err) {
    console.error("Requests error:", err);
  }
}

async function approveRequest(id) {
  try {
    await fetch(`${BASE_URL}/requests/${id}/approve`, { method: "PUT" });
    loadRequests();
    loadInventory();
    loadStats();
  } catch (err) {
    console.error("Approve error:", err);
  }
}

// ===== REJECT MODAL =====
let rejectTargetId = null;

function openRejectModal(id) {
  rejectTargetId = id;
  document.getElementById("rejectReason").value = "";
  document.getElementById("rejectModal").classList.add("open");
}

function closeRejectModal() {
  rejectTargetId = null;
  document.getElementById("rejectModal").classList.remove("open");
}

async function confirmReject() {
  if (!rejectTargetId) return;
  const reason = document.getElementById("rejectReason").value.trim();

  try {
    await fetch(`${BASE_URL}/requests/${rejectTargetId}/reject`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason })
    });
    closeRejectModal();
    loadRequests();
    loadStats();
  } catch (err) {
    console.error("Reject error:", err);
  }
}

// ===== CAMPS =====
async function loadCamps() {
  try {
    const res = await fetch(`${BASE_URL}/camps`);
    const camps = await res.json();
    const table = document.getElementById("campTable");
    table.innerHTML = "";

    camps.forEach(c => {
      const statusClass = (c.status || 'upcoming').toLowerCase();
      const dateStr = new Date(c.camp_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

      table.innerHTML += `
        <tr>
          <td>${c.name}</td>
          <td>${c.location}</td>
          <td>${dateStr}</td>
          <td>${c.time_start || '-'} - ${c.time_end || '-'}</td>
          <td>${c.organizer || '-'}</td>
          <td><span class="badge badge-${statusClass}">${c.status || 'Upcoming'}</span></td>
          <td>
            <button class="btn-action btn-delete" onclick="deleteCamp(${c.id})">Delete</button>
          </td>
        </tr>
      `;
    });
  } catch (err) {
    console.error("Camps error:", err);
  }
}

document.getElementById("addCampForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("campMsg");
  msg.textContent = "";
  msg.className = "form-msg";

  const data = {
    name: document.getElementById("campName").value.trim(),
    location: document.getElementById("campLocation").value.trim(),
    camp_date: document.getElementById("campDate").value,
    time_start: document.getElementById("campStart").value || null,
    time_end: document.getElementById("campEnd").value || null,
    organizer: document.getElementById("campOrganizer").value.trim() || null,
    contact: document.getElementById("campContact").value.trim() || null,
    status: 'Upcoming'
  };

  try {
    const res = await fetch(`${BASE_URL}/camps`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    msg.textContent = result.message || "Camp created!";
    msg.classList.add("success");
    document.getElementById("addCampForm").reset();
    loadCamps();
    loadStats();
  } catch {
    msg.textContent = "Server error. Try again.";
    msg.classList.add("error");
  }
});

async function deleteCamp(id) {
  if (!confirm("Delete this camp?")) return;
  try {
    await fetch(`${BASE_URL}/camps/${id}`, { method: "DELETE" });
    loadCamps();
    loadStats();
  } catch (err) {
    console.error("Delete camp error:", err);
  }
}

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
  localStorage.removeItem("role");
  window.location.href = "index.html";
}

// ===== INIT =====
loadStats();
loadInventory();
loadDonors();
loadRequests();
loadCamps();