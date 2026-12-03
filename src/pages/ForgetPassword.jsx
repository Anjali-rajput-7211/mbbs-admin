import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import AlertModal from "./AlertModal";

const ForgetPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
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
      if (lower.includes("success") || lower.includes("verified") || lower.includes("sent")) {
        alertType = "success";
        alertTitle = "Success";
      } else if (
        lower.includes("error") ||
        lower.includes("failed") ||
        lower.includes("invalid") ||
        lower.includes("enter") ||
        lower.includes("wrong")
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

  const handleForget = async () => {
    if (!email) {
      alert("Please enter your email");
      return;
    }

    try {
      setLoading(true);
      const cleanEmail = email.trim().toLowerCase();

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const response = await axios.post(`${API}/forget`, {
        email: cleanEmail,
      });

      if (response.data.otpPreview) {
        setOtp(response.data.otpPreview);
        alert(
          `${response.data.message}\nVerification Code: ${response.data.otpPreview}`,
          "success"
        );
      } else {
        alert(response.data.message);
      }

      setShowOtp(true);
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!otp) {
      alert("Please enter OTP");
      return;
    }

    try {
      setLoading(true);
      const cleanEmail = email.trim().toLowerCase();

      const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const response = await axios.post(`${API}/verify-otp`, {
        email: cleanEmail,
        otp: otp.trim(),
      });

      if (response.data.success) {
        sessionStorage.setItem("resetEmail", cleanEmail);

        showAlert("OTP verified successfully", "success", () => {
          navigate("/resetPassword");
        });
      }
    } catch (error) {
      alert(error.response?.data?.message || "Invalid OTP");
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
            Forgot Password
          </h2>
          <p className="text-xs text-[#118a7e] font-medium mt-1">
            Enter your registered administrative email to receive a recovery OTP.
          </p>
        </div>

        {!showOtp ? (
          <form onSubmit={(e) => { e.preventDefault(); handleForget(); }} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Email Address
              </label>

              <input
                type="email"
                placeholder="admin@medcounsel.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl px-4 py-3 outline-none focus:bg-white focus:border-[#3baea0] text-xs font-medium text-slate-800 transition"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white py-3.5 font-bold text-xs shadow-md shadow-[#3baea0]/25 transition cursor-pointer active:scale-95 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Verification OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }} className="space-y-4">
            <p className="text-center text-xs text-[#118a7e] font-medium">
              OTP sent to <b className="text-[#1f6f78]">{email}</b>
            </p>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider">
                  Enter OTP
                </label>
                <button
                  type="button"
                  onClick={() => setOtp("123456")}
                  className="text-xs text-[#3baea0] hover:underline font-bold cursor-pointer"
                >
                  Use Test Code (123456)
                </button>
              </div>

              <input
                type="text"
                placeholder="Enter 6 digit OTP"
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl px-4 py-3 outline-none focus:bg-white focus:border-[#3baea0] font-mono tracking-wider font-bold text-xs text-slate-800 transition text-center"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white py-3.5 font-bold text-xs shadow-md shadow-[#3baea0]/25 transition cursor-pointer active:scale-95 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify OTP & Continue"}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500 font-medium mt-6">
          <Link to="/login" className="text-[#3baea0] font-bold hover:text-[#118a7e] hover:underline">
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

export default ForgetPassword;
