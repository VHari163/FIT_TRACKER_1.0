/**
 * Shared UI shell, navigation, formatting, and toast helpers
 */
const App = {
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
      { id: "reports", label: "Reports & Analytics", href: "reports.html", icon: "📈", roles: ["ADMIN"] }
    ];

    const visibleNav = navItems.filter(n => n.roles.includes(user.role));
    const initials = user.name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();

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
          <div class="user-chip">
            <div class="user-avatar">${initials}</div>
            <div class="user-meta">
              <strong>${user.name}</strong>
              <span>${user.role}</span>
            </div>
          </div>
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
          <span class="badge badge-info">${user.role}</span>
          ${topbarActionHtml}
        </div>
      `;
    }

    return user;
  },

  openModal(id) {
    document.getElementById(id)?.classList.add("open");
  },

  closeModal(id) {
    document.getElementById(id)?.classList.remove("open");
  },

  statusBadge(status) {
    const s = (status || "").toUpperCase();
    if (["ACTIVE", "PAID", "COMPLETED"].includes(s)) return `<span class="badge badge-success">${s}</span>`;
    if (["EXPIRED", "INACTIVE", "REFUNDED", "CANCELLED"].includes(s)) return `<span class="badge badge-danger">${s}</span>`;
    if (["PARTIAL", "PENDING"].includes(s)) return `<span class="badge badge-warning">${s}</span>`;
    return `<span class="badge badge-neutral">${s}</span>`;
  }
};
