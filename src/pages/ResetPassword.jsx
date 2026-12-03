import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import AlertModal from "./AlertModal";

const ResetPassword = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: sessionStorage.getItem("resetEmail") || "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  // Popup Alert Modal State
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    onConfirm: null,
  });

  const showAlert = (message, type = "", onConfirm = null) => {
    const text = String(message || "");
    let alertType = type;
    let alertTitle = "Notification";

    if (!alertType) {
      const lower = text.toLowerCase();
      if (lower.includes("success") || lower.includes("updated")) {
        alertType = "success";
        alertTitle = "Success";
      } else if (
        lower.includes("error") ||
        lower.includes("failed") ||
        lower.includes("not match") ||
        lower.includes("fill") ||
        lower.includes("least")
      ) {
        alertType = "error";
        alertTitle = "Action Required";
      } else {
        alertType = "info";
      }
    } else {
      if (alertType === "success") alertTitle = "Success";
      else if (alertType === "error") alertTitle = "Error";
    }

    setAlertModal({
      isOpen: true,
      title: alertTitle,
      message: text,
      type: alertType,
      onConfirm: onConfirm,
    });
  };

  const closeAlert = () => {
    setAlertModal({
      isOpen: false,
      title: "",
      message: "",
      type: "info",
      onConfirm: null,
    });
  };

  const alert = (message, type, onConfirm) => showAlert(message, type, onConfirm);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.newPassword || !formData.confirmPassword) {
      return alert("Please fill in all fields");
    }

    if (formData.newPassword.length < 6) {
      return alert("Password must be at least 6 characters");
    }

    if (formData.newPassword !== formData.confirmPassword) {
      return alert("Passwords do not match");
    }

    try {
      setLoading(true);

      const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const response = await axios.post(`${API}/reset`, {
        email: formData.email.trim().toLowerCase(),
        newPassword: formData.newPassword,
      });

      if (response.data.success) {
        sessionStorage.removeItem("resetEmail");
        showAlert(response.data.message || "Password updated successfully", "success", () => {
          navigate("/login");
        });
      } else {
        alert(response.data.message);
      }
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center bg-[#f4fbf9] px-4 py-8">
      <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-[32px] shadow-sm border border-[#93e4c1]/50">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#dcf5eb] text-[#3baea0] flex items-center justify-center mx-auto mb-3 border border-[#93e4c1]">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-[#1f6f78] tracking-tight">
            Reset Password
          </h2>
          <p className="text-xs text-[#118a7e] font-medium mt-1">
            Create a secure new password for your administrative account.
          </p>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
              Registered Email
            </label>

            <input
              type="email"
              name="email"
              placeholder="admin@medcounsel.org"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl px-4 py-3 outline-none focus:bg-white focus:border-[#3baea0] text-xs font-medium text-slate-800 transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
              New Password
            </label>

            <input
              type="password"
              name="newPassword"
              placeholder="Minimum 6 characters"
              value={formData.newPassword}
              onChange={handleChange}
              className="w-full bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl px-4 py-3 outline-none focus:bg-white focus:border-[#3baea0] text-xs font-medium text-slate-800 transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter new password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl px-4 py-3 outline-none focus:bg-white focus:border-[#3baea0] text-xs font-medium text-slate-800 transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white py-3.5 font-bold text-xs shadow-md shadow-[#3baea0]/25 transition cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {loading ? "Updating Password..." : "Save New Password"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 font-medium mt-6">
          Remember your password?{" "}
          <Link
            to="/login"
            className="text-[#3baea0] font-bold hover:text-[#118a7e] hover:underline"
          >
            ← Back to Sign In
          </Link>
        </p>
      </div>

      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={closeAlert}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
        onConfirm={alertModal.onConfirm}
      />
    </div>
  );
};

export default ResetPassword;
