import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Info,
  CheckCircle2,
  Users,
  Building2,
  Award,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import doctorPhoto from "../assets/images/doctor_hero.jpg";
import clinicImg from "../assets/medical_clinic.svg";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // If already logged in, automatically redirect based on role (unless session just expired)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("session") === "expired") {
      localStorage.removeItem("token");
      localStorage.removeItem("admin");
      setErrorMsg("Your session has expired. Please sign in again.");
      return;
    }

    const token = localStorage.getItem("token");
    const storedAdmin = JSON.parse(localStorage.getItem("admin") || "{}");
    if (token && storedAdmin.role) {
      if (storedAdmin.role === "superAdmin") {
        navigate("/superadmin", { replace: true });
      } else if (storedAdmin.role === "admin") {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLoginSuccess = (token, user, role) => {
    localStorage.setItem("token", token);
    localStorage.setItem("admin", JSON.stringify(user));

    if (role === "superAdmin") {
      navigate("/superadmin");
    } else if (role === "admin") {
      navigate("/dashboard");
    } else if (role === "student" || role === "user") {
      window.location.href = "http://localhost:3000/dashboard";
    } else {
      navigate("/dashboard");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.email || !formData.password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      const cleanEmail = formData.email.trim().toLowerCase();
      let response;

      try {
        response = await axios.post(`${API}/api/auth/login`, {
          email: cleanEmail,
          password: formData.password,
        });
      } catch (primaryErr) {
        if (primaryErr.response?.status === 404) {
          response = await axios.post(`${API}/login`, {
            email: cleanEmail,
            password: formData.password,
          });
        } else {
          throw primaryErr;
        }
      }

      if (response.data.token) {
        const user = response.data.user || response.data.data || {};
        const role = response.data.role || user.role;

        if (role !== "admin" && role !== "superAdmin") {
          setErrorMsg(
            "Access Denied: Only Super Admins and Admins can access this portal. Candidates should sign in via the student portal."
          );
          return;
        }

        handleLoginSuccess(response.data.token, user, role);
      }
    } catch (error) {
      console.error("Login attempt error:", error);
      let message = error.response?.data?.message;
      if (!message) {
        if (!error.response) {
          message = "Cannot connect to server at " + API + ". Please ensure the backend server is running.";
        } else {
          message = "Authentication failed. Please verify your credentials.";
        }
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 antialiased font-sans flex flex-col justify-between selection:bg-[#3baea0] selection:text-white">
      {/* Top Clean Header / Navbar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#3baea0] text-white flex items-center justify-center font-bold shadow-md shadow-[#3baea0]/25">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-[#1f6f78] tracking-tight">
                Med<span className="text-[#3baea0]">Counsel</span>
              </span>
              <span className="text-[10px] bg-[#93e4c1]/30 text-[#118a7e] font-extrabold px-2 py-0.5 rounded-full border border-[#93e4c1]">
                Directorate
              </span>
            </div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              National Admissions Authority
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/20 transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>Candidate Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* Main Hero Container matching User's Medical Reference UI */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10 sm:space-y-12">
        
        {/* Curved Soft Mint Hero Card */}
        <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#e8f8f2] to-[#b9eed8] border border-[#93e4c1]/50 p-6 sm:p-10 lg:p-12 shadow-sm relative overflow-hidden">
          
          {/* Subtle Organic Background Circles */}
          <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#3baea0]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-64 h-64 bg-[#93e4c1]/30 rounded-full blur-xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            {/* ======================================================== */}
            {/* LEFT SIDE: Doctor Image & Page Branding (As Requested)   */}
            {/* ======================================================== */}
            <div className="lg:col-span-7 order-2 lg:order-1 flex flex-col items-center justify-center relative">
              <div className="relative w-full max-w-sm mx-auto group">
                <div className="rounded-[36px] overflow-hidden shadow-2xl border-4 border-white/90 bg-gradient-to-b from-white/40 to-[#93e4c1]/20">
                  <img
                    src={doctorPhoto}
                    alt="Administrator Directorate Doctor"
                    className="w-full h-auto max-h-[420px] object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute -bottom-3 right-3 bg-white/95 backdrop-blur-md border border-[#93e4c1] px-3.5 py-1.5 rounded-2xl shadow-lg flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
                  <span className="text-[11px] font-black text-[#1f6f78]">National Medical Directorate</span>
                </div>
              </div>

              {/* Quick Trust Highlights Row */}
              <div className="grid grid-cols-3 gap-3 w-full max-w-md mt-4">
                <div className="bg-white/90 backdrop-blur-xs border border-[#93e4c1]/50 rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm sm:text-base font-black text-[#118a7e]">700+</p>
                  <p className="text-[10px] text-slate-600 font-bold">Institutions</p>
                </div>
                <div className="bg-white/90 backdrop-blur-xs border border-[#93e4c1]/50 rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm sm:text-base font-black text-[#118a7e]">150,000+</p>
                  <p className="text-[10px] text-slate-600 font-bold">Candidates</p>
                </div>
                <div className="bg-white/90 backdrop-blur-xs border border-[#93e4c1]/50 rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm sm:text-base font-black text-[#118a7e]">Zero-Trust</p>
                  <p className="text-[10px] text-slate-600 font-bold">RBAC Security</p>
                </div>
              </div>
            </div>

            {/* ======================================================== */}
            {/* RIGHT SIDE: Administrator Login Card (As Requested)      */}
            {/* ======================================================== */}
            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/80 space-y-5">
                
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#1f6f78] tracking-tight">
                    Administrator Sign In
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                    Sign in with your authorized credentials. Your security role and nodal permissions are validated instantly.
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        name="email"
                        placeholder="admin@medcounsel.org"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#3baea0] focus:ring-1 focus:ring-[#3baea0] outline-none transition font-medium"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider">
                        Password
                      </label>
                      <Link
                        to="/forgetPassword"
                        className="text-xs font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="••••••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#3baea0] focus:ring-1 focus:ring-[#3baea0] outline-none transition font-mono"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Teal Pill Submit Button matching Screenshot */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#3baea0]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Authenticating...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </button>
                </form>

                {/* Trust Badge matching Reference UI */}
                <div className="pt-2 flex items-center gap-2.5 text-xs text-slate-600 border-t border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-[#93e4c1]/40 text-[#118a7e] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#118a7e]" />
                  </div>
                  <span className="leading-tight">
                    Official Central Admissions Directorate. We are here for you, always.
                  </span>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Lower Section matching user's reference screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2 pb-6">
          
          {/* Left Column: Mission & Learn More */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#118a7e]">
              <span>— Your Admissions, Our Mission</span>
            </div>

            <h3 className="text-2xl sm:text-4xl font-black text-[#1f6f78] tracking-tight leading-tight">
              The Best Medical Care for a{" "}
              <span className="text-[#3baea0]">Healthier You</span>
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              At MedCounsel Admissions Center, we provide high-assurance, transparent counselling for every stage of medical admission. Our team of experienced nodal officers and modern seat allocation systems ensure every candidate is guided with accuracy and care.
            </p>

            <div className="pt-2">
              <a
                href="http://localhost:3000/about"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <span>Learn More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Modern Clinic Reception Photo + 3 Stat Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-md">
              <img
                src={clinicImg}
                alt="Modern Medical Center Clinic Reception"
                className="w-full h-auto max-h-[260px] object-cover"
              />
            </div>

            {/* 3 Metric Stat Cards row from screenshot */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1">
                <div className="w-7 h-7 rounded-lg bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
                <p className="text-lg font-black text-[#1f6f78]">850+</p>
                <p className="text-[10px] text-slate-500 font-medium">Happy Patients</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1">
                <div className="w-7 h-7 rounded-lg bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <p className="text-lg font-black text-[#1f6f78]">50+</p>
                <p className="text-[10px] text-slate-500 font-medium">Expert Doctors</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1">
                <div className="w-7 h-7 rounded-lg bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center font-bold">
                  <Award className="w-4 h-4" />
                </div>
                <p className="text-lg font-black text-[#1f6f78]">15+</p>
                <p className="text-[10px] text-slate-500 font-medium">Years of Experience</p>
              </div>
            </div>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        <p>© 2026 MedCounsel Admissions Center • HealthPlus Medical System. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Login;