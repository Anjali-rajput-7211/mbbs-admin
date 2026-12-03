import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Crown,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  CreditCard,
  Users,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  Eye,
  ShieldCheck,
  Award,
  Layers,
  ArrowRight,
  IndianRupee,
  Calendar,
  X,
  Loader2,
  Check,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function PremiumPlansTab({ hasPermission, isSuperAdmin: propIsSuperAdmin }) {
  const [activeSubTab, setActiveSubTab] = useState("plans"); // "plans" | "subscribers" | "payments"

  // User & permissions check
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  });

  const isSuperAdmin =
    Boolean(propIsSuperAdmin) ||
    adminUser?.role === "superadmin" ||
    adminUser?.isSuperAdmin === true ||
    (adminUser?.email &&
      (adminUser.email.toLowerCase() === "superadmin@medcounsel.org" ||
        adminUser.email.toLowerCase() === "vijaydinodia548@gmail.com"));

  const canCreatePlan = isSuperAdmin || (hasPermission && hasPermission("premiumPlans.create"));
  const canEditPlan = isSuperAdmin || (hasPermission && hasPermission("premiumPlans.edit"));
  const canDeletePlan = isSuperAdmin || (hasPermission && hasPermission("premiumPlans.delete"));

  const getAuthHeaders = () => {
    const token = localStorage.getItem("admin_token") || localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : { headers: {} };
  };

  // ==========================================
  // STATE
  // ==========================================
  // 1. Plans
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  // 2. Subscribers
  const [subscribers, setSubscribers] = useState([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const [subscribersPage, setSubscribersPage] = useState(1);
  const [subscribersTotal, setSubscribersTotal] = useState(0);
  const [subscribersPages, setSubscribersPages] = useState(1);
  const [subFilterStatus, setSubFilterStatus] = useState("all");

  // 3. Payments
  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [paymentsTotal, setPaymentsTotal] = useState(0);
  const [paymentsPages, setPaymentsPages] = useState(1);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [payFilterStatus, setPayFilterStatus] = useState("all");

  // Toast / Alert
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 4000);
  };

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const initialForm = {
    name: "",
    code: "",
    description: "",
    price: "",
    currency: "INR",
    durationDays: 30,
    features: "",
    badge: "",
    isRecommended: false,
    status: "active",
    tierLevel: 1,
    sortOrder: 0,
  };
  const [formData, setFormData] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});

  // ==========================================
  // API FETCHERS
  // ==========================================
  // Fetch Plans
  const fetchPlans = async () => {
    try {
      setLoadingPlans(true);
      const res = await axios.get(`${API}/api/admin/plans`, getAuthHeaders());
      if (res.data?.success) {
        setPlans(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch admin plans error:", err);
      showToast(err.response?.data?.message || "Failed to fetch plans", "error");
    } finally {
      setLoadingPlans(false);
    }
  };

  // Fetch Subscribers
  const fetchSubscribers = async () => {
    try {
      setLoadingSubscribers(true);
      const res = await axios.get(`${API}/api/admin/subscriptions`, {
        ...getAuthHeaders(),
        params: {
          page: subscribersPage,
          limit: 15,
          status: subFilterStatus !== "all" ? subFilterStatus : undefined,
        },
      });
      if (res.data?.success) {
        setSubscribers(res.data.data || []);
        setSubscribersTotal(res.data.total || 0);
        setSubscribersPages(res.data.pages || 1);
      }
    } catch (err) {
      console.error("Fetch subscribers error:", err);
      showToast(err.response?.data?.message || "Failed to fetch subscribers", "error");
    } finally {
      setLoadingSubscribers(false);
    }
  };

  // Fetch Payments
  const fetchPayments = async () => {
    try {
      setLoadingPayments(true);
      const res = await axios.get(`${API}/api/admin/payments`, {
        ...getAuthHeaders(),
        params: {
          page: paymentsPage,
          limit: 15,
          paymentStatus: payFilterStatus !== "all" ? payFilterStatus : undefined,
        },
      });
      if (res.data?.success) {
        setPayments(res.data.data || []);
        setPaymentsTotal(res.data.total || 0);
        setPaymentsPages(res.data.pages || 1);
        setTotalRevenue(res.data.totalRevenue || 0);
      }
    } catch (err) {
      console.error("Fetch payments error:", err);
      showToast(err.response?.data?.message || "Failed to fetch payments", "error");
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  useEffect(() => {
    if (activeSubTab === "subscribers") {
      fetchSubscribers();
    } else if (activeSubTab === "payments") {
      fetchPayments();
    }
  }, [activeSubTab, subscribersPage, subFilterStatus, paymentsPage, payFilterStatus]);

  // ==========================================
  // FORM HANDLERS
  // ==========================================
  const handleOpenAdd = () => {
    setFormData(initialForm);
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (plan) => {
    setSelectedPlan(plan);
    setFormData({
      name: plan.name || "",
      code: plan.code || "",
      description: plan.description || "",
      price: plan.price ?? "",
      currency: plan.currency || "INR",
      durationDays: plan.durationDays || 30,
      features: Array.isArray(plan.features) ? plan.features.join("\n") : "",
      badge: plan.badge || "",
      isRecommended: Boolean(plan.isRecommended),
      status: plan.status || "active",
      tierLevel: plan.tierLevel || 1,
      sortOrder: plan.sortOrder || 0,
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Plan name is required";
    if (!formData.code.trim()) errs.code = "Unique plan code is required";
    if (formData.price === "" || Number(formData.price) < 0) {
      errs.price = "Valid non-negative price is required";
    }
    if (!formData.durationDays || Number(formData.durationDays) < 1) {
      errs.durationDays = "Duration must be at least 1 day";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const res = await axios.post(`${API}/api/admin/plans`, formData, getAuthHeaders());
      if (res.data?.success) {
        showToast("Premium plan created successfully");
        setIsAddModalOpen(false);
        fetchPlans();
      }
    } catch (err) {
      console.error("Create plan error:", err);
      showToast(err.response?.data?.message || "Failed to create plan", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || !selectedPlan) return;

    try {
      setSubmitting(true);
      const res = await axios.put(`${API}/api/admin/plans/${selectedPlan._id}`, formData, getAuthHeaders());
      if (res.data?.success) {
        showToast("Premium plan updated successfully");
        setIsEditModalOpen(false);
        setSelectedPlan(null);
        fetchPlans();
      }
    } catch (err) {
      console.error("Update plan error:", err);
      showToast(err.response?.data?.message || "Failed to update plan", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!selectedPlan) return;
    try {
      setSubmitting(true);
      const res = await axios.delete(`${API}/api/admin/plans/${selectedPlan._id}`, getAuthHeaders());
      if (res.data?.success) {
        showToast(res.data.message || "Plan deleted successfully");
        setIsDeleteModalOpen(false);
        setSelectedPlan(null);
        fetchPlans();
      }
    } catch (err) {
      console.error("Delete plan error:", err);
      showToast(err.response?.data?.message || "Failed to delete plan", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Status Toggle
  const handleToggleStatus = async (plan) => {
    if (!canEditPlan) {
      showToast("SuperAdmin permission required to change plan status", "error");
      return;
    }
    const nextStatus = plan.status === "active" ? "inactive" : "active";
    try {
      const res = await axios.put(
        `${API}/api/admin/plans/${plan._id}`,
        { status: nextStatus },
        getAuthHeaders()
      );
      if (res.data?.success) {
        showToast(`Plan marked as ${nextStatus}`);
        fetchPlans();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to toggle status", "error");
    }
  };

  // Stats Counters
  const totalSubscribersAll = plans.reduce((acc, p) => acc + (p.activeSubscribers || 0), 0);
  const activePlansCount = plans.filter((p) => p.status === "active").length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-xs font-bold transition-all animate-in fade-in slide-in-from-bottom-4 ${
            toast.type === "error"
              ? "bg-rose-950/90 border-rose-500/50 text-rose-200"
              : "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
          }`}
        >
          {toast.type === "error" ? <AlertCircle className="w-4 h-4 text-rose-400" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 1. Header Operations Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>Admissions Directorate Monetization & Subscriptions</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Premium Subscription Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Configure student subscription packages, manage pricing & duration, inspect subscriber ledger, and monitor Razorpay transaction revenue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {canCreatePlan && (
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Plan</span>
              </button>
            )}
            <button
              onClick={() => {
                fetchPlans();
                if (activeSubTab === "subscribers") fetchSubscribers();
                if (activeSubTab === "payments") fetchPayments();
              }}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Plans */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Catalogue Plans</span>
            <Crown className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono">{plans.length}</div>
          <p className="text-[11px] text-slate-500">{activePlansCount} Active in Portal</p>
        </div>

        {/* Active Subscribers */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Active Subscribers</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">{totalSubscribersAll}</div>
          <p className="text-[11px] text-slate-500">Currently unlocked candidates</p>
        </div>

        {/* Revenue Total */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Verified Revenue</span>
            <CreditCard className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </div>
          <p className="text-[11px] text-slate-500">Completed INR Transactions</p>
        </div>

        {/* Access Governance */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Governance Role</span>
            <ShieldCheck className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-sm font-bold text-white mt-1">
            {isSuperAdmin ? "SuperAdmin Authority" : "Administrative Viewer"}
          </div>
          <p className="text-[11px] text-slate-500">
            {canCreatePlan ? "Full Plan Configuration" : "Restricted Editing Access"}
          </p>
        </div>
      </div>

      {/* 3. Sub-Tab Navigation Bar */}
      <div className="flex items-center justify-between bg-slate-900/80 border border-slate-800 p-2 rounded-2xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab("plans")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "plans"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Crown className="w-4 h-4" />
            <span>Plan Packages ({plans.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab("subscribers")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "subscribers"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Subscribers Ledger</span>
          </button>
          <button
            onClick={() => setActiveSubTab("payments")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "payments"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Payments Ledger</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW A: PLAN PACKAGES CATALOGUE */}
      {/* ========================================================================= */}
      {activeSubTab === "plans" && (
        <div className="space-y-6">
          {loadingPlans ? (
            <div className="p-12 text-center text-xs font-bold text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              <span>Loading subscription plans...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div
                  key={plan._id}
                  className={`rounded-3xl p-6 border flex flex-col justify-between transition-all ${
                    plan.status === "active"
                      ? "bg-slate-900/70 border-slate-800 text-white shadow-lg"
                      : "bg-slate-900/30 border-slate-800/50 text-slate-400 opacity-70"
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-black tracking-tight">{plan.name}</span>
                        {plan.isRecommended && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-indigo-500 text-white">
                            Recommended
                          </span>
                        )}
                      </div>
                      <span
                        onClick={() => handleToggleStatus(plan)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer border ${
                          plan.status === "active"
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            : "bg-slate-800 text-slate-400 border-slate-700"
                        }`}
                        title="Click to toggle status"
                      >
                        {plan.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-4 min-h-[32px]">{plan.description}</p>

                    {/* Price & Duration */}
                    <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 mb-5">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs text-slate-400">₹</span>
                        <span className="text-3xl font-black font-mono text-white">
                          {plan.price.toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-slate-400">/ {plan.durationDays} Days</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700/60 text-[11px] text-slate-400">
                        <span>Code: <code className="text-indigo-300">{plan.code}</code></span>
                        <span className="text-emerald-400 font-bold">{plan.activeSubscribers || 0} active subscribers</span>
                      </div>
                    </div>

                    {/* Features Preview */}
                    <div className="space-y-2 mb-6">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Included Entitlements:
                      </span>
                      {Array.isArray(plan.features) &&
                        plan.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span className="text-slate-300">{feat}</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2">
                    {canEditPlan && (
                      <button
                        onClick={() => handleOpenEdit(plan)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    {canDeletePlan && (
                      <button
                        onClick={() => {
                          setSelectedPlan(plan);
                          setIsDeleteModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW B: SUBSCRIBERS LEDGER */}
      {/* ========================================================================= */}
      {activeSubTab === "subscribers" && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Candidate Subscribers Ledger</h2>
              <p className="text-xs text-slate-400">All student accounts with active or historical premium access</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={subFilterStatus}
                onChange={(e) => setSubFilterStatus(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="expired">Expired Only</option>
              </select>
            </div>
          </div>

          {loadingSubscribers ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              <span>Loading subscribers...</span>
            </div>
          ) : subscribers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No subscriber records found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Student Candidate</th>
                    <th className="py-3 px-4">Enrolled Plan</th>
                    <th className="py-3 px-4">Purchase Date</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Payment Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300 font-medium">
                  {subscribers.map((sub) => {
                    const isStillActive = sub.status === "active" && new Date(sub.expiryDate) > new Date();

                    return (
                      <tr key={sub._id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{sub.student?.name || "Candidate"}</div>
                          <div className="text-[11px] text-slate-400">{sub.student?.email}</div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-indigo-300">
                          {sub.plan?.name || "Premium"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">
                          {new Date(sub.startDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={isStillActive ? "text-emerald-400 font-bold" : "text-slate-400"}>
                            {new Date(sub.expiryDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              isStillActive
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                : "bg-slate-800 text-slate-400 border border-slate-700"
                            }`}
                          >
                            {isStillActive ? "Active" : "Expired"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                          {sub.payment?.transactionId || sub.payment?.receipt || "Verified"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW C: PAYMENTS LEDGER */}
      {/* ========================================================================= */}
      {activeSubTab === "payments" && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Payment Transaction Ledger</h2>
              <p className="text-xs text-slate-400">All Razorpay order records and gateway receipts</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={payFilterStatus}
                onChange={(e) => setPayFilterStatus(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-hidden"
              >
                <option value="all">All Transactions</option>
                <option value="paid">Paid & Verified</option>
                <option value="created">Created / Pending</option>
                <option value="failed">Failed Only</option>
              </select>
            </div>
          </div>

          {loadingPayments ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              <span>Loading payment records...</span>
            </div>
          ) : payments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No payment transaction records found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Transaction / Order ID</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Plan</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Gateway</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300 font-medium">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs font-bold text-white">{p.transactionId || "—"}</div>
                        <div className="font-mono text-[10px] text-slate-500">{p.orderId}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{p.student?.name || "Student"}</div>
                        <div className="text-[10px] text-slate-400">{p.student?.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-indigo-300">
                        {p.plan?.name || "Premium Plan"}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        ₹{p.amount?.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 uppercase text-[10px] font-bold text-slate-400">
                        {p.gateway || "razorpay"}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            p.paymentStatus === "paid"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              : p.paymentStatus === "failed"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                          }`}
                        >
                          {p.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {new Date(p.createdAt).toLocaleString("en-IN", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT PLAN (SUPERADMIN) */}
      {/* ========================================================================= */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-5 text-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center font-bold">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">
                    {isAddModalOpen ? "Create Premium Plan" : `Edit Plan: ${selectedPlan?.name}`}
                  </h3>
                  <p className="text-xs text-slate-400">Configure subscription package parameters & pricing</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleCreateSubmit : handleUpdateSubmit} className="space-y-4 text-xs">
              {/* Name & Code */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                    Plan Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Premium Plan"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                  {formErrors.name && <p className="text-rose-400 text-[10px] mt-1">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                    Plan Code *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditModalOpen}
                    placeholder="e.g., premium"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden disabled:opacity-50"
                  />
                  {formErrors.code && <p className="text-rose-400 text-[10px] mt-1">{formErrors.code}</p>}
                </div>
              </div>

              {/* Price & Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                    Price (INR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="e.g., 2999"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                  {formErrors.price && <p className="text-rose-400 text-[10px] mt-1">{formErrors.price}</p>}
                </div>
                <div>
                  <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                    Duration (Days) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g., 90"
                    value={formData.durationDays}
                    onChange={(e) => setFormData({ ...formData, durationDays: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                  {formErrors.durationDays && <p className="text-rose-400 text-[10px] mt-1">{formErrors.durationDays}</p>}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  placeholder="Brief summary of plan value proposition..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Features (One per line) */}
              <div>
                <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                  Features List (One feature per line)
                </label>
                <textarea
                  rows="4"
                  placeholder="Personalized recommended medical colleges&#10;In-depth quota cut-off matrix&#10;Admissions officer direct remarks"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden font-mono"
                />
              </div>

              {/* Badge & Toggles */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Most Popular"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-hidden"
                  >
                    <option value="active">Active (Visible in Portal)</option>
                    <option value="inactive">Inactive (Archived)</option>
                  </select>
                </div>
              </div>

              {/* Recommended Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="recPlanCheck"
                  checked={formData.isRecommended}
                  onChange={(e) => setFormData({ ...formData, isRecommended: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="recPlanCheck" className="text-slate-300 font-semibold cursor-pointer">
                  Mark as Recommended / Highlighted Plan on Portal
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isAddModalOpen ? "Create Plan" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: DELETE / ARCHIVE CONFIRMATION */}
      {/* ========================================================================= */}
      {isDeleteModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-6 space-y-5 text-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold">Delete or Archive Plan</h3>
              <p className="text-xs text-slate-400">
                Are you sure you want to remove <span className="text-white font-bold">{selectedPlan.name}</span>? If active subscribers exist, it will be safely archived to protect candidate access.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setSelectedPlan(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteSubmit}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Confirm Removal</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
