const TrainersPage = {
  trainers: [],
  assignments: [],

  async load() {
    const user = FitTrackAPI.getCurrentUser();
    const tbody = document.getElementById("trainersTbody");
    const assignTbody = document.getElementById("assignmentsTbody");
    if (tbody) tbody.innerHTML = App.skeletonTable(6, 4);
    if (assignTbody) assignTbody.innerHTML = App.skeletonTable(5, 3);
    try {
      if (user?.role === "MEMBER") {
        this.trainers = await FitTrackAPI.trainers.getAll();
        this.assignments = user.referenceId
          ? await FitTrackAPI.trainers.getMemberAssignments(user.referenceId)
          : [];
      } else {
        const [tList, aList] = await Promise.all([
          FitTrackAPI.trainers.getAll(),
          FitTrackAPI.trainers.getAllAssignments()
        ]);
        this.trainers = tList;
        this.assignments = aList;
      }
      this.render();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  render() {
    const user = FitTrackAPI.getCurrentUser();
    const isStaff = user && (user.role === "ADMIN" || user.role === "RECEPTIONIST");

    const tbody = document.getElementById("trainersTbody");
    tbody.innerHTML = this.trainers.map(t => `
      <tr>
        <td>#${t.id}</td>
        <td><strong>${t.name}</strong><br><small style="color:var(--text-secondary)">${t.email}</small></td>
        <td>${t.specialization}</td>
        <td>${t.experience} yrs</td>
        <td>${t.availability || "-"}</td>
        ${isStaff ? `<td>${App.formatINR(t.salary)}</td>` : ""}
        <td>${App.statusBadge(t.status)}</td>
        ${isStaff ? `
          <td>
            <div style="display:flex;gap:0.4rem;">
              <button class="btn btn-secondary btn-sm" onclick="TrainersPage.openEdit(${t.id})">Edit</button>
              ${t.status === "ACTIVE" ? `<button class="btn btn-danger btn-sm" onclick="TrainersPage.deactivate(${t.id})">Deactivate</button>` : ""}
            </div>
          </td>
        ` : ""}
      </tr>
    `).join("") || `<tr><td colspan="8">No trainers found.</td></tr>`;

    const assignTbody = document.getElementById("assignmentsTbody");
    assignTbody.innerHTML = this.assignments.map(a => `
      <tr>
        <td><strong>${a.member?.name || "-"}</strong></td>
        <td>${a.trainer?.name || "-"}</td>
        <td>${a.trainer?.specialization || "-"}</td>
        <td>${a.startDate} → ${a.endDate}</td>
        <td>${App.statusBadge(a.status)}</td>
      </tr>
    `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:1.5rem;">No trainer assigned yet.</td></tr>`;
  },

  openAdd() {
    document.getElementById("trainerModalTitle").textContent = "Add Trainer";
    document.getElementById("trainerForm").reset();
    document.getElementById("trainerId").value = "";
    document.getElementById("tJoiningDate").value = App.todayISO();
    document.getElementById("tPassword").required = true;
    App.openModal("trainerModal");
  },

  openEdit(id) {
    const t = this.trainers.find(x => x.id === id);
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
    document.getElementById("tAvailability").value = t.availability || "";
    document.getElementById("tStatus").value = t.status;
    document.getElementById("tPassword").value = "";
    document.getElementById("tPassword").required = false;
    App.openModal("trainerModal");
  },

  async save(e) {
    e.preventDefault();
    const id = document.getElementById("trainerId").value;
    const payload = {
      name: document.getElementById("tName").value.trim(),
      email: document.getElementById("tEmail").value.trim().toLowerCase(),
      phone: document.getElementById("tPhone").value.trim(),
      specialization: document.getElementById("tSpec").value,
      experience: Number(document.getElementById("tExp").value || 0),
      salary: Number(document.getElementById("tSalary").value || 0),
      joiningDate: document.getElementById("tJoiningDate").value,
      availability: document.getElementById("tAvailability").value.trim(),
      status: document.getElementById("tStatus").value,
      password: document.getElementById("tPassword").value || null
    };

    try {
      if (id) {
        await FitTrackAPI.trainers.update(id, payload);
        App.toast("Trainer updated in TiDB.");
      } else {
        await FitTrackAPI.trainers.create(payload);
        App.toast("Trainer added & login credentials created!");
      }
      App.closeModal("trainerModal");
      await this.load();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  async deactivate(id) {
    try {
      await FitTrackAPI.trainers.deactivate(id);
      App.toast("Trainer deactivated.");
      await this.load();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  async openAssignModal() {
    try {
      const members = await FitTrackAPI.members.getAll();
      document.getElementById("assignMember").innerHTML = members
        .filter(m => m.status === "ACTIVE")
        .map(m => `<option value="${m.id}">${m.name} (#${m.id})</option>`).join("");
      document.getElementById("assignTrainer").innerHTML = this.trainers
        .filter(t => t.status === "ACTIVE")
        .map(t => `<option value="${t.id}">${t.name} – ${t.specialization}</option>`).join("");
      document.getElementById("assignStart").value = App.todayISO();
      document.getElementById("assignEnd").value = App.addDaysISO(App.todayISO(), 30);
      App.openModal("assignModal");
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  async saveAssignment(e) {
    e.preventDefault();
    try {
      await FitTrackAPI.trainers.assign({
        memberId: Number(document.getElementById("assignMember").value),
        trainerId: Number(document.getElementById("assignTrainer").value),
        startDate: document.getElementById("assignStart").value,
        endDate: document.getElementById("assignEnd").value
      });
      App.closeModal("assignModal");
      App.toast("Trainer assigned in TiDB.");
      await this.load();
    } catch (err) {
      App.toast(err.message, "error");
    }
  }
};
