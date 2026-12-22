const AttendancePage = {
  render() {
    const db = FitTrackAPI.getDB();
    const user = FitTrackAPI.getCurrentUser();
    const search = (document.getElementById("attSearch")?.value || "").trim().toLowerCase();
    const dateFilter = document.getElementById("attDateFilter")?.value || "";

    document.getElementById("checkInMember").innerHTML = db.members
      .map(m => `<option value="${m.id}">#${m.id} – ${m.name} (${m.status})</option>`)
      .join("");

    let rows = db.attendance.slice().reverse();
    if (user?.role === "MEMBER" && user.memberId) {
      rows = rows.filter(a => a.memberId === user.memberId);
    }
    if (dateFilter) {
      rows = rows.filter(a => a.date === dateFilter);
    }
    if (search) {
      rows = rows.filter(a => {
        const m = db.members.find(x => x.id === a.memberId);
        return String(a.memberId).includes(search) || (m && m.name.toLowerCase().includes(search));
      });
    }

    const tbody = document.getElementById("attendanceTbody");
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:2rem;">No attendance records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map(a => {
      const m = db.members.find(x => x.id === a.memberId);
      const totalVisits = db.attendance.filter(x => x.memberId === a.memberId).length;
      return `
        <tr>
          <td>#${a.memberId}</td>
          <td><strong>${m ? m.name : "Member #" + a.memberId}</strong></td>
          <td>${a.date}</td>
          <td>${a.checkIn}</td>
          <td>${a.checkOut ? a.checkOut : `<span class="badge badge-warning">In Gym</span>`}</td>
          <td><span class="badge badge-info">${totalVisits} visits</span></td>
          <td>
            ${!a.checkOut ? `<button class="btn btn-primary btn-sm" onclick="AttendancePage.checkOut(${a.id})">Check Out</button>` : ""}
            ${a.note ? `<small style="color:var(--text-secondary);display:block;">Note: ${a.note}</small>` : ""}
          </td>
        </tr>
      `;
    }).join("");
  },

  checkIn(e) {
    e.preventDefault();
    const db = FitTrackAPI.getDB();
    const memberId = Number(document.getElementById("checkInMember").value);
    const member = db.members.find(m => m.id === memberId);

    if (!member || member.status !== "ACTIVE") {
      App.toast("Check-in rejected: Member is inactive.", "error");
      return;
    }

    const activeMembership = db.memberships.find(ms => ms.memberId === memberId && ms.status === "ACTIVE");
    if (!activeMembership) {
      App.toast("Check-in rejected: No active membership found.", "error");
      return;
    }

    const openSession = db.attendance.find(a => a.memberId === memberId && !a.checkOut);
    if (openSession) {
      App.toast("Member is already checked in! Please check out first.", "error");
      return;
    }

    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);
    db.attendance.push({
      id: FitTrackAPI.nextId(db.attendance),
      memberId,
      date: App.todayISO(),
      checkIn: timeStr,
      checkOut: "",
      note: ""
    });

    FitTrackAPI.saveDB(db);
    App.toast(`${member.name} checked in at ${timeStr}.`);
    this.render();
  },

  checkOut(id) {
    const db = FitTrackAPI.getDB();
    const rec = db.attendance.find(a => a.id === id);
    if (!rec) return;
    const now = new Date().toTimeString().slice(0, 5);
    if (now < rec.checkIn) {
      App.toast("Check-out cannot be earlier than check-in.", "error");
      return;
    }
    rec.checkOut = now;
    FitTrackAPI.saveDB(db);
    App.toast(`Checked out at ${now}.`);
    this.render();
  }
};
