const BASE_URL = "http://localhost:3000";

// ---------- Navigation ----------
function showSection(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

// ---------- INVENTORY ----------
async function loadInventory() {
  const res = await fetch(`${BASE_URL}/inventory`);
  const data = await res.json();

  const table = document.getElementById("inventoryTable");
  table.innerHTML = "";

  data.forEach(item => {
    table.innerHTML += `
      <tr>
        <td>${item.blood_group}</td>
        <td>${item.units}</td>
        <td>
          <input type="number" min="1" id="add-${item.blood_group}">
          <button onclick="addUnits('${item.blood_group}')">Add</button>
        </td>
      </tr>
    `;
  });
}

async function addUnits(group) {
  const units = document.getElementById(`add-${group}`).value;

  if (!units || units <= 0) return alert("Enter valid units");

  await fetch(`${BASE_URL}/inventory/${group}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ units })
  });

  loadInventory();
}

// ---------- DONORS ----------
let donorsCache = [];

async function loadDonors() {
  const res = await fetch(`${BASE_URL}/donors`);
  donorsCache = await res.json();
  renderDonors(donorsCache);
}

function renderDonors(list) {
  const table = document.getElementById("donorTable");
  table.innerHTML = "";

  list.forEach(d => {
    table.innerHTML += `
      <tr>
        <td>${d.name}</td>
        <td>${d.blood_group}</td>
        <td>${d.contact}</td>
      </tr>
    `;
  });
}

function filterDonors() {
  const bg = document.getElementById("bloodFilter").value;
  if (bg === "all") {
    renderDonors(donorsCache);
  } else {
    renderDonors(donorsCache.filter(d => d.blood_group === bg));
  }
}

// ---------- REQUESTS ----------
async function loadRequests() {
  const res = await fetch(`${BASE_URL}/requests`);
  const data = await res.json();

  const table = document.getElementById("requestTable");
  table.innerHTML = "";

  data.forEach(req => {
    table.innerHTML += `
      <tr>
        <td>${req.patient_name}</td>
        <td>${req.blood_group}</td>
        <td>${req.units}</td>
        <td>${req.status}</td>
        <td>
          <button class="approve"
            onclick="approveRequest(${req.id})"
            ${req.status === "Approved" ? "disabled" : ""}>
            Approve
          </button>
        </td>
      </tr>
    `;
  });
}

async function approveRequest(id) {
  await fetch(`${BASE_URL}/requests/${id}/approve`, {
    method: "PUT"
  });

  loadRequests();
  loadInventory(); // reduce stock if backend handles it
}

// ---------- INITIAL LOAD ----------
loadInventory();
loadDonors();
loadRequests();