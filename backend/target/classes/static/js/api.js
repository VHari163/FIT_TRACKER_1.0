/**
 * FitTrack API & Local Demo Store
 * Currently backed by localStorage with PowerFit Fitness Center seed data
 * so the UI can be previewed standalone. Ready to switch to Spring Boot
 * REST endpoints at API_BASE_URL = "http://localhost:8080/api".
 */
const API_BASE_URL =
  window.location.protocol === "file:"
    ? "http://localhost:8080/api"
    : `${window.location.origin}/api`;
const STORAGE_KEY = "fittrack_demo_db_v1";

const DEFAULT_DB = {
  users: [
    { id: 1, name: "Vikram Malhotra", email: "admin@powerfit.in", role: "ADMIN" },
    { id: 2, name: "Arjun Nair", email: "arjun@powerfit.in", role: "TRAINER", trainerId: 1 },
    { id: 3, name: "Rahul Sharma", email: "rahul@gmail.com", role: "MEMBER", memberId: 101 },
    { id: 4, name: "Sneha Patel", email: "reception@powerfit.in", role: "RECEPTIONIST" }
  ],
  plans: [
    { id: 1, name: "Monthly", durationDays: 30, price: 1000, description: "Full gym floor & locker access" },
    { id: 2, name: "Quarterly", durationDays: 90, price: 2500, description: "3-month plan with 1 fitness assessment" },
    { id: 3, name: "Half-Yearly", durationDays: 180, price: 4500, description: "6-month value plan + group classes" },
    { id: 4, name: "Yearly", durationDays: 365, price: 8000, description: "Annual unlimited gym + diet guidance" },
    { id: 5, name: "Premium", durationDays: 365, price: 12000, description: "All-access + priority trainer & steam" }
  ],
  members: [
    { id: 101, name: "Rahul Sharma", email: "rahul@gmail.com", phone: "9876543210", gender: "Male", dob: "1996-05-14", address: "Indiranagar, Bengaluru", joiningDate: "2026-12-01", height: 175, weight: 74, emergencyContact: "9876500001", status: "ACTIVE" },
    { id: 102, name: "Priya Verma", email: "priya.v@gmail.com", phone: "9876543211", gender: "Female", dob: "1998-08-22", address: "Koramangala, Bengaluru", joiningDate: "2026-11-15", height: 163, weight: 58, emergencyContact: "9876500002", status: "ACTIVE" },
    { id: 103, name: "Ramesh Iyer", email: "ramesh.iyer@gmail.com", phone: "9876543212", gender: "Male", dob: "1992-02-10", address: "HSR Layout, Bengaluru", joiningDate: "2026-10-01", height: 178, weight: 82, emergencyContact: "9876500003", status: "ACTIVE" },
    { id: 104, name: "Divya Nair", email: "divya.n@gmail.com", phone: "9876543213", gender: "Female", dob: "1995-11-03", address: "Jayanagar, Bengaluru", joiningDate: "2026-09-10", height: 166, weight: 61, emergencyContact: "9876500004", status: "ACTIVE" },
    { id: 105, name: "Karthik Rao", email: "karthik.r@gmail.com", phone: "9876543214", gender: "Male", dob: "1990-07-19", address: "Whitefield, Bengaluru", joiningDate: "2025-11-01", height: 180, weight: 86, emergencyContact: "9876500005", status: "INACTIVE" }
  ],
  trainers: [
    { id: 1, name: "Arjun Nair", email: "arjun@powerfit.in", phone: "9900112201", specialization: "Weight Training", experience: 6, salary: 42000, joiningDate: "2022-03-01", availability: "06:00 AM - 02:00 PM", status: "ACTIVE" },
    { id: 2, name: "Kiran Deshmukh", email: "kiran@powerfit.in", phone: "9900112202", specialization: "Yoga", experience: 5, salary: 38000, joiningDate: "2023-01-15", availability: "06:00 AM - 12:00 PM", status: "ACTIVE" },
    { id: 3, name: "Suresh Menon", email: "suresh@powerfit.in", phone: "9900112203", specialization: "Cardio", experience: 4, salary: 35000, joiningDate: "2023-06-10", availability: "04:00 PM - 10:00 PM", status: "ACTIVE" },
    { id: 4, name: "Meera Kapoor", email: "meera@powerfit.in", phone: "9900112204", specialization: "CrossFit", experience: 7, salary: 48000, joiningDate: "2021-09-01", availability: "07:00 AM - 03:00 PM", status: "ACTIVE" }
  ],
  memberships: [
    { id: 1, memberId: 101, planId: 1, startDate: "2026-12-21", expiryDate: "2027-01-20", amount: 1000, status: "ACTIVE" },
    { id: 2, memberId: 102, planId: 2, startDate: "2026-11-15", expiryDate: "2027-02-13", amount: 2500, status: "ACTIVE" },
    { id: 3, memberId: 103, planId: 4, startDate: "2026-10-01", expiryDate: "2027-10-01", amount: 8000, status: "ACTIVE" },
    { id: 4, memberId: 104, planId: 3, startDate: "2026-09-10", expiryDate: "2027-03-09", amount: 4500, status: "ACTIVE" },
    { id: 5, memberId: 105, planId: 1, startDate: "2026-10-15", expiryDate: "2026-11-14", amount: 1000, status: "EXPIRED" }
  ],
  assignments: [
    { id: 1, memberId: 101, trainerId: 1, startDate: "2026-12-21", endDate: "2027-01-20", status: "ACTIVE" },
    { id: 2, memberId: 102, trainerId: 2, startDate: "2026-11-15", endDate: "2027-02-13", status: "ACTIVE" },
    { id: 3, memberId: 103, trainerId: 3, startDate: "2026-10-01", endDate: "2027-10-01", status: "ACTIVE" },
    { id: 4, memberId: 104, trainerId: 1, startDate: "2026-09-10", endDate: "2027-03-09", status: "ACTIVE" }
  ],
  attendance: [
    { id: 1, memberId: 101, date: "2026-12-22", checkIn: "06:05", checkOut: "07:25", note: "" },
    { id: 2, memberId: 102, date: "2026-12-22", checkIn: "06:55", checkOut: "08:05", note: "" },
    { id: 3, memberId: 103, date: "2026-12-22", checkIn: "07:15", checkOut: "", note: "" },
    { id: 4, memberId: 104, date: "2026-12-21", checkIn: "17:30", checkOut: "18:45", note: "" }
  ],
  payments: [
    { id: 5001, memberId: 101, membershipId: 1, totalAmount: 1000, paidAmount: 1000, balance: 0, paymentDate: "2026-12-21", method: "UPI", reference: "UPI-99482104", status: "PAID" },
    { id: 5002, memberId: 102, membershipId: 2, totalAmount: 2500, paidAmount: 1500, balance: 1000, paymentDate: "2026-12-10", method: "Credit Card", reference: "CC-772190", status: "PARTIAL" },
    { id: 5003, memberId: 103, membershipId: 3, totalAmount: 8000, paidAmount: 8000, balance: 0, paymentDate: "2026-12-05", method: "Bank Transfer", reference: "NEFT-448120", status: "PAID" },
    { id: 5004, memberId: 104, membershipId: 4, totalAmount: 4500, paidAmount: 4500, balance: 0, paymentDate: "2026-12-02", method: "Cash", reference: "CASH-104", status: "PAID" }
  ],
  workouts: [
    {
      id: 1,
      memberId: 101,
      trainerId: 1,
      name: "Upper Body Strength & Hypertrophy",
      workoutDate: "2026-12-22",
      instructions: "Warm up 10 mins on treadmill. Focus on controlled eccentric tempo.",
      exercises: [
        { name: "Bench Press", sets: 3, reps: 12, rest: "60s" },
        { name: "Squats", sets: 3, reps: 15, rest: "90s" },
        { name: "Push-ups", sets: 3, reps: 15, rest: "45s" },
        { name: "Lat Pulldown", sets: 3, reps: 12, rest: "60s" },
        { name: "Shoulder Press", sets: 3, reps: 10, rest: "60s" }
      ]
    },
    {
      id: 2,
      memberId: 102,
      trainerId: 2,
      name: "Core Mobility & Vinyasa Flow",
      workoutDate: "2026-12-22",
      instructions: "Maintain steady nasal breathing throughout each hold.",
      exercises: [
        { name: "Sun Salutation (Surya Namaskar)", sets: 4, reps: 8, rest: "30s" },
        { name: "Plank Hold", sets: 3, reps: 45, rest: "45s" },
        { name: "Bridge Pose", sets: 3, reps: 12, rest: "30s" }
      ]
    }
  ],
  gymMetricsBaseline: {
    // PowerFit Fitness Center scale context from specification
    totalMembersScale: 300,
    activeMembersScale: 245,
    expiredMembersScale: 55,
    totalTrainersScale: 8,
    todaysAttendanceScale: 92,
    monthlyRevenueScale: 150000,
    pendingPaymentsScale: 12000
  }
};

function loadDB() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DB));
    return structuredClone(DEFAULT_DB);
  }
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DB));
    return structuredClone(DEFAULT_DB);
  }
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function nextId(items) {
  return items.length ? Math.max(...items.map(i => Number(i.id))) + 1 : 1;
}

const FitTrackAPI = {
  getDB: loadDB,
  saveDB,
  nextId,
  resetDemo() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DB));
  },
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
      throw new Error(err.message || `API error ${res.status}`);
    }
    return res.status === 204 ? null : res.json();
  },

  // Live Spring Boot REST API helpers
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
    assign: (data) => FitTrackAPI.request("/trainers/assign", { method: "POST", body: JSON.stringify(data) })
  },
  memberships: {
    getPlans: () => FitTrackAPI.request("/memberships/plans"),
    getAll: () => FitTrackAPI.request("/memberships"),
    create: (data) => FitTrackAPI.request("/memberships", { method: "POST", body: JSON.stringify(data) })
  },
  attendance: {
    checkIn: (memberId) => FitTrackAPI.request("/attendance/check-in", { method: "POST", body: JSON.stringify({ memberId }) }),
    checkOut: (id, correctionNote) => FitTrackAPI.request(`/attendance/${id}/check-out`, { method: "PUT", body: JSON.stringify({ correctionNote }) }),
    getDaily: (date) => FitTrackAPI.request(`/attendance/daily${date ? "?date=" + date : ""}`)
  },
  payments: {
    getAll: () => FitTrackAPI.request("/payments"),
    getByMember: (id) => FitTrackAPI.request(`/payments/member/${id}`),
    record: (data) => FitTrackAPI.request("/payments", { method: "POST", body: JSON.stringify(data) }),
    refund: (id) => FitTrackAPI.request(`/payments/${id}/refund`, { method: "PUT" })
  },
  workouts: {
    getAll: () => FitTrackAPI.request("/workouts"),
    getByMember: (id) => FitTrackAPI.request(`/workouts/member/${id}`),
    create: (data) => FitTrackAPI.request("/workouts", { method: "POST", body: JSON.stringify(data) })
  },
  dashboard: {
    stats: () => FitTrackAPI.request("/dashboard/stats")
  }
};
