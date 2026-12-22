const PaymentsPage = {
  payments: [],

  async load() {
    const user = FitTrackAPI.getCurrentUser();
    const tbody = document.getElementById("paymentsTbody");
    if (tbody) tbody.innerHTML = App.skeletonTable(9, 4);
    try {
      this.payments = user?.role === "MEMBER"
        ? (user.referenceId ? await FitTrackAPI.payments.getByMember(user.referenceId) : [])
        : await FitTrackAPI.payments.getAll();
      this.render();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  render() {
    const user = FitTrackAPI.getCurrentUser();
    const q = (document.getElementById("paySearch")?.value || "").toLowerCase();

    let rows = this.payments.slice().reverse();
    if (q) {
      rows = rows.filter(p =>
        String(p.id).includes(q) ||
        (p.member?.name || "").toLowerCase().includes(q) ||
        (p.transactionReference || "").toLowerCase().includes(q)
      );
    }

    const tbody = document.getElementById("paymentsTbody");
    tbody.innerHTML = rows.map(p => `
      <tr>
        <td>#${p.id}</td>
        <td><strong>${p.member?.name || "-"}</strong></td>
        <td>${App.formatINR(p.totalAmount)}</td>
        <td>${App.formatINR(p.paidAmount)}</td>
        <td style="color:${Number(p.balanceAmount) > 0 ? "var(--danger)" : "inherit"};font-weight:600;">${App.formatINR(p.balanceAmount)}</td>
        <td>${p.paymentMethod}<br><small style="color:var(--text-secondary)">${p.transactionReference || "-"}</small></td>
        <td>${p.paymentDate}</td>
        <td>${App.statusBadge(p.paymentStatus)}</td>
        <td>
          <div style="display:flex;gap:0.4rem;">
            <button class="btn btn-secondary btn-sm" onclick="PaymentsPage.viewReceipt(${p.id})">Receipt</button>
            ${user?.role !== "MEMBER" && p.paymentStatus !== "REFUNDED" ? `<button class="btn btn-danger btn-sm" onclick="PaymentsPage.refund(${p.id})">Refund</button>` : ""}
          </div>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="9" style="text-align:center;color:var(--text-secondary);padding:1.5rem;">No payment records found.</td></tr>`;
  },

  async openRecordModal() {
    try {
      const members = await FitTrackAPI.members.getAll();
      document.getElementById("payMember").innerHTML = members.map(m => `<option value="${m.id}">${m.name} (#${m.id})</option>`).join("");
      document.getElementById("payDate").value = App.todayISO();
      document.getElementById("payTotal").value = 1000;
      document.getElementById("payPaid").value = 1000;
      App.openModal("paymentModal");
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  async save(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    await App.withLoading(btn, "Recording...", async () => {
      try {
        await FitTrackAPI.payments.record({
          memberId: Number(document.getElementById("payMember").value),
          totalAmount: Number(document.getElementById("payTotal").value),
          paidAmount: Number(document.getElementById("payPaid").value),
          paymentDate: document.getElementById("payDate").value,
          paymentMethod: document.getElementById("payMethod").value,
          transactionReference: document.getElementById("payRef").value.trim() || ("TXN-" + Date.now().toString().slice(-6))
        });
        App.closeModal("paymentModal");
        App.toast("Payment recorded in TiDB.");
        await this.load();
      } catch (err) {
        App.toast(err.message, "error");
      }
    });
  },

  async refund(id) {
    try {
      await FitTrackAPI.payments.refund(id);
      App.toast(`Payment #${id} marked REFUNDED.`, "warning");
      await this.load();
    } catch (err) {
      App.toast(err.message, "error");
    }
  },

  viewReceipt(id) {
    const p = this.payments.find(x => x.id === id);
    if (!p) return;
    document.getElementById("receiptBody").innerHTML = `
      <div style="border:1px dashed var(--border-color);padding:1.25rem;border-radius:var(--radius-sm);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
          <div>
            <strong style="font-size:1.15rem;">PowerFit Fitness Center</strong>
            <div style="font-size:0.8rem;color:var(--text-secondary);">FitTrack Official Payment Receipt</div>
          </div>
          ${App.statusBadge(p.paymentStatus)}
        </div>
        <hr style="border:none;border-top:1px solid var(--border-color);margin:0.75rem 0;">
        <p><strong>Receipt #:</strong> ${p.id}</p>
        <p><strong>Member:</strong> ${p.member?.name || "-"}</p>
        <p><strong>Date:</strong> ${p.paymentDate}</p>
        <p><strong>Method:</strong> ${p.paymentMethod} (${p.transactionReference || "-"})</p>
        <hr style="border:none;border-top:1px solid var(--border-color);margin:0.75rem 0;">
        <p><strong>Total Fee:</strong> ${App.formatINR(p.totalAmount)}</p>
        <p><strong>Amount Paid:</strong> ${App.formatINR(p.paidAmount)}</p>
        <p><strong>Remaining Balance:</strong> ${App.formatINR(p.balanceAmount)}</p>
      </div>
    `;
    App.openModal("receiptModal");
  }
};
