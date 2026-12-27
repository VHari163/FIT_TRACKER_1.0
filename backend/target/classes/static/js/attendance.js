const AttendancePage = {
  records: [],

  async load() {
    const user = FitTrackAPI.getCurrentUser();
    const dateFilter = document.getElementById("attDateFilter")?.value || "";
    const tbody = document.getElementById("attendanceTbody");
    if (tbody) tbody.innerHTML = App.skeletonTable(6, 4);
    try {
      if (user?.role === "MEMBER") {
        this.records = user.referenceId ? await FitTrackAPI.attendance.getByMember(user.referenceId) : [];
      } else {
        const [members, att] = await Promise.all([
          FitTrackAPI.members.getAll(),
          FitTrackAPI.attendance.getDaily(dateFilter || null)
        ]);
        document.getElementById("checkInMember").innerHTML = members
          .map(m => `<option value="${m.id}">#${m.id} – ${m.name} (${m.status})</option>`)
          .join("");
        this.records = att;
      }
      this.render();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  render() {
    const user = FitTrackAPI.getCurrentUser();
    const isMember = user?.role === "MEMBER";
    const search = (document.getElementById("attSearch")?.value || "").trim().toLowerCase();

    let rows = this.records.slice().reverse();
    if (search) {
      rows = rows.filter(a =>
        String(a.member?.id || "").includes(search) ||
        (a.member?.name || "").toLowerCase().includes(search)
      );
    }

    const tbody = document.getElementById("attendanceTbody");
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:2rem;">No attendance records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map(a => `
      <tr>
        <td>#${a.member?.id || "-"}</td>
        <td><strong>${a.member?.name || "-"}</strong></td>
        <td>${a.attendanceDate}</td>
        <td>${a.checkIn}</td>
        <td>${a.checkOut ? a.checkOut : `<span class="badge badge-warning">In Gym</span>`}</td>
        <td>
          ${!isMember && !a.checkOut ? `
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" onclick="AttendancePage.checkOut(${a.id}, false)">Check Out</button>
              <button class="btn btn-secondary btn-sm" onclick="AttendancePage.checkOut(${a.id}, true)">Correct w/ Note</button>
            </div>
          ` : ""}
          ${a.correctionNote ? `<small style="color:var(--text-secondary);display:block;">Audit: ${a.correctionNote}</small>` : ""}
        </td>
      </tr>
    `).join("");
  },

  async checkIn(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    await App.withLoading(btn, "Checking In...", async () => {
      try {
        const memberId = Number(document.getElementById("checkInMember").value);
        await FitTrackAPI.attendance.checkIn(memberId);
        App.toast("Checked in successfully.");
        await this.load();
      } catch (err) {
        App.toast(err.message, "error");
      }
    });
  },

  async checkOut(id, withNote = false) {
    let note = null;
    if (withNote) {
      note = prompt("Enter receptionist audit/correction note (e.g. Forgot to check out):");
      if (note === null) return;
    }
    try {
      await FitTrackAPI.attendance.checkOut(id, note);
      App.toast("Checked out successfully.");
      await this.load();
    } catch (err) {
      App.toast(err.message, "error");
    }
  }
};
