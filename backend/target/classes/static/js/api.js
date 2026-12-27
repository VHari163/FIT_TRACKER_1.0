/**
 * FitTrack Live REST API Client (Spring Boot -> TiDB Cloud MySQL)
 */
const API_BASE_URL =
  window.location.protocol === "file:"
    ? "http://localhost:8080/api"
    : `${window.location.origin}/api`;

const FitTrackAPI = {
  getCurrentUser() {
    const raw = localStorage.getItem("fittrack_current_user");
    return raw ? JSON.parse(raw) : null;
  },
  setCurrentUser(user) {
    localStorage.setItem("fittrack_current_user", JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem("fittrack_current_user");
    window.location.href = "login.html";
  },

  async request(endpoint, options = {}) {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Request failed (${res.status})`);
    }
    return res.status === 204 ? null : res.json();
  },

  auth: {
    login: (email, password, role) =>
      FitTrackAPI.request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, role })
      }),
    forgotPassword: (email) =>
      FitTrackAPI.request("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      }),
    verifyOtp: (email, otp) =>
      FitTrackAPI.request("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp })
      }),
    resetPassword: (email, otp, newPassword) =>
      FitTrackAPI.request("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, otp, newPassword })
      })
  },
  profile: {
    get: (userId) => FitTrackAPI.request(`/profile/${userId}`),
    update: (userId, data) =>
      FitTrackAPI.request(`/profile/${userId}`, {
        method: "PUT",
        body: JSON.stringify(data)
      })
  },
  members: {
    getAll: () => FitTrackAPI.request("/members"),
    getById: (id) => FitTrackAPI.request(`/members/${id}`),
    create: (data) => FitTrackAPI.request("/members", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => FitTrackAPI.request(`/members/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deactivate: (id) => FitTrackAPI.request(`/members/${id}`, { method: "DELETE" })
  },
  trainers: {
    getAll: () => FitTrackAPI.request("/trainers"),
    create: (data) => FitTrackAPI.request("/trainers", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => FitTrackAPI.request(`/trainers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deactivate: (id) => FitTrackAPI.request(`/trainers/${id}`, { method: "DELETE" }),
    assign: (data) => FitTrackAPI.request("/trainers/assign", { method: "POST", body: JSON.stringify(data) }),
    getAllAssignments: () => FitTrackAPI.request("/trainers/assignments"),
    getMemberAssignments: (memberId) => FitTrackAPI.request(`/trainers/assignments/member/${memberId}`),
    getTrainerAssignments: (trainerId) => FitTrackAPI.request(`/trainers/${trainerId}/assignments`)
  },
  memberships: {
    getPlans: () => FitTrackAPI.request("/memberships/plans"),
    createPlan: (data) => FitTrackAPI.request("/memberships/plans", { method: "POST", body: JSON.stringify(data) }),
    updatePlan: (id, data) => FitTrackAPI.request(`/memberships/plans/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deletePlan: (id) => FitTrackAPI.request(`/memberships/plans/${id}`, { method: "DELETE" }),
    getAll: () => FitTrackAPI.request("/memberships"),
    getByMember: (memberId) => FitTrackAPI.request(`/memberships/member/${memberId}`),
    create: (data) => FitTrackAPI.request("/memberships", { method: "POST", body: JSON.stringify(data) })
  },
  attendance: {
    checkIn: (memberId) => FitTrackAPI.request("/attendance/check-in", { method: "POST", body: JSON.stringify({ memberId }) }),
    checkOut: (id, correctionNote) => FitTrackAPI.request(`/attendance/${id}/check-out`, { method: "PUT", body: JSON.stringify({ correctionNote }) }),
    getDaily: (date) => FitTrackAPI.request(`/attendance/daily${date ? "?date=" + date : ""}`),
    getByMember: (memberId) => FitTrackAPI.request(`/attendance/member/${memberId}`)
  },
  payments: {
    getAll: () => FitTrackAPI.request("/payments"),
    getByMember: (id) => FitTrackAPI.request(`/payments/member/${id}`),
    getPending: () => FitTrackAPI.request("/payments/pending"),
    record: (data) => FitTrackAPI.request("/payments", { method: "POST", body: JSON.stringify(data) }),
    refund: (id) => FitTrackAPI.request(`/payments/${id}/refund`, { method: "PUT" }),
    payBalance: (id, data) => FitTrackAPI.request(`/payments/${id}/pay-balance`, { method: "PUT", body: JSON.stringify(data) })
  },
  workouts: {
    getAll: () => FitTrackAPI.request("/workouts"),
    getByMember: (id) => FitTrackAPI.request(`/workouts/member/${id}`),
    create: (data) => FitTrackAPI.request("/workouts", { method: "POST", body: JSON.stringify(data) }),
    remove: (id) => FitTrackAPI.request(`/workouts/${id}`, { method: "DELETE" }),
    toggleExercise: (exerciseId) => FitTrackAPI.request(`/workouts/exercises/${exerciseId}/toggle`, { method: "PUT" })
  },
  dashboard: {
    stats: () => FitTrackAPI.request("/dashboard/stats")
  }
};
