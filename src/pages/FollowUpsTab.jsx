import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  CheckSquare,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Eye,
  CheckCircle2,
  Clock,
  Calendar,
  Phone,
  Mail,
  FileText,
  Users,
  Repeat,
  Ban,
  X,
  AlertTriangle,
  UserCheck,
  Lock,
  Globe,
  ChevronLeft,
  ChevronRight,
  Send,
  Check,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  pending: { label: "Pending", bg: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  overdue: { label: "Overdue", bg: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  completed: { label: "Completed", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  cancelled: { label: "Cancelled", bg: "bg-slate-100 text-slate-700 border-slate-300", dot: "bg-slate-400" },
};

const PRIORITY_CONFIG = {
  urgent: { label: "Urgent", bg: "bg-rose-100 text-rose-800 border-rose-300" },
  high: { label: "High", bg: "bg-amber-100 text-amber-800 border-amber-300" },
  normal: { label: "Normal", bg: "bg-slate-100 text-slate-700 border-slate-200" },
  low: { label: "Low", bg: "bg-slate-50 text-slate-500 border-slate-200" },
};

const TYPE_CONFIG = {
  call: { label: "Call", icon: Phone, color: "text-amber-700 bg-amber-50 border-amber-200" },
  email: { label: "Email", icon: Mail, color: "text-indigo-700 bg-indigo-50 border-indigo-200" },
  document: { label: "Document", icon: FileText, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  appointment: { label: "Appointment", icon: Calendar, color: "text-purple-700 bg-purple-50 border-purple-200" },
  other: { label: "Other", icon: CheckSquare, color: "text-slate-700 bg-slate-50 border-slate-200" },
};

export default function FollowUpsTab({ showToast }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dueTodayFilter, setDueTodayFilter] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    overdue: 0,
    completed: 0,
    cancelled: 0,
    dueToday: 0,
  });

  // Reference data for creation
  const [counsellorsList, setCounsellorsList] = useState([]);
  const [requestsList, setRequestsList] = useState([]);

  // Create Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    counsellingRequest: "",
    assignedTo: "",
    title: "",
    description: "",
    dueAt: "",
    type: "call",
    priority: "normal",
    visibility: "internal",
  });
  const [submittingCreate, setSubmittingCreate] = useState(false);

  // Details Drawer
  const [selectedTask, setSelectedTask] = useState(null);

  // Complete Modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [targetCompleteTask, setTargetCompleteTask] = useState(null);
  const [completeOutcome, setCompleteOutcome] = useState("");
  const [submittingComplete, setSubmittingComplete] = useState(false);

  // Reschedule Modal
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [targetRescheduleTask, setTargetRescheduleTask] = useState(null);
  const [newDueDate, setNewDueDate] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [submittingReschedule, setSubmittingReschedule] = useState(false);

  // Cancel Modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [targetCancelTask, setTargetCancelTask] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
    };
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/api/follow-ups/dashboard/stats`, getAuthHeaders());
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("Fetch follow-up stats error:", err);
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/follow-ups`, {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          type: typeFilter !== "all" ? typeFilter : undefined,
          priority: priorityFilter !== "all" ? priorityFilter : undefined,
          dueToday: dueTodayFilter ? true : undefined,
        },
        ...getAuthHeaders(),
      });

      if (res.data?.success) {
        setTasks(res.data.data || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Fetch follow-ups error:", err);
      if (showToast) showToast(err.response?.data?.message || "Failed to load follow-ups", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [cRes, rRes] = await Promise.all([
        axios.get(`${API}/api/counsellors`, getAuthHeaders()).catch(() => ({ data: { success: false } })),
        axios.get(`${API}/api/admin/counselling-requests?limit=50`, getAuthHeaders()).catch(() => ({ data: { success: false } })),
      ]);
      if (cRes.data?.success) setCounsellorsList(cRes.data.data || []);
      if (rRes.data?.success) setRequestsList(rRes.data.data || []);
    } catch (err) {
      console.error("Fetch metadata error:", err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [page, statusFilter, typeFilter, priorityFilter, dueTodayFilter]);

  useEffect(() => {
    fetchMetadata();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTasks();
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(11, 0, 0, 0);
    const dateStr = d.toISOString().slice(0, 16);

    setCreateForm({
      counsellingRequest: requestsList[0]?._id || "",
      assignedTo: counsellorsList[0]?._id || "",
      title: "",
      description: "",
      dueAt: dateStr,
      type: "call",
      priority: "normal",
      visibility: "internal",
    });
    setCreateModalOpen(true);
  };

  // Submit Create
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.title || !createForm.counsellingRequest || !createForm.dueAt) {
      if (showToast) showToast("Please fill in required fields", "error");
      return;
    }
    try {
      setSubmittingCreate(true);
      const res = await axios.post(`${API}/api/follow-ups`, createForm, getAuthHeaders());
      if (res.data?.success) {
        if (showToast) showToast("Follow-up task created successfully", "success");
        setCreateModalOpen(false);
        fetchTasks();
        fetchStats();
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to create follow-up", "error");
    } finally {
      setSubmittingCreate(false);
    }
  };

  // Submit Complete
  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!targetCompleteTask) return;
    try {
      setSubmittingComplete(true);
      const res = await axios.patch(
        `${API}/api/follow-ups/${targetCompleteTask._id}/complete`,
        { outcome: completeOutcome },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast("Task marked as completed", "success");
        setCompleteModalOpen(false);
        fetchTasks();
        fetchStats();
        if (selectedTask?._id === targetCompleteTask._id) setSelectedTask(res.data.data);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to complete task", "error");
    } finally {
      setSubmittingComplete(false);
    }
  };

  // Submit Reschedule
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!targetRescheduleTask || !newDueDate) return;
    try {
      setSubmittingReschedule(true);
      const res = await axios.patch(
        `${API}/api/follow-ups/${targetRescheduleTask._id}/reschedule`,
        { dueAt: newDueDate, rescheduledReason: rescheduleReason },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast("Task rescheduled successfully", "success");
        setRescheduleModalOpen(false);
        fetchTasks();
        fetchStats();
        if (selectedTask?._id === targetRescheduleTask._id) setSelectedTask(res.data.data);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to reschedule task", "error");
    } finally {
      setSubmittingReschedule(false);
    }
  };

  // Submit Cancel
  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!targetCancelTask || !cancelReason.trim()) return;
    try {
      setSubmittingCancel(true);
      const res = await axios.patch(
        `${API}/api/follow-ups/${targetCancelTask._id}/cancel`,
        { cancellationReason: cancelReason },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast("Follow-up task cancelled", "info");
        setCancelModalOpen(false);
        fetchTasks();
        fetchStats();
        if (selectedTask?._id === targetCancelTask._id) setSelectedTask(res.data.data);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to cancel task", "error");
    } finally {
      setSubmittingCancel(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <CheckSquare className="w-4 h-4" />
            <span>Task Management & Reminders</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Admissions Follow-ups Desk
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track pending action items, automate overdue detection, and monitor candidate outreach deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              fetchTasks();
              fetchStats();
            }}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
            title="Refresh Tasks"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Follow-up</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tasks</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total || 0}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">All follow-ups</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200/80 shadow-2xs bg-blue-50/20">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Pending</span>
          <div className="text-2xl font-black text-blue-700 mt-1">{stats.pending || 0}</div>
          <span className="text-[10px] text-blue-600 mt-0.5 block">Upcoming action</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-200/80 shadow-2xs bg-rose-50/20">
          <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Overdue</span>
          <div className="text-2xl font-black text-rose-700 mt-1">{stats.overdue || 0}</div>
          <span className="text-[10px] text-rose-600 mt-0.5 block">Deadline passed</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-2xs bg-amber-50/20">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Due Today</span>
          <div className="text-2xl font-black text-amber-700 mt-1">{stats.dueToday || 0}</div>
          <span className="text-[10px] text-amber-600 mt-0.5 block">Today's target</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-2xs bg-emerald-50/20">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Completed</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{stats.completed || 0}</div>
          <span className="text-[10px] text-emerald-600 mt-0.5 block">Outcome logged</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs bg-slate-50/40">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cancelled</span>
          <div className="text-2xl font-black text-slate-700 mt-1">{stats.cancelled || 0}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Closed out</span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search follow-ups by title, notes, or candidate..."
            className="w-full text-xs pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="call">Phone Call</option>
            <option value="email">Email Follow-up</option>
            <option value="document">Document Checklist</option>
            <option value="appointment">Appointment</option>
            <option value="other">Other Action</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <button
            type="button"
            onClick={() => setDueTodayFilter(!dueTodayFilter)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 border ${
              dueTodayFilter
                ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Due Today</span>
          </button>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Task & Type</th>
                <th className="py-3 px-4">Candidate Student</th>
                <th className="py-3 px-4">Assigned Counsellor</th>
                <th className="py-3 px-4">Due Date & Time</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status & Audience</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                    <span>Loading follow-up tasks...</span>
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-700">No follow-up tasks found</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Create an admissions follow-up task or relax filters.
                    </p>
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const statusCfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
                  const priorityCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.normal;
                  const typeCfg = TYPE_CONFIG[task.type] || TYPE_CONFIG.call;
                  const TypeIcon = typeCfg.icon;

                  const isOverdue = task.status === "overdue" || (task.status === "pending" && new Date(task.dueAt) < new Date());

                  return (
                    <tr key={task._id} className="hover:bg-slate-50/80 transition group">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`p-1.5 rounded-lg border text-xs ${typeCfg.color}`}>
                            <TypeIcon className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <div className="font-bold text-slate-900">{task.title}</div>
                            {task.description && (
                              <div className="text-[11px] text-slate-500 max-w-xs truncate">
                                {task.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{task.student?.name || "Student"}</div>
                        <div className="text-[11px] text-slate-500">{task.student?.email || "—"}</div>
                        {task.student?.phone && (
                          <div className="text-[10px] text-slate-400">{task.student.phone}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-indigo-900">{task.assignedTo?.name || "Officer"}</div>
                        <div className="text-[11px] text-slate-500 capitalize">{task.assignedTo?.role || "Staff"}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className={`font-bold ${isOverdue ? "text-rose-600 font-extrabold" : "text-slate-800"}`}>
                          {new Date(task.dueAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {new Date(task.dueAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${priorityCfg.bg}`}
                        >
                          {priorityCfg.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusCfg.bg}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                            {statusCfg.label}
                          </span>

                          <div>
                            {task.visibility === "student_visible" ? (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                <Globe className="w-2.5 h-2.5" />
                                <span>Student Visible</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-slate-500 bg-slate-50 px-1.5 py-0.2 rounded border border-slate-200">
                                <Lock className="w-2.5 h-2.5" />
                                <span>Internal Only</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedTask(task)}
                            className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition cursor-pointer"
                            title="Inspect Task & History"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {task.status !== "completed" && task.status !== "cancelled" && (
                            <>
                              <button
                                onClick={() => {
                                  setTargetCompleteTask(task);
                                  setCompleteOutcome("");
                                  setCompleteModalOpen(true);
                                }}
                                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold transition cursor-pointer"
                                title="Mark Completed"
                              >
                                Complete
                              </button>

                              <button
                                onClick={() => {
                                  setTargetRescheduleTask(task);
                                  setNewDueDate(task.dueAt ? new Date(task.dueAt).toISOString().slice(0, 16) : "");
                                  setRescheduleReason("");
                                  setRescheduleModalOpen(true);
                                }}
                                className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg transition cursor-pointer"
                                title="Reschedule Due Date"
                              >
                                <Repeat className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => {
                                  setTargetCancelTask(task);
                                  setCancelReason("");
                                  setCancelModalOpen(true);
                                }}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition cursor-pointer"
                                title="Cancel Task"
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing page <b className="text-slate-800">{page}</b> of <b className="text-slate-800">{totalPages}</b> ({total} tasks)
            </div>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* CREATE FOLLOW-UP MODAL */}
      {/* ======================================================== */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Schedule Follow-up Action</h3>
                  <p className="text-[11px] text-slate-500">Assign candidate task or reminder to admissions officer</p>
                </div>
              </div>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Counselling Request *</label>
                <select
                  required
                  value={createForm.counsellingRequest}
                  onChange={(e) => setCreateForm({ ...createForm, counsellingRequest: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                >
                  <option value="">Select candidate counselling request...</option>
                  {requestsList.map((req) => (
                    <option key={req._id} value={req._id}>
                      {req.requestNumber} — {req.student?.name} ({req.academicYear})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assign To Counsellor *</label>
                <select
                  required
                  value={createForm.assignedTo}
                  onChange={(e) => setCreateForm({ ...createForm, assignedTo: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                >
                  <option value="">Select admissions officer...</option>
                  {counsellorsList.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="e.g. Call parent regarding budget readiness for deemed colleges"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Type *</label>
                  <select
                    value={createForm.type}
                    onChange={(e) => setCreateForm({ ...createForm, type: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="call">Call</option>
                    <option value="email">Email</option>
                    <option value="document">Document</option>
                    <option value="appointment">Appointment</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Priority *</label>
                  <select
                    value={createForm.priority}
                    onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Due Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={createForm.dueAt}
                    onChange={(e) => setCreateForm({ ...createForm, dueAt: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                  </input>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Audience Visibility *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateForm({ ...createForm, visibility: "internal" })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center gap-2 ${
                      createForm.visibility === "internal"
                        ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <div>
                      <div className="text-xs">Internal Only</div>
                      <div className="text-[10px] text-slate-400 font-normal">Staff & counsellors</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreateForm({ ...createForm, visibility: "student_visible" })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center gap-2 ${
                      createForm.visibility === "student_visible"
                        ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs">Student Visible</div>
                      <div className="text-[10px] text-slate-400 font-normal">Published to student</div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Detailed Description / Notes</label>
                <textarea
                  rows={2}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  placeholder="Specific student questions, document checklist details, or context..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingCreate}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {submittingCreate ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Schedule Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TASK DETAILS & AUDIT DRAWER */}
      {/* ======================================================== */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Task Dossier</h3>
                  <p className="text-[11px] text-slate-500">Ref: {selectedTask._id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 text-sm">{selectedTask.title}</div>
                {selectedTask.description && (
                  <p className="text-slate-600 whitespace-pre-wrap">{selectedTask.description}</p>
                )}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Due Time</span>
                    <b className="text-slate-800">{new Date(selectedTask.dueAt).toLocaleString("en-IN")}</b>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Status</span>
                    <b className="capitalize text-indigo-700">{selectedTask.status}</b>
                  </div>
                </div>
              </div>

              {selectedTask.outcome && (
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900">
                  <span className="font-bold block text-[10px] uppercase">Completion Outcome</span>
                  <p className="mt-0.5">{selectedTask.outcome}</p>
                </div>
              )}

              {selectedTask.cancellationReason && (
                <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-rose-900">
                  <span className="font-bold block text-[10px] uppercase">Cancellation Reason</span>
                  <p className="mt-0.5">{selectedTask.cancellationReason}</p>
                </div>
              )}

              {/* History Timeline */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-xs">Activity Audit Log</h4>
                <div className="space-y-1.5">
                  {selectedTask.history?.map((h, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between text-[11px]">
                      <div>
                        <b className="capitalize text-slate-800">{h.action}</b>
                        <p className="text-slate-500 mt-0.5">{h.details}</p>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(h.performedAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* COMPLETE MODAL */}
      {/* ======================================================== */}
      {completeModalOpen && targetCompleteTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Mark Task Completed</h3>
                  <p className="text-[11px] text-slate-500">Record outreach outcome and findings</p>
                </div>
              </div>
              <button onClick={() => setCompleteModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Completion Outcome *</label>
                <textarea
                  required
                  rows={3}
                  value={completeOutcome}
                  onChange={(e) => setCompleteOutcome(e.target.value)}
                  placeholder="e.g. Student confirmed choice-filling priority. Documents verified successfully."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingComplete}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submittingComplete ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Outcome</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RESCHEDULE MODAL */}
      {/* ======================================================== */}
      {rescheduleModalOpen && targetRescheduleTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Repeat className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Reschedule Follow-up Deadline</h3>
                  <p className="text-[11px] text-slate-500">Postpone task or set updated target time</p>
                </div>
              </div>
              <button onClick={() => setRescheduleModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">New Due Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Reason for Rescheduling</label>
                <input
                  type="text"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder="e.g. Candidate requested evening call"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRescheduleModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReschedule}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submittingReschedule ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Repeat className="w-3.5 h-3.5" />}
                  <span>Reschedule</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CANCEL MODAL */}
      {/* ======================================================== */}
      {cancelModalOpen && targetCancelTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Ban className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Cancel Follow-up Task</h3>
                  <p className="text-[11px] text-slate-500">Provide remarks for cancelling this task</p>
                </div>
              </div>
              <button onClick={() => setCancelModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCancelSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Cancellation Remarks *</label>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Reason why this follow-up is no longer required..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submittingCancel}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submittingCancel ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Ban className="w-3.5 h-3.5" />}
                  <span>Cancel Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

