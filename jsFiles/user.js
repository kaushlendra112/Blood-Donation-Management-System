function showSection(sectionId) {
  document.querySelectorAll(".section").forEach(sec => sec.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(tab => tab.classList.remove("active"));

  document.getElementById(sectionId).classList.add("active");
  event.target.classList.add("active");
}

/* Donor Registration */
document.getElementById("donorForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: donorName.value,
    age: donorAge.value,
    bloodGroup: donorBlood.value,
    city: donorCity.value,
    contact: donorContact.value
  };

  try {
    const res = await fetch("http://localhost:3000/donor/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json();
    donorMsg.textContent = result.message || "Donor registered successfully!";
    donorForm.reset();
  } catch {
    donorMsg.textContent = "Server error. Try again.";
  }
});

/* Blood Request */
document.getElementById("requestForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    patientName: patientName.value,
    bloodGroup: requestBlood.value,
    units: units.value,
    hospital: hospital.value,
    city: requestCity.value,
    contact: requestContact.value
  };

  try {
    const res = await fetch("http://localhost:3000/blood/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json();
    requestMsg.textContent = result.message || "Blood request submitted!";
    requestForm.reset();
  } catch {
    requestMsg.textContent = "Server error. Try again.";
  }
});

/* Logout */
function logout() {
  window.location.href = "index.html";
}