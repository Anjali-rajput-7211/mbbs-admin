import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "./Header";
import Login from "./pages/Login";
import ForgetPassword from "./pages/ForgetPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminDashborad from "./dashborad/AdminDashborad";
import SuperAdminDashboard from "./dashborad/SuperAdminDashboard";
import ErrorBoundary from "./ErrorBoundary";

// Safe localStorage parser helper
const getSafeAdmin = () => {
  try {
    const raw = localStorage.getItem("admin");
    if (!raw || raw === "undefined" || raw === "null") return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

// Protected Route for Super Admin
const ProtectedSuperAdminRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const admin = getSafeAdmin();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (admin.role !== "superAdmin") {
    // If regular admin tries to access Super Admin, redirect to Admin dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Protected Route for Admin (Super Admin can also access)
const ProtectedAdminRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const admin = getSafeAdmin();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (admin.role !== "admin" && admin.role !== "superAdmin") {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Smart Root Redirect based on Role
const RootRedirect = () => {
  const token = localStorage.getItem("token");
  const admin = getSafeAdmin();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (admin.role === "superAdmin") {
    return <Navigate to="/superadmin" replace />;
  }

  if (admin.role === "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Header />
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />

          {/* Super Admin Command Center Route */}
          <Route
            path="/superadmin"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Admin Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad />
              </ProtectedAdminRoute>
            }
          />

          {/* Dedicated Email System Routes */}
          <Route
            path="/admin/send-email"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="send-email" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/send-email"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="send-email" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/email-templates"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="email-templates" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/email-history"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="email-history" />
              </ProtectedAdminRoute>
            }
          />

          {/* Contact Us Management Routes */}
          <Route
            path="/admin/contacts"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="contacts" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/contacts/:id"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="contacts" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/contacts"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="contacts" />
              </ProtectedAdminRoute>
            }
          />

          {/* Counselling Requests Routes */}
          <Route
            path="/admin/counselling-requests"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/counselling-requests/:id"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/counselling-requests"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-requests"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling" />
              </ProtectedSuperAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-requests/:id"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Counselling Assignments Routes */}
          <Route
            path="/admin/counselling-assignments"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-assignments" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/counselling-assignments"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-assignments" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-assignments"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling-assignments" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Counselling Dashboard Routes */}
          <Route
            path="/admin/counselling-dashboard"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-dashboard" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-dashboard"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling-dashboard" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Counsellor Management Routes */}
          <Route
            path="/admin/counsellors"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counsellors" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counsellors"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counsellors" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Counselling Sessions (Cases) Routes */}
          <Route
            path="/admin/counselling-sessions"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-sessions" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-sessions"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling-sessions" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Appointments & Sessions Routes */}
          <Route
            path="/admin/counselling-appointments"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-appointments" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-appointments"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling-appointments" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Counselling Follow-ups Routes */}
          <Route
            path="/admin/counselling-followups"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-followups" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-followups"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling-followups" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Counselling Reports Routes */}
          <Route
            path="/admin/counselling-reports"
            element={
              <ProtectedAdminRoute>
                <AdminDashborad defaultTab="counselling-reports" />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/superadmin/counselling-reports"
            element={
              <ProtectedSuperAdminRoute>
                <SuperAdminDashboard defaultTab="counselling-reports" />
              </ProtectedSuperAdminRoute>
            }
          />

          {/* Password Recovery Routes */}
          <Route path="/forgetPassword" element={<ForgetPassword />} />
          <Route path="/forget-password" element={<ForgetPassword />} />
          <Route path="/resetPassword" element={<ResetPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Catch-all redirect */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default App;
