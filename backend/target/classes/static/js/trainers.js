const TrainersPage = {
  render() {
    const db = FitTrackAPI.getDB();
    const tbody = document.getElementById("trainersTbody");
    tbody.innerHTML = db.trainers.map(t => {
      const assignedCount = db.assignments.filter(a => a.trainerId === t.id && a.status === "ACTIVE").length;
      return `
        <tr>
          <td>#${t.id}</td>
          <td><strong>${t.name}</strong><br><small style="color:var(--text-secondary)">${t.email}</small></td>
          <td>${t.specialization}</td>
          <td>${t.experience} yrs</td>
          <td>${t.availability}</td>
          <td>${App.formatINR(t.salary)}</td>
          <td><span class="badge badge-info">${assignedCount} members</span></td>
          <td>${App.statusBadge(t.status)}</td>
          <td>
            <div style="display:flex;gap:0.4rem;">
              <button class="btn btn-secondary btn-sm" onclick="TrainersPage.openEdit(${t.id})">Edit</button>
              <button class="btn ${t.status === "ACTIVE" ? "btn-danger" : "btn-primary"} btn-sm" onclick="TrainersPage.toggleStatus(${t.id})">
                ${t.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    const assignTbody = document.getElementById("assignmentsTbody");
    assignTbody.innerHTML = db.assignments.map(a => {
      const m = db.members.find(x => x.id === a.memberId);
      const t = db.trainers.find(x => x.id === a.trainerId);
      return `
        <tr>
          <td><strong>${m ? m.name : "#" + a.memberId}</strong></td>
          <td>${t ? t.name : "#" + a.trainerId}</td>
          <td>${t ? t.specialization : "-"}</td>
          <td>${a.startDate} → ${a.endDate}</td>
          <td>${App.statusBadge(a.status)}</td>
        </tr>
      `;
    }).join("");
  },

  openAdd() {
    document.getElementById("trainerModalTitle").textContent = "Add Trainer";
    document.getElementById("trainerForm").reset();
    document.getElementById("trainerId").value = "";
    document.getElementById("tJoiningDate").value = App.todayISO();
    App.openModal("trainerModal");
  },

  openEdit(id) {
    const db = FitTrackAPI.getDB();
    const t = db.trainers.find(x => x.id === id);
    if (!t) return;
    document.getElementById("trainerModalTitle").textContent = `Edit Trainer #${t.id}`;
    document.getElementById("trainerId").value = t.id;
    document.getElementById("tName").value = t.name;
    document.getElementById("tEmail").value = t.email;
    document.getElementById("tPhone").value = t.phone;
    document.getElementById("tSpec").value = t.specialization;
    document.getElementById("tExp").value = t.experience;
    document.getElementById("tSalary").value = t.salary;
    document.getElementById("tJoiningDate").value = t.joiningDate;
    document.getElementById("tAvailability").value = t.availability;
    document.getElementById("tStatus").value = t.status;
    App.openModal("trainerModal");
  },

  save(e) {
    e.preventDefault();
    const db = FitTrackAPI.getDB();
    const id = document.getElementById("trainerId").value;
    const payload = {
      id: id ? Number(id) : FitTrackAPI.nextId(db.trainers),
      name: document.getElementById("tName").value.trim(),
      email: document.getElementById("tEmail").value.trim(),
      phone: document.getElementById("tPhone").value.trim(),
      specialization: document.getElementById("tSpec").value,
      experience: Number(document.getElementById("tExp").value || 0),
      salary: Number(document.getElementById("tSalary").value || 0),
      joiningDate: document.getElementById("tJoiningDate").value,
      availability: document.getElementById("tAvailability").value.trim(),
      status: document.getElementById("tStatus").value
    };

    if (id) {
      const idx = db.trainers.findIndex(x => x.id === Number(id));
      db.trainers[idx] = payload;
      App.toast("Trainer updated.");
    } else {
      db.trainers.push(payload);
      App.toast("Trainer added.");
    }
    FitTrackAPI.saveDB(db);
    App.closeModal("trainerModal");
    this.render();
  },

  toggleStatus(id) {
    const db = FitTrackAPI.getDB();
    const t = db.trainers.find(x => x.id === id);
    if (!t) return;
    t.status = t.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    FitTrackAPI.saveDB(db);
    App.toast(`Trainer ${t.name} is now ${t.status}.`);
    this.render();
  },

  openAssignModal() {
    const db = FitTrackAPI.getDB();
    document.getElementById("assignMember").innerHTML = db.members
      .filter(m => m.status === "ACTIVE")
      .map(m => `<option value="${m.id}">${m.name} (#${m.id})</option>`).join("");
    document.getElementById("assignTrainer").innerHTML = db.trainers
      .filter(t => t.status === "ACTIVE")
      .map(t => `<option value="${t.id}">${t.name} – ${t.specialization}</option>`).join("");
    document.getElementById("assignStart").value = App.todayISO();
    document.getElementById("assignEnd").value = App.addDaysISO(App.todayISO(), 30);
    App.openModal("assignModal");
  },

  saveAssignment(e) {
    e.preventDefault();
    const db = FitTrackAPI.getDB();
    const memberId = Number(document.getElementById("assignMember").value);
    const trainerId = Number(document.getElementById("assignTrainer").value);

    // One active primary trainer per member: deactivate previous active assignment
    db.assignments.forEach(a => {
      if (a.memberId === memberId && a.status === "ACTIVE") {
        a.status = "COMPLETED";
      }
    });

    db.assignments.push({
      id: FitTrackAPI.nextId(db.assignments),
      memberId,
      trainerId,
      startDate: document.getElementById("assignStart").value,
      endDate: document.getElementById("assignEnd").value,
      status: "ACTIVE"
    });
    FitTrackAPI.saveDB(db);
    App.closeModal("assignModal");
    App.toast("Trainer assigned to member.");
    this.render();
  }
};
