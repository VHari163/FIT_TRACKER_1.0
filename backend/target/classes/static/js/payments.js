const PaymentsPage = {
  render() {
    const db = FitTrackAPI.getDB();
    const user = FitTrackAPI.getCurrentUser();
    const q = (document.getElementById("paySearch")?.value || "").toLowerCase();

    let rows = db.payments.slice().reverse();
    if (user?.role === "MEMBER" && user.memberId) {
      rows = rows.filter(p => p.memberId === user.memberId);
    }
    if (q) {
      rows = rows.filter(p => {
        const m = db.members.find(x => x.id === p.memberId);
        return String(p.id).includes(q) || (m && m.name.toLowerCase().includes(q)) || (p.reference || "").toLowerCase().includes(q);
      });
    }

    const tbody = document.getElementById("paymentsTbody");
    tbody.innerHTML = rows.map(p => {
      const m = db.members.find(x => x.id === p.memberId);
      return `
        <tr>
          <td>#${p.id}</td>
          <td><strong>${m ? m.name : "Member #" + p.memberId}</strong></td>
          <td>${App.formatINR(p.totalAmount)}</td>
          <td>${App.formatINR(p.paidAmount)}</td>
          <td style="color:${p.balance > 0 ? "var(--danger)" : "inherit"};font-weight:600;">${App.formatINR(p.balance)}</td>
          <td>${p.method}<br><small style="color:var(--text-secondary)">${p.reference || "-"}</small></td>
          <td>${p.paymentDate}</td>
          <td>${App.statusBadge(p.status)}</td>
          <td>
            <div style="display:flex;gap:0.4rem;">
              <button class="btn btn-secondary btn-sm" onclick="PaymentsPage.viewReceipt(${p.id})">Receipt</button>
              ${user?.role !== "MEMBER" && p.status !== "REFUNDED" ? `<button class="btn btn-danger btn-sm" onclick="PaymentsPage.refund(${p.id})">Refund</button>` : ""}
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  openRecordModal() {
    const db = FitTrackAPI.getDB();
    document.getElementById("payMember").innerHTML = db.members.map(m => `<option value="${m.id}">${m.name} (#${m.id})</option>`).join("");
    document.getElementById("payDate").value = App.todayISO();
    document.getElementById("payTotal").value = 1000;
    document.getElementById("payPaid").value = 1000;
    App.openModal("paymentModal");
  },

  save(e) {
    e.preventDefault();
    const db = FitTrackAPI.getDB();
    const memberId = Number(document.getElementById("payMember").value);
    const totalAmount = Number(document.getElementById("payTotal").value);
    const paidAmount = Number(document.getElementById("payPaid").value);

    if (paidAmount > totalAmount) {
      App.toast("Paid amount cannot exceed total amount.", "error");
      return;
    }

    const balance = totalAmount - paidAmount;
    const status = balance === 0 ? "PAID" : "PARTIAL";
    const ms = db.memberships.find(x => x.memberId === memberId);

    db.payments.push({
      id: FitTrackAPI.nextId(db.payments),
      memberId,
      membershipId: ms ? ms.id : null,
      totalAmount,
      paidAmount,
      balance,
      paymentDate: document.getElementById("payDate").value,
      method: document.getElementById("payMethod").value,
      reference: document.getElementById("payRef").value.trim() || ("TXN-" + Date.now().toString().slice(-6)),
      status
    });

    FitTrackAPI.saveDB(db);
    App.closeModal("paymentModal");
    App.toast(`Payment recorded (${status}).`);
    this.render();
  },

  refund(id) {
    const db = FitTrackAPI.getDB();
    const p = db.payments.find(x => x.id === id);
    if (!p) return;
    p.status = "REFUNDED";
    FitTrackAPI.saveDB(db);
    App.toast(`Payment #${id} marked REFUNDED (financial history preserved).`, "warning");
    this.render();
  },

  viewReceipt(id) {
    const db = FitTrackAPI.getDB();
    const p = db.payments.find(x => x.id === id);
    if (!p) return;
    const m = db.members.find(x => x.id === p.memberId);
    document.getElementById("receiptBody").innerHTML = `
      <div style="border:1px dashed var(--border-color);padding:1.25rem;border-radius:var(--radius-sm);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
          <div>
            <strong style="font-size:1.15rem;">PowerFit Fitness Center</strong>
            <div style="font-size:0.8rem;color:var(--text-secondary);">FitTrack Official Payment Receipt</div>
          </div>
          ${App.statusBadge(p.status)}
        </div>
        <hr style="border:none;border-top:1px solid var(--border-color);margin:0.75rem 0;">
        <p><strong>Receipt #:</strong> ${p.id}</p>
        <p><strong>Member:</strong> ${m ? m.name : "Member #" + p.memberId}</p>
        <p><strong>Date:</strong> ${p.paymentDate}</p>
        <p><strong>Method:</strong> ${p.method} (${p.reference})</p>
        <hr style="border:none;border-top:1px solid var(--border-color);margin:0.75rem 0;">
        <p><strong>Total Fee:</strong> ${App.formatINR(p.totalAmount)}</p>
        <p><strong>Amount Paid:</strong> ${App.formatINR(p.paidAmount)}</p>
        <p><strong>Remaining Balance:</strong> ${App.formatINR(p.balance)}</p>
      </div>
    `;
    App.openModal("receiptModal");
  }
};
