import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  UserCheck,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  RefreshCw,
  Sparkles,
  Award,
  BookOpen,
  Calendar,
  IndianRupee,
  ChevronRight,
  ShieldCheck,
  Check,
  ArrowRight,
  AlertTriangle,
  Users,
  ChevronLeft,
  Mail,
  Phone,
  Layers,
  Repeat,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  active: {
    label: "Active",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  reassigned: {
    label: "Reassigned",
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  completed: {
    label: "Completed",
    bg: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
};

export default function CounsellingAssignmentsTab({ showToast, hasPermission }) {
  const [assignments, setAssignments] = useState([]);
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [counsellorFilter, setCounsellorFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Modals
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [reassignModalAssignment, setReassignModalAssignment] = useState(null);
  const [newCounsellorId, setNewCounsellorId] = useState("");
  const [reassignReason, setReassignReason] = useState("");
  const [reassigning, setReassigning] = useState(false);

  const [completingAssignment, setCompletingAssignment] = useState(null);
  const [completing, setCompleting] = useState(false);

  // Auto-assign modal state
  const [showAutoAssignModal, setShowAutoAssignModal] = useState(false);
  const [unassignedRequests, setUnassignedRequests] = useState([]);
  const [loadingUnassigned, setLoadingUnassigned] = useState(false);
  const [autoAssigningId, setAutoAssigningId] = useState(null);

  const fetchUnassignedRequests = async () => {
    try {
      setLoadingUnassigned(true);
      const res = await axios.get(`${API}/api/admin/counselling-requests?assigned=unassigned&limit=50`, getAuthHeaders());
      if (res.data?.success) {
        setUnassignedRequests(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch unassigned error:", err);
    } finally {
      setLoadingUnassigned(false);
    }
  };

  const handleAutoAssignRequest = async (requestId) => {
    setAutoAssigningId(requestId);
    try {
      const res = await axios.post(
        `${API}/api/admin/counselling-assignments/auto-assign`,
        { requestId },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast(res.data.message || "Counsellor auto-assigned successfully!", "success");
        fetchAssignments();
        fetchUnassignedRequests();
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to auto-assign counsellor", "error");
    } finally {
      setAutoAssigningId(null);
    }
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  // 1. Fetch Assignments
  const fetchAssignments = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await axios.get(`${API}/api/counselling-assignments`, {
        ...getAuthHeaders(),
        params: {
          page,
          limit,
          search: search || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          counsellor: counsellorFilter !== "all" ? counsellorFilter : undefined,
          assignmentType: typeFilter !== "all" ? typeFilter : undefined,
        },
      });

      if (res.data && res.data.success) {
        setAssignments(res.data.data || []);
        setTotalCount(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Fetch assignments error:", err);
      const msg = err.response?.data?.message || "Failed to load counselling assignments";
      setErrorMsg(msg);
      if (showToast) showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Available Counsellors Directory
  const fetchCounsellors = async () => {
    try {
      const res = await axios.get(
        `${API}/api/counselling-assignments/counsellors`,
        getAuthHeaders()
      );
      if (res.data && res.data.success) {
        setCounsellors(res.data.data || []);
      }
    } catch (err) {
      // Fallback
      try {
        const fallbackRes = await axios.get(`${API}/api/counsellors`, getAuthHeaders());
        if (fallbackRes.data?.success) setCounsellors(fallbackRes.data.data || []);
      } catch (e) {
        console.error("Fetch counsellors fallback error:", e);
      }
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [page, limit, statusFilter, counsellorFilter, typeFilter]);

  useEffect(() => {
    fetchCounsellors();
  }, []);

  // Search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAssignments();
  };

  // Open Reassign Modal
  const handleOpenReassign = (assignment) => {
    setReassignModalAssignment(assignment);
    setNewCounsellorId("");
    setReassignReason("");
  };

  // Submit Reassignment
  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!newCounsellorId) {
      if (showToast) showToast("Please select a new counsellor", "error");
      return;
    }
    if (newCounsellorId === (reassignModalAssignment?.counsellor?._id || reassignModalAssignment?.counsellor)) {
      if (showToast) showToast("New counsellor must be different from current counsellor", "error");
      return;
    }

    setReassigning(true);
    try {
      const res = await axios.patch(
        `${API}/api/counselling-assignments/${reassignModalAssignment._id}/reassign`,
        {
          newCounsellorId,
          reassignmentReason: reassignReason.trim() || "Administrative reassignment",
        },
        getAuthHeaders()
      );

      if (res.data && res.data.success) {
        if (showToast) showToast("Counsellor reassigned successfully!", "success");
        setReassignModalAssignment(null);
        fetchAssignments();
        if (selectedAssignment && selectedAssignment._id === reassignModalAssignment._id) {
          setSelectedAssignment(null);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reassign counsellor";
      if (showToast) showToast(msg, "error");
    } finally {
      setReassigning(false);
    }
  };

  // Open Complete Confirmation
  const handleOpenComplete = (assignment) => {
    setCompletingAssignment(assignment);
  };

  // Confirm Complete Assignment
  const handleCompleteSubmit = async () => {
    if (!completingAssignment) return;
    setCompleting(true);
    try {
      const res = await axios.patch(
        `${API}/api/counselling-assignments/${completingAssignment._id}/complete`,
        {},
        getAuthHeaders()
      );

      if (res.data && res.data.success) {
        if (showToast) showToast("Counselling assignment marked as completed!", "success");
        setCompletingAssignment(null);
        fetchAssignments();
        if (selectedAssignment && selectedAssignment._id === completingAssignment._id) {
          setSelectedAssignment(null);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to complete assignment";
      if (showToast) showToast(msg, "error");
    } finally {
      setCompleting(false);
    }
  };

  // Counters
  const activeCount = assignments.filter((a) => a.status === "active").length;
  const completedCount = assignments.filter((a) => a.status === "completed").length;
  const reassignedCount = assignments.filter((a) => a.status === "reassigned").length;

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
              <UserCheck className="w-4 h-4" />
              <span>Admissions Directorate Counselling Desk</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Counselling Assignments
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
              Track student consultation assignments, manage designated counselling officers, and inspect active/reassigned history.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowAutoAssignModal(true);
                fetchUnassignedRequests();
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fair Auto-Assign</span>
            </button>
            <button
              onClick={() => {
                fetchAssignments();
                fetchCounsellors();
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold transition border border-slate-700/60 cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-400" : ""}`} />
              <span>Refresh Records</span>
            </button>
          </div>
        </div>

        {/* Quick KPI Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/40">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Total Logged</div>
            <div className="text-xl sm:text-2xl font-black text-white font-mono mt-0.5">{totalCount}</div>
          </div>
          <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/40">
            <div className="text-[11px] font-bold text-emerald-400 uppercase">Active Consultations</div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono mt-0.5">{activeCount}</div>
          </div>
          <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/40">
            <div className="text-[11px] font-bold text-blue-400 uppercase">Completed</div>
            <div className="text-xl sm:text-2xl font-black text-blue-400 font-mono mt-0.5">{completedCount}</div>
          </div>
          <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/40">
            <div className="text-[11px] font-bold text-amber-400 uppercase">Reassigned</div>
            <div className="text-xl sm:text-2xl font-black text-amber-400 font-mono mt-0.5">{reassignedCount}</div>
          </div>
        </div>
      </div>

      {/* 2. Filters & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by request #, student, or counsellor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </form>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="reassigned">Reassigned</option>
              </select>
            </div>

            {/* Counsellor Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={counsellorFilter}
                onChange={(e) => {
                  setCounsellorFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer max-w-[150px] truncate"
              >
                <option value="all">All Counsellors</option>
                {counsellors.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <Repeat className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="manual">Manual</option>
                <option value="automatic">Automatic</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Assignments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-500 mb-2" />
            <p className="text-xs font-bold">Loading counselling assignments...</p>
          </div>
        ) : errorMsg ? (
          <div className="p-12 text-center text-rose-500">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-rose-500 opacity-80" />
            <p className="text-sm font-bold">{errorMsg}</p>
            <button
              onClick={fetchAssignments}
              className="mt-3 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : assignments.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <UserCheck className="w-10 h-10 mx-auto text-slate-300 mb-3" />
            <h3 className="text-sm font-bold text-slate-700">No Assignments Found</h3>
            <p className="text-xs text-slate-400 mt-1">
              There are no counselling assignments matching the selected filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Request #</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Designated Counsellor</th>
                  <th className="py-3.5 px-4">Assigned By</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Assigned Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignments.map((item) => {
                  const reqData = item.counsellingRequest || {};
                  const studentData = reqData.student || {};
                  const counsellorData = item.counsellor || {};
                  const assignedByData = item.assignedBy || {};
                  const statusConf = STATUS_CONFIG[item.status] || STATUS_CONFIG.active;

                  return (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Request Number */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-indigo-700">
                        {reqData.requestNumber || "—"}
                      </td>

                      {/* Student */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{studentData.name || "Student"}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{studentData.email || "—"}</div>
                      </td>

                      {/* Counsellor */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{counsellorData.name || "Unassigned"}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">{counsellorData.email || "—"}</div>
                        {item.status === "reassigned" && item.reassignedTo && (
                          <div className="text-[10px] text-amber-600 font-semibold mt-0.5">
                            ↳ Reassigned to {item.reassignedTo.name}
                          </div>
                        )}
                      </td>

                      {/* Assigned By */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-700">
                        {assignedByData.name || "Authority"}
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                          {item.assignmentType || "manual"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusConf.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusConf.dot}`} />
                          {statusConf.label}
                        </span>
                      </td>

                      {/* Assigned Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 font-medium">
                        {new Date(item.assignedAt || item.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Details */}
                          {(!hasPermission ||
                            hasPermission("counsellingAssignments.viewDetails") ||
                            hasPermission("counsellingAssignments.view")) && (
                            <button
                              onClick={() => setSelectedAssignment(item)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                              title="View Assignment Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}

                          {/* Reassign (Active only) */}
                          {item.status === "active" &&
                            (!hasPermission || hasPermission("counsellingAssignments.reassign")) && (
                              <button
                                onClick={() => handleOpenReassign(item)}
                                className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                                title="Reassign Counsellor"
                              >
                                <Repeat className="w-4 h-4" />
                              </button>
                            )}

                          {/* Complete (Active only) */}
                          {item.status === "active" &&
                            (!hasPermission || hasPermission("counsellingAssignments.complete")) && (
                              <button
                                onClick={() => handleOpenComplete(item)}
                                className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                                title="Mark Assignment Completed"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. Pagination Footer */}
        {totalCount > 0 && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 bg-slate-50/50">
            <div>
              Showing <b className="text-slate-900">{(page - 1) * limit + 1}</b> to{" "}
              <b className="text-slate-900">{Math.min(page * limit, totalCount)}</b> of{" "}
              <b className="text-slate-900">{totalCount}</b> assignments
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1 font-semibold"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <span className="font-semibold text-slate-700 px-2">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1 font-semibold"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 5. VIEW ASSIGNMENT DETAILS MODAL */}
      {/* ======================================================== */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Counselling Assignment Dossier
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Request #{selectedAssignment.counsellingRequest?.requestNumber || "—"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-xs">
              {/* Assignment Status Card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Assignment Status
                  </div>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                        STATUS_CONFIG[selectedAssignment.status]?.bg || STATUS_CONFIG.active.bg
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          STATUS_CONFIG[selectedAssignment.status]?.dot || STATUS_CONFIG.active.dot
                        }`}
                      />
                      {STATUS_CONFIG[selectedAssignment.status]?.label || selectedAssignment.status}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Assignment Type
                  </div>
                  <div className="text-sm font-bold text-slate-800 capitalize mt-0.5">
                    {selectedAssignment.assignmentType || "manual"}
                  </div>
                </div>
              </div>

              {/* Student Details */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Student Information</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Student Name</span>
                    <span className="font-bold text-slate-900 text-xs">
                      {selectedAssignment.counsellingRequest?.student?.name || "Student"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Email</span>
                    <span className="font-mono text-slate-800 text-xs">
                      {selectedAssignment.counsellingRequest?.student?.email || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Phone</span>
                    <span className="font-mono text-slate-800 text-xs">
                      {selectedAssignment.counsellingRequest?.student?.phone || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Academic Year</span>
                    <span className="font-semibold text-slate-800 text-xs">
                      {selectedAssignment.counsellingRequest?.academicYear || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Admission Level</span>
                    <span className="font-semibold text-slate-800 text-xs">
                      {selectedAssignment.counsellingRequest?.admissionLevel || "UG"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Request Status</span>
                    <span className="font-bold text-indigo-600 text-xs uppercase">
                      {selectedAssignment.counsellingRequest?.status || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Counsellor Details */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Designated Counsellor</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Counsellor Name</span>
                    <span className="font-bold text-slate-900 text-xs">
                      {selectedAssignment.counsellor?.name || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Email</span>
                    <span className="font-mono text-slate-800 text-xs">
                      {selectedAssignment.counsellor?.email || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Phone</span>
                    <span className="font-mono text-slate-800 text-xs">
                      {selectedAssignment.counsellor?.phone || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Role</span>
                    <span className="font-semibold text-indigo-700 capitalize text-xs">
                      {selectedAssignment.counsellor?.role || "Staff"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Gender</span>
                    <span className="font-semibold text-slate-700 capitalize text-xs">
                      {selectedAssignment.counsellor?.gender || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Assignment Metadata */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Audit & Timeline</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Assigned By</span>
                    <span className="font-bold text-slate-900 text-xs">
                      {selectedAssignment.assignedBy?.name || "Administrator"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Assigned Date</span>
                    <span className="font-medium text-slate-700 text-xs">
                      {new Date(selectedAssignment.assignedAt || selectedAssignment.createdAt).toLocaleString(
                        "en-IN"
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Completed / Ended At</span>
                    <span className="font-medium text-slate-700 text-xs">
                      {selectedAssignment.endedAt
                        ? new Date(selectedAssignment.endedAt).toLocaleString("en-IN")
                        : "Ongoing"}
                    </span>
                  </div>
                  {selectedAssignment.reassignmentReason && (
                    <div className="col-span-2 sm:col-span-3">
                      <span className="text-slate-400 block text-[10px]">Reassignment Reason</span>
                      <p className="font-medium text-amber-700 bg-amber-50/60 p-2.5 rounded-xl border border-amber-200 mt-1">
                        {selectedAssignment.reassignmentReason}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <button
                onClick={() => setSelectedAssignment(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition cursor-pointer"
              >
                Close Dossier
              </button>

              <div className="flex items-center gap-2">
                {selectedAssignment.status === "active" &&
                  (!hasPermission || hasPermission("counsellingAssignments.reassign")) && (
                    <button
                      onClick={() => {
                        handleOpenReassign(selectedAssignment);
                      }}
                      className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      <span>Reassign</span>
                    </button>
                  )}

                {selectedAssignment.status === "active" &&
                  (!hasPermission || hasPermission("counsellingAssignments.complete")) && (
                    <button
                      onClick={() => {
                        handleOpenComplete(selectedAssignment);
                      }}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Complete</span>
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 6. REASSIGN COUNSELLOR MODAL */}
      {/* ======================================================== */}
      {reassignModalAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-amber-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Repeat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Reassign Counsellor</h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Request #{reassignModalAssignment.counsellingRequest?.requestNumber || "—"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setReassignModalAssignment(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReassignSubmit} className="p-5 space-y-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Current Counsellor</span>
                <span className="font-bold text-slate-800 text-xs">
                  {reassignModalAssignment.counsellor?.name || "Counsellor"} ({reassignModalAssignment.counsellor?.email})
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Select New Counsellor <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={newCounsellorId}
                  onChange={(e) => setNewCounsellorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="">-- Choose New Counsellor --</option>
                  {counsellors
                    .filter((c) => c._id !== (reassignModalAssignment.counsellor?._id || reassignModalAssignment.counsellor))
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Reassignment Reason
                </label>
                <textarea
                  rows={3}
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  placeholder="Explain why this student is being transferred to another counsellor..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReassignModalAssignment(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reassigning}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {reassigning && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Reassignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 7. COMPLETE ASSIGNMENT CONFIRMATION DIALOG */}
      {/* ======================================================== */}
      {completingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 shadow-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
              <Check className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">Mark Assignment Completed</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to mark counselling consultation for{" "}
                <b className="text-slate-800">
                  {completingAssignment.counsellingRequest?.student?.name || "the candidate"}
                </b>{" "}
                as completed?
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompletingAssignment(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={completing}
                onClick={handleCompleteSubmit}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                {completing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Yes, Mark Completed</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ======================================================== */}
      {/* MODAL: FAIR AUTO-ASSIGN COUNSELLOR */}
      {/* ======================================================== */}
      {showAutoAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden p-6 space-y-4 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Fair Auto-Assign Counsellor</h3>
                  <p className="text-xs text-slate-500">
                    Automatically pairs unassigned student requests with the least-loaded active counsellor.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAutoAssignModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {loadingUnassigned ? (
                <div className="p-12 text-center text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
                  <p className="text-xs font-bold">Scanning for pending requests...</p>
                </div>
              ) : unassignedRequests.length === 0 ? (
                <div className="p-12 text-center text-slate-400 space-y-2">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
                  <p className="text-sm font-bold text-slate-700">All Requests Assigned!</p>
                  <p className="text-xs text-slate-400">
                    There are no unassigned counselling requests waiting in the queue.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {unassignedRequests.map((req) => (
                    <div
                      key={req._id}
                      className="p-3.5 bg-slate-50 hover:bg-indigo-50/50 rounded-2xl border border-slate-200 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-indigo-700">
                            #{req.requestNumber}
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {req.student?.name || "Student"}
                          </span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                            {req.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {req.student?.email} {req.student?.phone ? `• ${req.student.phone}` : ""} &bull; Year: {req.academicYear}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={autoAssigningId === req._id}
                        onClick={() => handleAutoAssignRequest(req._id)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${autoAssigningId === req._id ? "animate-spin" : ""}`} />
                        <span>{autoAssigningId === req._id ? "Assigning..." : "Assign Least Loaded"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setShowAutoAssignModal(false)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

