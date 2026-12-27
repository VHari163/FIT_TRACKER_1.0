const MembersPage = {
  allMembers: [],

  async load() {
    const tbody = document.getElementById("membersTbody");
    if (tbody) tbody.innerHTML = App.skeletonTable(8, 5);
    try {
      this.allMembers = await FitTrackAPI.members.getAll();
      this.render();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  render() {
    const q = (document.getElementById("memberSearch")?.value || "").toLowerCase();
    const statusFilter = document.getElementById("statusFilter")?.value || "ALL";
    const user = FitTrackAPI.getCurrentUser();
    const canEdit = user && (user.role === "ADMIN" || user.role === "RECEPTIONIST");

    const filtered = this.allMembers.filter(m => {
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
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-secondary);padding:2rem;">No members found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(m => {
      let bmiBadge = "";
      if (m.height && m.weight && m.height > 0) {
        const hm = m.height / 100;
        const bmi = (m.weight / (hm * hm)).toFixed(1);
        bmiBadge = `<br><span class="badge badge-neutral" style="margin-top:3px;">BMI ${bmi}</span>`;
      }
      return `
      <tr>
        <td>#${m.id}</td>
        <td><strong>${m.name}</strong><br><small style="color:var(--text-secondary)">${m.email}</small></td>
        <td>${m.phone}</td>
        <td>${m.gender}</td>
        <td>${m.joiningDate}</td>
        <td>${m.weight ?? "-"} kg / ${m.height ?? "-"} cm${bmiBadge}</td>
        <td>${App.statusBadge(m.status)}</td>
        <td>
          ${canEdit ? `
            <div style="display:flex;gap:0.4rem;">
              <button class="btn btn-secondary btn-sm" onclick="MembersPage.openEdit(${m.id})">Edit</button>
              ${m.status === "ACTIVE" ? `<button class="btn btn-danger btn-sm" onclick="MembersPage.deactivate(${m.id})">Deactivate</button>` : ""}
            </div>
          ` : `<span style="color:var(--text-muted);font-size:0.8rem;">View Only</span>`}
        </td>
      </tr>
    `;
    }).join("");
  },

  openAdd() {
    document.getElementById("memberModalTitle").textContent = "Register New Member";
    document.getElementById("memberForm").reset();
    document.getElementById("memberId").value = "";
    document.getElementById("mJoiningDate").value = App.todayISO();
    document.getElementById("mStatus").value = "ACTIVE";
    document.getElementById("mPasswordGroup").style.display = "flex";
    document.getElementById("mPassword").required = true;
    App.openModal("memberModal");
  },

  openEdit(id) {
    const m = this.allMembers.find(x => x.id === id);
    if (!m) return;
    document.getElementById("memberModalTitle").textContent = `Edit Member #${m.id}`;
    document.getElementById("memberId").value = m.id;
    document.getElementById("mName").value = m.name;
    document.getElementById("mEmail").value = m.email;
    document.getElementById("mPhone").value = m.phone;
    document.getElementById("mGender").value = m.gender;
    document.getElementById("mDob").value = m.dateOfBirth || "";
    document.getElementById("mAddress").value = m.address || "";
    document.getElementById("mJoiningDate").value = m.joiningDate;
    document.getElementById("mHeight").value = m.height ?? "";
    document.getElementById("mWeight").value = m.weight ?? "";
    document.getElementById("mEmergency").value = m.emergencyContact || "";
    document.getElementById("mStatus").value = m.status;
    document.getElementById("mPassword").value = "";
    document.getElementById("mPassword").required = false;
    document.getElementById("mPasswordGroup").style.display = "flex";
    App.openModal("memberModal");
  },

  async save(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    await App.withLoading(btn, "Saving...", async () => {
      const id = document.getElementById("memberId").value;
      const payload = {
        name: document.getElementById("mName").value.trim(),
        email: document.getElementById("mEmail").value.trim().toLowerCase(),
        phone: document.getElementById("mPhone").value.trim(),
        gender: document.getElementById("mGender").value,
        dateOfBirth: document.getElementById("mDob").value || null,
        address: document.getElementById("mAddress").value.trim() || null,
        joiningDate: document.getElementById("mJoiningDate").value,
        height: document.getElementById("mHeight").value ? Number(document.getElementById("mHeight").value) : null,
        weight: document.getElementById("mWeight").value ? Number(document.getElementById("mWeight").value) : null,
        emergencyContact: document.getElementById("mEmergency").value.trim() || null,
        status: document.getElementById("mStatus").value,
        password: document.getElementById("mPassword").value || null
      };

      try {
        if (id) {
          await FitTrackAPI.members.update(id, payload);
          App.toast("Member updated in TiDB.");
        } else {
          await FitTrackAPI.members.create(payload);
          App.toast("Member registered & login credentials created!");
        }
        App.closeModal("memberModal");
        await this.load();
      } catch (err) {
        App.toast(err.message, "error");
      }
    });
  },

  async deactivate(id) {
    try {
      await FitTrackAPI.members.deactivate(id);
      App.toast("Member deactivated.");
      await this.load();
    } catch (err) {
      App.toast(err.message, "error");
    }
  }
};
