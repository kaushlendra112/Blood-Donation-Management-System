// ============================================
// LifeFlow — Landing Page Logic
// ============================================

const BASE_URL = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", () => {
  // ===== DOM REFS =====
  const modal = document.getElementById("authModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const closeModal = document.getElementById("closeModal");
  const modalError = document.getElementById("modalError");

  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const openLoginBtn = document.getElementById("openLoginBtn");
  const openRegisterBtn = document.getElementById("openRegisterBtn");
  const heroRegister = document.getElementById("heroRegister");
  const navToggle = document.getElementById("navToggle");

  // Role switch for login
  const roleOptions = document.querySelectorAll(".role-option");
  const userLoginFields = document.getElementById("userLoginFields");
  const adminLoginFields = document.getElementById("adminLoginFields");

  // ===== MOBILE NAV =====
  navToggle.addEventListener("click", () => {
    document.getElementById("navbar").classList.toggle("mobile-open");
  });

  // ===== MODAL CONTROLS =====
  function showModal(tab = "login") {
    modal.classList.add("open");
    modalError.textContent = "";
    if (tab === "register") {
      tabRegister.click();
    } else {
      tabLogin.click();
    }
  }

  function hideModal() {
    modal.classList.remove("open");
    modalError.textContent = "";
    loginForm.reset();
    registerForm.reset();
  }

  openLoginBtn.addEventListener("click", () => showModal("login"));
  openRegisterBtn.addEventListener("click", () => showModal("register"));
  heroRegister.addEventListener("click", () => showModal("register"));
  closeModal.addEventListener("click", hideModal);
  modalBackdrop.addEventListener("click", hideModal);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideModal();
  });

  // ===== MODAL TABS =====
  tabLogin.addEventListener("click", () => {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    modalError.textContent = "";
  });

  tabRegister.addEventListener("click", () => {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
    modalError.textContent = "";
  });

  // ===== ROLE SWITCH =====
  roleOptions.forEach(opt => {
    opt.addEventListener("click", () => {
      roleOptions.forEach(o => o.classList.remove("active"));
      opt.classList.add("active");

      const role = opt.getAttribute("data-role");
      if (role === "admin") {
        userLoginFields.classList.add("hidden");
        adminLoginFields.classList.remove("hidden");
        // Remove required from hidden user fields, add to admin fields
        document.getElementById("loginEmail").removeAttribute("required");
        document.getElementById("loginPassword").removeAttribute("required");
        document.getElementById("adminName").setAttribute("required", "");
        document.getElementById("adminPassword").setAttribute("required", "");
      } else {
        userLoginFields.classList.remove("hidden");
        adminLoginFields.classList.add("hidden");
        // Remove required from hidden admin fields, add to user fields
        document.getElementById("loginEmail").setAttribute("required", "");
        document.getElementById("loginPassword").setAttribute("required", "");
        document.getElementById("adminName").removeAttribute("required");
        document.getElementById("adminPassword").removeAttribute("required");
      }
    });
  });

  // ===== USER / ADMIN LOGIN =====
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    modalError.textContent = "";

    const isAdmin = document.querySelector('.role-option.active').getAttribute("data-role") === "admin";

    if (isAdmin) {
      const name = document.getElementById("adminName").value.trim();
      const password = document.getElementById("adminPassword").value.trim();
      if (!name || !password) {
        modalError.textContent = "Please fill in both admin name and password.";
        return;
      }
      try {
        const res = await fetch(`${BASE_URL}/login/admin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, password })
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("admin", JSON.stringify(data.admin));
          localStorage.setItem("role", "admin");
          window.location.href = "admin.html";
        } else {
          modalError.textContent = data.message || "Invalid admin credentials.";
        }
      } catch (err) {
        console.error(err);
        modalError.textContent = "Could not reach server.";
      }
    } else {
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) {
        modalError.textContent = "Please fill in email and password.";
        return;
      }
      try {
        const res = await fetch(`${BASE_URL}/login/user`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          localStorage.setItem("role", "user");
          window.location.href = "user.html";
        } else {
          modalError.textContent = data.message || "Invalid credentials.";
        }
      } catch (err) {
        console.error(err);
        modalError.textContent = "Could not reach server.";
      }
    }
  });

  // ===== REGISTER =====
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    modalError.textContent = "";

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value.trim();
    const phone = document.getElementById("regPhone").value.trim();

    if (!name || !email || !password) {
      modalError.textContent = "Name, email, and password are required.";
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/login/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phone })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("role", "user");
        window.location.href = "user.html";
      } else {
        modalError.textContent = data.message || "Registration failed.";
      }
    } catch (err) {
      console.error(err);
      modalError.textContent = "Could not reach server.";
    }
  });

  // ===== LOAD STATS (animated counters) =====
  async function loadStats() {
    try {
      const res = await fetch(`${BASE_URL}/stats`);
      const stats = await res.json();

      animateCounter("statDonors", stats.totalDonors || 0);
      animateCounter("statApproved", stats.approvedRequests || 0);
      animateCounter("statUnits", stats.totalUnits || 0);
      animateCounter("statCamps", stats.totalCamps || 0);
    } catch (err) {
      console.error("Could not load stats:", err);
    }
  }

  function animateCounter(elementId, target) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const duration = 1500;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const interval = duration / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.round(current);
    }, interval);
  }

  // ===== LOAD BLOOD AVAILABILITY =====
  async function loadBloodAvailability() {
    try {
      const res = await fetch(`${BASE_URL}/inventory`);
      const data = await res.json();
      const grid = document.getElementById("bloodGrid");
      if (!grid) return;
      grid.innerHTML = "";

      const maxUnits = Math.max(...data.map(d => d.units), 1);

      data.forEach(item => {
        const pct = (item.units / maxUnits) * 100;
        let stockClass = "stock-high";
        if (item.units < 4) stockClass = "stock-low";
        else if (item.units < 8) stockClass = "stock-mid";

        grid.innerHTML += `
          <div class="blood-card">
            <div class="blood-type">${item.blood_group}</div>
            <div class="blood-units">${item.units}</div>
            <div class="blood-label">Units Available</div>
            <div class="stock-bar">
              <div class="stock-fill ${stockClass}" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      });
    } catch (err) {
      console.error("Could not load blood availability:", err);
    }
  }

  // ===== LOAD DONATION CAMPS =====
  async function loadCamps() {
    try {
      const res = await fetch(`${BASE_URL}/camps`);
      const camps = await res.json();
      const list = document.getElementById("campsList");
      if (!list) return;
      list.innerHTML = "";

      if (camps.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:var(--text-muted);">No upcoming camps at the moment.</p>';
        return;
      }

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
              ${camp.contact ? `<span>📞 ${camp.contact}</span>` : ''}
            </div>
          </div>
        `;
      });
    } catch (err) {
      console.error("Could not load camps:", err);
    }
  }

  // ===== YEAR =====
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ===== INIT =====
  loadStats();
  loadBloodAvailability();
  loadCamps();
});