/**
 * Shared UI shell, navigation, theme, DND notifications, formatting & toast helpers
 */
const App = {
  initPreferences() {
    const theme = localStorage.getItem("fittrack_theme") || "dark";
    document.body.classList.toggle("light-theme", theme === "light");
  },

  toggleTheme() {
    const isLight = !document.body.classList.contains("light-theme");
    document.body.classList.toggle("light-theme", isLight);
    localStorage.setItem("fittrack_theme", isLight ? "light" : "dark");
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = isLight ? "🌙" : "☀️";
  },

  togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.textContent = show ? "🙈" : "👁️";
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  },

  isDnd() {
    return localStorage.getItem("fittrack_dnd") === "true";
  },

  toggleDnd() {
    const next = !this.isDnd();
    localStorage.setItem("fittrack_dnd", String(next));
    const btn = document.getElementById("dndToggleBtn");
    if (btn) {
      btn.textContent = next ? "🔕 DND ON" : "🔔 DND";
      btn.className = next ? "btn btn-sm btn-danger" : "btn btn-sm btn-secondary";
    }
    this.addNotification(next ? "Do Not Disturb enabled — popups muted." : "Do Not Disturb disabled.", true);
  },

  getNotifications() {
    try {
      return JSON.parse(localStorage.getItem("fittrack_notifications") || "[]");
    } catch {
      return [];
    }
  },

  addNotification(message, forceShow = false) {
    const list = this.getNotifications();
    list.unshift({ message, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
    localStorage.setItem("fittrack_notifications", JSON.stringify(list.slice(0, 12)));
    this.renderNotifications();
    if (forceShow) this._showToastEl(message, "success");
  },

  clearNotifications() {
    localStorage.setItem("fittrack_notifications", "[]");
    this.renderNotifications();
  },

  renderNotifications() {
    const listEl = document.getElementById("notifList");
    const countEl = document.getElementById("notifCount");
    if (!listEl) return;
    const list = this.getNotifications();
    if (countEl) {
      countEl.textContent = list.length ? String(list.length) : "";
      countEl.style.display = list.length ? "inline-flex" : "none";
    }
    listEl.innerHTML = list.length
      ? list.map(n => `<div class="notif-item"><div>${n.message}</div><small style="color:var(--text-muted)">${n.time}</small></div>`).join("")
      : `<div style="font-size:0.82rem;color:var(--text-secondary);padding:0.5rem 0;">No notifications yet.</div>`;
  },

  formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(amount || 0));
  },

  todayISO() {
    return new Date().toISOString().slice(0, 10);
  },

  addDaysISO(dateStr, days) {
    const d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + Number(days));
    return d.toISOString().slice(0, 10);
  },

  toast(message, type = "success") {
    this.addNotification(message, false);
    if (this.isDnd() && type !== "error") return;
    this._showToastEl(message, type);
  },

  _showToastEl(message, type = "success") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  },

  requireAuth() {
    const user = FitTrackAPI.getCurrentUser();
    if (!user) {
      window.location.href = "login.html";
      return null;
    }
    return user;
  },

  renderShell(activePage, pageTitle, topbarActionHtml = "") {
    this.initPreferences();
    const user = this.requireAuth();
    if (!user) return null;

    const navItems = [
      { id: "dashboard", label: "Dashboard", href: "dashboard.html", icon: "📊", roles: ["ADMIN", "TRAINER", "MEMBER", "RECEPTIONIST"] },
      { id: "members", label: "Members", href: "members.html", icon: "👥", roles: ["ADMIN", "RECEPTIONIST", "TRAINER"] },
      { id: "trainers", label: "Trainers & Assignments", href: "trainers.html", icon: "🏋️", roles: ["ADMIN", "RECEPTIONIST", "MEMBER"] },
      { id: "memberships", label: "Memberships & Plans", href: "memberships.html", icon: "🪪", roles: ["ADMIN", "RECEPTIONIST", "MEMBER"] },
      { id: "attendance", label: "Attendance", href: "attendance.html", icon: "⏱️", roles: ["ADMIN", "RECEPTIONIST", "MEMBER"] },
      { id: "payments", label: "Payments", href: "payments.html", icon: "💳", roles: ["ADMIN", "RECEPTIONIST", "MEMBER"] },
      { id: "workouts", label: "Workout Plans", href: "workouts.html", icon: "📋", roles: ["ADMIN", "TRAINER", "MEMBER"] },
      { id: "reports", label: "Reports & Analytics", href: "reports.html", icon: "📈", roles: ["ADMIN"] },
      { id: "profile", label: "My Profile", href: "profile.html", icon: "👤", roles: ["ADMIN", "TRAINER", "MEMBER", "RECEPTIONIST"] }
    ];

    const visibleNav = navItems.filter(n => n.roles.includes(user.role));
    const initials = (user.name || "U").split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
    const avatarHtml = user.profilePhoto
      ? `<img src="${user.profilePhoto}" alt="${user.name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
      : initials;
    const isLight = document.body.classList.contains("light-theme");
    const dnd = this.isDnd();

    const sidebarEl = document.getElementById("sidebar");
    if (sidebarEl) {
      sidebarEl.innerHTML = `
        <div class="sidebar-header">
          <a href="dashboard.html" class="sidebar-brand">
            <div class="brand-icon">FT</div>
            <div>
              FitTrack
              <span class="sidebar-subtitle">PowerFit Fitness Center</span>
            </div>
          </a>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-section-label">Management</div>
          ${visibleNav.map(item => `
            <a href="${item.href}" class="nav-link ${item.id === activePage ? "active" : ""}">
              <span>${item.icon}</span>
              <span>${item.label}</span>
            </a>
          `).join("")}
        </nav>
        <div class="sidebar-footer">
          <a href="profile.html" class="user-chip" title="Open My Profile">
            <div class="user-avatar" style="overflow:hidden;">${avatarHtml}</div>
            <div class="user-meta">
              <strong>${user.name}</strong>
              <span>${user.email}</span>
            </div>
          </a>
          <button class="btn-icon" title="Logout" onclick="FitTrackAPI.logout()" style="color:#cbd5e1;border-color:#334155;">⎋</button>
        </div>
      `;
    }

    const topbarEl = document.getElementById("topbar");
    if (topbarEl) {
      topbarEl.innerHTML = `
        <div class="topbar-left">
          <button class="menu-toggle" onclick="document.getElementById('sidebar').classList.toggle('open')">☰</button>
          <h1 class="page-title">${pageTitle}</h1>
        </div>
        <div class="topbar-actions">
          ${topbarActionHtml}
          <button id="themeToggleBtn" class="btn-icon" title="Toggle Light/Dark Theme" onclick="App.toggleTheme()">${isLight ? "🌙" : "☀️"}</button>
          <button id="dndToggleBtn" class="btn btn-sm ${dnd ? "btn-danger" : "btn-secondary"}" title="Toggle Do Not Disturb" onclick="App.toggleDnd()">${dnd ? "🔕 DND ON" : "🔔 DND"}</button>
          <button class="btn-icon" title="Notifications" onclick="document.getElementById('notifDropdown').classList.toggle('open')">
            🔔 <span id="notifCount" class="badge badge-info" style="display:none;margin-left:2px;"></span>
          </button>
          <a href="profile.html" class="topbar-profile-link" title="View & Update Profile">
            <span class="topbar-avatar" style="overflow:hidden;">${avatarHtml}</span>
            <span>${user.name}</span>
          </a>
          <div id="notifDropdown" class="notif-dropdown">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
              <strong style="font-size:0.875rem;">Notifications</strong>
              <button class="btn btn-secondary btn-sm" onclick="App.clearNotifications()">Clear</button>
            </div>
            <div id="notifList"></div>
          </div>
        </div>
      `;
      this.renderNotifications();
    }

    return user;
  },

  openModal(id) {
    document.getElementById(id)?.classList.add("open");
  },

  closeModal(id) {
    document.getElementById(id)?.classList.remove("open");
  },

  skeletonKpis(count = 4) {
    return `<div class="kpi-grid">${Array.from({ length: count }).map(() => `
      <div class="kpi-card">
        <div class="skeleton skeleton-line" style="width:45%;"></div>
        <div class="skeleton skeleton-title"></div>
      </div>`).join("")}</div>`;
  },

  skeletonTable(cols = 6, rows = 5) {
    return Array.from({ length: rows }).map(() => `
      <tr>${Array.from({ length: cols }).map(() => `<td><div class="skeleton skeleton-line" style="margin:0;"></div></td>`).join("")}</tr>
    `).join("");
  },

  skeletonCards(count = 3) {
    return Array.from({ length: count }).map(() => `
      <div class="card card-body">
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line" style="width:75%;"></div>
      </div>
    `).join("");
  },

  async withLoading(btn, loadingText, fn) {
    if (!btn) return fn();
    const prevHtml = btn.innerHTML;
    const prevDisabled = btn.disabled;
    btn.disabled = true;
    btn.innerHTML = `<span class="btn-spinner"></span><span>${loadingText}</span>`;
    try {
      return await fn();
    } finally {
      btn.disabled = prevDisabled;
      btn.innerHTML = prevHtml;
    }
  },

  statusBadge(status) {
    const s = (status || "").toUpperCase();
    if (["ACTIVE", "PAID", "COMPLETED"].includes(s)) return `<span class="badge badge-success">${s}</span>`;
    if (["EXPIRED", "INACTIVE", "REFUNDED", "CANCELLED"].includes(s)) return `<span class="badge badge-danger">${s}</span>`;
    if (["PARTIAL", "PENDING"].includes(s)) return `<span class="badge badge-warning">${s}</span>`;
    return `<span class="badge badge-neutral">${s}</span>`;
  }
};
