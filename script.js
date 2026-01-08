// Basic UI logic: show correct form depending on radio selection.
// Login requests call server endpoints on http://localhost:3000
// If successful (response JSON { success: true }) -> redirect.

document.addEventListener("DOMContentLoaded", () => {
  const openLoginBtn = document.getElementById("openLoginBtn");
  const openLoginBtn2 = document.getElementById("openLoginBtn2");
  const modal = document.getElementById("loginModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const closeModal = document.getElementById("closeModal");
  const radioUser = document.getElementById("radioUser");
  const radioAdmin = document.getElementById("radioAdmin");

  const userForm = document.getElementById("userForm");
  const adminForm = document.getElementById("adminForm");
  const modalError = document.getElementById("modalError");

  // Show/hide modal
  function showModal() {
    toggleFormByRadio();
    modal.style.display = "block";
    modal.setAttribute("aria-hidden", "false");
    modalError.textContent = "";
  }
  function hideModal() {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    modalError.textContent = "";
    userForm.reset();
    adminForm.reset();
  }

  openLoginBtn.addEventListener("click", showModal);
  openLoginBtn2.addEventListener("click", showModal);
  closeModal.addEventListener("click", hideModal);
  modalBackdrop.addEventListener("click", hideModal);

  // When radio changes anywhere on the page, update modal forms
  document.querySelectorAll('input[name="loginType"]').forEach(r => {
    r.addEventListener("change", () => {
      toggleFormByRadio();
    });
  });

  function toggleFormByRadio() {
    if (radioAdmin.checked) {
      adminForm.classList.remove("hidden");
      userForm.classList.add("hidden");
    } else {
      userForm.classList.remove("hidden");
      adminForm.classList.add("hidden");
    }
  }

  // USER LOGIN
  userForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    modalError.textContent = "";
    const name = document.getElementById("user_name").value.trim();
    const email = document.getElementById("user_email").value.trim();

    if (!name || !email) {
      modalError.textContent = "Please fill in both name and email.";
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/login/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email })
      });

      if (!res.ok) {
        modalError.textContent = `Invalid credentials (${res.status})`;
        return;
      }

      const data = await res.json();
      if (data.success) {
        // optionally save info in localStorage/sessionStorage
        window.location.href = "user.html";
      } else {
        modalError.textContent = data.message || "Invalid user credentials.";
      }
    } catch (err) {
      console.error(err);
      modalError.textContent = "Could not reach server at http://localhost:3000";
    }
  });

  // ADMIN LOGIN
  adminForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    modalError.textContent = "";
    const name = document.getElementById("admin_name").value.trim();
    const password = document.getElementById("admin_password").value.trim();

    if (!name || !password) {
      modalError.textContent = "Please fill in both admin name and password.";
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/login/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password })
      });

      if (!res.ok) {
        modalError.textContent = `Invalid credentials (${res.status})`;
        return;
      }

      const data = await res.json();
      if (data.success) {
        window.location.href = "admin.html";
      } else {
        modalError.textContent = data.message || "Invalid admin credentials.";
      }
    } catch (err) {
      console.error(err);
      modalError.textContent = "Could not reach server at http://localhost:3000";
    }
  });

  // small niceties
  // close modal on Escape
  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") hideModal();
  });

  // set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});