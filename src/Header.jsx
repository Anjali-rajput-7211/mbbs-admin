import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Menu,
  ShieldCheck,
  Crown,
  Bell,
  LogOut,
  ChevronDown,
  User,
  Activity,
  CheckCircle2,
  ExternalLink,
  Sparkles,
} from "lucide-react";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  const [adminUser, setAdminUser] = useState(getSafeAdmin);
  const admin = adminUser;
  const token = localStorage.getItem("token");

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e.detail) setAdminUser(e.detail);
      else setAdminUser(getSafeAdmin());
    };
    window.addEventListener("admin-permissions-updated", handleUpdate);
    return () => window.removeEventListener("admin-permissions-updated", handleUpdate);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Hide header on authentication pages
  const isAuthPage = [
    "/login",
    "/forgetPassword",
    "/forget-password",
    "/resetPassword",
    "/reset-password",
  ].includes(location.pathname);

  if (isAuthPage || !token) {
    return null;
  }

  const isSuperAdmin = admin.role === "superAdmin";
  const userInitial = admin.name ? admin.name.charAt(0).toUpperCase() : (isSuperAdmin ? "S" : "A");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/login");
  };

  const handleToggleSidebar = () => {
    window.dispatchEvent(new CustomEvent("toggle-admin-sidebar"));
  };

  return (
    <header className="h-16 bg-[#1f6f78] border-b border-[#118a7e] text-white px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-40 shadow-md select-none">
      {/* Left: Mobile Toggle & Brand */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={handleToggleSidebar}
          className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-[#118a7e] transition cursor-pointer"
          aria-label="Toggle Navigation Menu"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          to={isSuperAdmin ? "/superadmin" : "/dashboard"}
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[#133336] bg-[#93e4c1] shadow-md shadow-[#93e4c1]/20 transition-transform group-hover:scale-105">
            {isSuperAdmin ? <Crown className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                Med<span className="text-[#93e4c1]">Counsel</span>
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-[#118a7e] text-[#93e4c1] border border-[#3baea0]/40">
                Admissions
              </span>
            </div>
            <p className="text-xs text-white/80 font-medium hidden md:block">
              National MBBS Admissions Directorate
            </p>
          </div>
        </Link>
      </div>

      {/* Right: Operational Status, Alerts & Profile */}
      <div className="flex items-center gap-3 sm:gap-4" ref={dropdownRef}>
        {/* Live System Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#118a7e]/80 border border-[#3baea0]/40 text-xs font-semibold text-[#93e4c1]">
          <span className="w-2 h-2 rounded-full bg-[#93e4c1] shadow-sm shadow-[#93e4c1]/80 animate-pulse" />
          <span>AY 2026–27 Live Cycle</span>
        </div>

        {/* Quick Notifications Button */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="p-2 text-white/80 hover:text-white hover:bg-[#118a7e] rounded-xl transition relative cursor-pointer"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#93e4c1] rounded-full ring-2 ring-[#1f6f78]" />
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#118a7e] text-white rounded-2xl shadow-2xl border border-[#3baea0]/50 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2.5 border-b border-[#3baea0]/30 flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Operational Alerts
                </span>
                <span className="text-xs bg-[#93e4c1] text-[#133336] font-extrabold px-2 py-0.5 rounded-full">
                  System Live
                </span>
              </div>
              <div className="py-2 divide-y divide-[#3baea0]/20 max-h-64 overflow-y-auto">
                <div className="px-4 py-3 hover:bg-[#1f6f78]/60 transition">
                  <div className="flex items-center gap-2 text-[#93e4c1] font-semibold text-xs mb-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Seat Allocation Engine Ready</span>
                  </div>
                  <p className="text-white/80 text-xs leading-relaxed">
                    All rules for Round 1 AIQ quota are calibrated and ready for processing.
                  </p>
                </div>
                <div className="px-4 py-3 hover:bg-[#1f6f78]/60 transition">
                  <div className="flex items-center gap-2 text-[#93e4c1] font-semibold text-xs mb-1">
                    <Activity className="w-4 h-4 shrink-0" />
                    <span>Real-time Document Verification</span>
                  </div>
                  <p className="text-white/80 text-xs leading-relaxed">
                    Verification officers are actively validating student caste certificates.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Account Avatar & Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-3 p-1.5 pl-3 sm:pr-3 rounded-xl bg-[#118a7e]/80 hover:bg-[#118a7e] border border-[#3baea0]/40 transition cursor-pointer text-left"
          >
            <div className="hidden sm:block text-right">
              <div className="text-sm font-bold text-white truncate max-w-[140px]">
                {admin.name || "Administrator"}
              </div>
              <div className="text-xs text-[#93e4c1] font-medium capitalize">
                {isSuperAdmin ? "Super Admin" : "Admissions Desk"}
              </div>
            </div>

            <div className="w-8 h-8 rounded-lg text-[#133336] font-black text-sm flex items-center justify-center shrink-0 bg-[#3baea0] shadow-sm shadow-[#3baea0]/50">
              {userInitial}
            </div>

            <ChevronDown className="w-4 h-4 text-white/80 hidden sm:block" />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-68 bg-[#118a7e] text-white rounded-2xl shadow-2xl border border-[#3baea0]/50 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3.5 py-3 bg-[#1f6f78] rounded-xl mb-1.5 border border-[#3baea0]/30">
                <div className="text-sm font-bold text-white truncate">
                  {admin.name || "Administrator"}
                </div>
                <div className="text-xs text-white/70 truncate mt-0.5">
                  {admin.email || "admissions@medcounsel.org"}
                </div>
                <div className="mt-2 inline-block">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md uppercase tracking-wider bg-[#93e4c1] text-[#133336]">
                    {admin.role || "Authority"}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                {isSuperAdmin && (
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/dashboard");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-white/90 hover:bg-[#1f6f78] transition text-left cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4 text-[#93e4c1]" />
                    <span>View Regular Admin Desk</span>
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-rose-300 hover:bg-rose-500/20 transition text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
