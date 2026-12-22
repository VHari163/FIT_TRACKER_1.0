const MembersPage = {
  render() {
    const db = FitTrackAPI.getDB();
    const q = (document.getElementById("memberSearch")?.value || "").toLowerCase();
    const statusFilter = document.getElementById("statusFilter")?.value || "ALL";

    const filtered = db.members.filter(m => {
      const matchText =
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        String(m.id).includes(q);
      const matchStatus = statusFilter === "ALL" || m.status === statusFilter;
      return matchText && matchStatus;
    });

    const tbody = document.getElementById("membersTbody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:2rem;">No members match your search.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(m => `
      <tr>
        <td>#${m.id}</td>
        <td>
          <strong>${m.name}</strong><br>
          <small style="color:var(--text-secondary)">${m.email}</small>
        </td>
        <td>${m.phone}</td>
        <td>${m.gender}</td>
        <td>${m.joiningDate}</td>
        <td>${m.weight} kg / ${m.height} cm</td>
        <td>${App.statusBadge(m.status)}</td>
        <td>
          <div style="display:flex;gap:0.4rem;">
            <button class="btn btn-secondary btn-sm" onclick="MembersPage.openEdit(${m.id})">Edit</button>
            <button class="btn ${m.status === "ACTIVE" ? "btn-danger" : "btn-primary"} btn-sm" onclick="MembersPage.toggleStatus(${m.id})">
              ${m.status === "ACTIVE" ? "Deactivate" : "Activate"}
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  openAdd() {
    document.getElementById("memberModalTitle").textContent = "Register New Member";
    document.getElementById("memberForm").reset();
    document.getElementById("memberId").value = "";
    document.getElementById("mJoiningDate").value = App.todayISO();
    document.getElementById("mStatus").value = "ACTIVE";
    App.openModal("memberModal");
  },

  openEdit(id) {
    const db = FitTrackAPI.getDB();
    const m = db.members.find(x => x.id === id);
    if (!m) return;
    document.getElementById("memberModalTitle").textContent = `Edit Member #${m.id}`;
    document.getElementById("memberId").value = m.id;
    document.getElementById("mName").value = m.name;
    document.getElementById("mEmail").value = m.email;
    document.getElementById("mPhone").value = m.phone;
    document.getElementById("mGender").value = m.gender;
    document.getElementById("mDob").value = m.dob || "";
    document.getElementById("mAddress").value = m.address || "";
    document.getElementById("mJoiningDate").value = m.joiningDate;
    document.getElementById("mHeight").value = m.height || "";
    document.getElementById("mWeight").value = m.weight || "";
    document.getElementById("mEmergency").value = m.emergencyContact || "";
    document.getElementById("mStatus").value = m.status;
    App.openModal("memberModal");
  },

  save(e) {
    e.preventDefault();
    const db = FitTrackAPI.getDB();
    const id = document.getElementById("memberId").value;
    const email = document.getElementById("mEmail").value.trim().toLowerCase();
    const phone = document.getElementById("mPhone").value.trim();

    if (!/^\d{10}$/.test(phone)) {
      App.toast("Mobile number must be 10 digits.", "error");
      return;
    }

    const duplicateEmail = db.members.find(m => m.email.toLowerCase() === email && String(m.id) !== String(id));
    if (duplicateEmail) {
      App.toast("Email already exists for another member.", "error");
      return;
    }

    const payload = {
      id: id ? Number(id) : FitTrackAPI.nextId(db.members),
      name: document.getElementById("mName").value.trim(),
      email,
      phone,
      gender: document.getElementById("mGender").value,
      dob: document.getElementById("mDob").value,
      address: document.getElementById("mAddress").value.trim(),
      joiningDate: document.getElementById("mJoiningDate").value,
      height: Number(document.getElementById("mHeight").value || 0),
      weight: Number(document.getElementById("mWeight").value || 0),
      emergencyContact: document.getElementById("mEmergency").value.trim(),
      status: document.getElementById("mStatus").value
    };

    if (id) {
      const idx = db.members.findIndex(m => m.id === Number(id));
      db.members[idx] = payload;
      App.toast("Member updated successfully.");
    } else {
      db.members.push(payload);
      App.toast("New member registered successfully.");
    }

    FitTrackAPI.saveDB(db);
    App.closeModal("memberModal");
    this.render();
  },

  toggleStatus(id) {
    const db = FitTrackAPI.getDB();
    const m = db.members.find(x => x.id === id);
    if (!m) return;
    m.status = m.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    FitTrackAPI.saveDB(db);
    App.toast(`Member ${m.name} marked ${m.status}.`);
    this.render();
  }
};
