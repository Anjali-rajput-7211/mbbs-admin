import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Layers,
  Search,
  Filter,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Mail,
  Phone,
  Repeat,
  Ban,
  X,
  Sparkles,
  FileText,
  Lock,
  Globe,
  Trash2,
  Edit3,
  Send,
  Plus,
  ShieldCheck,
  Award,
  GraduationCap,
  Building2,
  FileCheck,
  Check,
  Clock,
  Calendar,
  Users,
  Video,
  MessageSquare,
  PauseCircle,
  Archive,
  CheckSquare,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  active: { label: "Active Case", bg: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  in_progress: { label: "In Progress", bg: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  on_hold: { label: "On Hold", bg: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  completed: { label: "Completed", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  closed: { label: "Closed / Archived", bg: "bg-slate-100 text-slate-700 border-slate-300", dot: "bg-slate-400" },
  cancelled: { label: "Cancelled", bg: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
};

const PRIORITY_CONFIG = {
  urgent: { label: "Urgent", bg: "bg-rose-100 text-rose-800 border-rose-300" },
  high: { label: "High", bg: "bg-amber-100 text-amber-800 border-amber-300" },
  normal: { label: "Normal", bg: "bg-slate-100 text-slate-700 border-slate-200" },
  low: { label: "Low", bg: "bg-slate-50 text-slate-500 border-slate-200" },
};

export default function CounsellingSessionsTab({ showToast, hasPermission, onNavigateTab }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inProgress: 0,
    onHold: 0,
    completed: 0,
    closed: 0,
  });

  // Dossier Modal
  const [selectedCase, setSelectedCase] = useState(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [dossierData, setDossierData] = useState(null);
  const [activeDossierTab, setActiveDossierTab] = useState("overview");

  // Status Change Modal
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [targetSession, setTargetSession] = useState(null);
  const [newStatus, setNewStatus] = useState("in_progress");
  const [statusOutcome, setStatusOutcome] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Quick Note in Case Dossier
  const [noteContent, setNoteContent] = useState("");
  const [noteCategory, setNoteCategory] = useState("general");
  const [noteVisibility, setNoteVisibility] = useState("internal");
  const [submittingNote, setSubmittingNote] = useState(false);

  // Quick Follow-up in Case Dossier
  const [showAddFollowUpModal, setShowAddFollowUpModal] = useState(false);
  const [followUpTitle, setFollowUpTitle] = useState("");
  const [followUpDesc, setFollowUpDesc] = useState("");
  const [followUpType, setFollowUpType] = useState("call");
  const [followUpPriority, setFollowUpPriority] = useState("normal");
  const [followUpVisibility, setFollowUpVisibility] = useState("internal");
  const [followUpDueAt, setFollowUpDueAt] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(11, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [completeFollowUpTarget, setCompleteFollowUpTarget] = useState(null);
  const [completeOutcome, setCompleteOutcome] = useState("");
  const [completingFollowUp, setCompletingFollowUp] = useState(false);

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
      const res = await axios.get(`${API}/api/counselling-sessions/dashboard/stats`, getAuthHeaders());
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("Fetch session stats error:", err);
    }
  };

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/counselling-sessions`, {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          priority: priorityFilter !== "all" ? priorityFilter : undefined,
        },
        ...getAuthHeaders(),
      });

      if (res.data?.success) {
        setSessions(res.data.data || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Fetch counselling sessions error:", err);
      if (showToast) showToast(err.response?.data?.message || "Failed to load counselling cases", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    fetchStats();
  }, [page, statusFilter, priorityFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchSessions();
  };

  // Open Full Case Dossier
  const handleOpenDossier = async (sessionItem) => {
    setSelectedCase(sessionItem);
    setActiveDossierTab("overview");
    setNoteContent("");
    try {
      setDossierLoading(true);
      const res = await axios.get(`${API}/api/counselling-sessions/${sessionItem._id}`, getAuthHeaders());
      if (res.data?.success) {
        setDossierData(res.data.data);
      }
    } catch (err) {
      console.error("Fetch case dossier error:", err);
      if (showToast) showToast("Failed to load case dossier", "error");
    } finally {
      setDossierLoading(false);
    }
  };

  // Handle Quick Note inside Case Dossier
  const handleAddCaseNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim() || !dossierData?.session) return;
    try {
      setSubmittingNote(true);
      const res = await axios.post(
        `${API}/api/counselling-notes`,
        {
          session: dossierData.session._id,
          counsellingRequest: dossierData.session.counsellingRequest?._id || dossierData.session.counsellingRequest,
          category: noteCategory,
          visibility: noteVisibility,
          content: noteContent.trim(),
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        if (showToast) showToast("Note added to counselling case", "success");
        setNoteContent("");
        // Refresh dossier
        handleOpenDossier(dossierData.session);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to add note", "error");
    } finally {
      setSubmittingNote(false);
    }
  };

  // Handle Quick Follow-up creation inside Case Dossier
  const handleAddCaseFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpTitle.trim() || !dossierData?.session) return;
    try {
      setSubmittingFollowUp(true);
      const sessionObj = dossierData.session;
      const res = await axios.post(
        `${API}/api/follow-ups`,
        {
          counsellingRequest: sessionObj.counsellingRequest?._id || sessionObj.counsellingRequest,
          session: sessionObj._id,
          student: sessionObj.student?._id || sessionObj.student,
          assignedTo: sessionObj.counsellor?._id || sessionObj.counsellor,
          title: followUpTitle.trim(),
          description: followUpDesc.trim(),
          type: followUpType,
          priority: followUpPriority,
          visibility: followUpVisibility,
          dueAt: followUpDueAt,
        },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast("Follow-up task scheduled successfully!", "success");
        setShowAddFollowUpModal(false);
        setFollowUpTitle("");
        setFollowUpDesc("");
        handleOpenDossier(sessionObj);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to schedule follow-up", "error");
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  // Complete Follow-up inside Case Dossier
  const handleCompleteCaseFollowUp = async (e) => {
    e.preventDefault();
    if (!completeFollowUpTarget) return;
    try {
      setCompletingFollowUp(true);
      const res = await axios.patch(
        `${API}/api/follow-ups/${completeFollowUpTarget._id}/complete`,
        { outcome: completeOutcome.trim() },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast("Follow-up task marked completed!", "success");
        setCompleteFollowUpTarget(null);
        setCompleteOutcome("");
        handleOpenDossier(dossierData.session);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to complete task", "error");
    } finally {
      setCompletingFollowUp(false);
    }
  };

  // Open Status Change Modal
  const handleOpenStatusModal = (sessionItem) => {
    setTargetSession(sessionItem);
    setNewStatus(sessionItem.status || "in_progress");
    setStatusOutcome(sessionItem.outcome || "");
    setStatusModalOpen(true);
  };

  // Submit Status Change
  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!targetSession) return;
    try {
      setStatusUpdating(true);
      const res = await axios.patch(
        `${API}/api/counselling-sessions/${targetSession._id}/status`,
        {
          status: newStatus,
          outcome: statusOutcome,
          summary: statusOutcome,
          cancellationReason: newStatus === "cancelled" ? statusOutcome : undefined,
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        if (showToast) showToast(`Case updated to ${newStatus}`, "success");
        setStatusModalOpen(false);
        fetchSessions();
        fetchStats();
        if (selectedCase && selectedCase._id === targetSession._id) {
          handleOpenDossier(res.data.data);
        }
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to update case status", "error");
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <Layers className="w-4 h-4" />
            <span>Admissions Advisory Cases</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Counselling Cases & Sessions Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track overall candidate case lifecycles, review consultation progress, and link appointments & follow-up tasks.
          </p>
        </div>

        <button
          onClick={() => {
            fetchSessions();
            fetchStats();
          }}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer self-start sm:self-auto flex items-center gap-2"
          title="Refresh Cases"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Case Lifecycle Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Cases</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total || 0}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Candidate dossiers</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200/80 shadow-2xs bg-blue-50/20">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Active</span>
          <div className="text-2xl font-black text-blue-700 mt-1">{stats.active || 0}</div>
          <span className="text-[10px] text-blue-600 mt-0.5 block">Newly assigned</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-200/80 shadow-2xs bg-purple-50/20">
          <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">In Progress</span>
          <div className="text-2xl font-black text-purple-700 mt-1">{stats.inProgress || 0}</div>
          <span className="text-[10px] text-purple-600 mt-0.5 block">Consultations ongoing</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-2xs bg-amber-50/20">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">On Hold</span>
          <div className="text-2xl font-black text-amber-700 mt-1">{stats.onHold || 0}</div>
          <span className="text-[10px] text-amber-600 mt-0.5 block">Pending student docs</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-2xs bg-emerald-50/20">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Completed</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{stats.completed || 0}</div>
          <span className="text-[10px] text-emerald-600 mt-0.5 block">Choice filling closed</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs bg-slate-50/40">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Closed</span>
          <div className="text-2xl font-black text-slate-700 mt-1">{stats.closed || 0}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Archived cases</span>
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
            placeholder="Search by case title, case number, or student..."
            className="w-full text-xs pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
            <Filter className="w-3.5 h-3.5" />
            <span>Lifecycle:</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Case Statuses</option>
            <option value="active">Active</option>
            <option value="in_progress">In Progress</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="closed">Closed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Case Number & Title</th>
                <th className="py-3 px-4">Student Candidate</th>
                <th className="py-3 px-4">Assigned Counsellor</th>
                <th className="py-3 px-4">Case Status</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Linked Elements</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                    <span>Loading counselling cases...</span>
                  </td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <Layers className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-700">No counselling cases found</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      No active counselling engagements match the selected criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                sessions.map((sess) => {
                  const statusCfg = STATUS_CONFIG[sess.status] || STATUS_CONFIG.active;
                  const priorityCfg = PRIORITY_CONFIG[sess.priority] || PRIORITY_CONFIG.normal;

                  return (
                    <tr key={sess._id} className="hover:bg-slate-50/80 transition group">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-indigo-700 text-[11px]">
                          {sess.sessionNumber || "CS-GENERAL"}
                        </div>
                        <div className="font-bold text-slate-900 mt-0.5">{sess.title}</div>
                        <div className="text-[10px] text-slate-400">
                          Ref: {sess.counsellingRequest?.requestNumber || "Request"}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{sess.student?.name || "Student"}</div>
                        <div className="text-[11px] text-slate-500">{sess.student?.email || "—"}</div>
                        {sess.student?.neetScore && (
                          <div className="text-[10px] text-indigo-600 font-semibold">
                            NEET: {sess.student.neetScore}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {sess.counsellor ? (
                          <div>
                            <div className="font-bold text-indigo-950">{sess.counsellor.name}</div>
                            <div className="text-[11px] text-slate-500">{sess.counsellor.email}</div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusCfg.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${priorityCfg.bg}`}
                        >
                          {priorityCfg.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                          <span title="Scheduled Appointments" className="flex items-center gap-0.5">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <b>{sess.totalAppointments || 0}</b>
                          </span>
                          <span>•</span>
                          <span title="Counselling Notes" className="flex items-center gap-0.5">
                            <FileText className="w-3 h-3 text-slate-400" />
                            <b>{sess.totalNotes || 0}</b>
                          </span>
                          <span>•</span>
                          <span title="Follow-up Tasks" className="flex items-center gap-0.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <b>{sess.totalFollowUps || 0}</b>
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenDossier(sess)}
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 shadow-2xs"
                            title="Inspect Case Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Dossier</span>
                          </button>
                          <button
                            onClick={() => handleOpenStatusModal(sess)}
                            className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition cursor-pointer"
                            title="Update Case Lifecycle"
                          >
                            Status
                          </button>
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
              Showing page <b className="text-slate-800">{page}</b> of <b className="text-slate-800">{totalPages}</b> ({total} cases)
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
      {/* CASE DOSSIER MODAL (FULL CASE HUB) */}
      {/* ======================================================== */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden my-4">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      Case Dossier: {selectedCase.sessionNumber || "CS-GENERAL"}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_CONFIG[selectedCase.status]?.bg || ""}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[selectedCase.status]?.dot || ""}`} />
                      {STATUS_CONFIG[selectedCase.status]?.label || selectedCase.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                    {selectedCase.title} • Student: <span className="text-slate-800">{selectedCase.student?.name}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedCase(null);
                  setDossierData(null);
                }}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Dossier Tabs */}
            <div className="flex items-center border-b border-slate-100 bg-white px-5 overflow-x-auto text-xs font-bold">
              <button
                onClick={() => setActiveDossierTab("overview")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeDossierTab === "overview"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Case Overview</span>
              </button>

              <button
                onClick={() => setActiveDossierTab("appointments")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeDossierTab === "appointments"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Appointments</span>
                <span className="px-1.5 py-0.2 bg-slate-100 text-slate-700 text-[10px] rounded-full">
                  {dossierData?.appointments?.length || 0}
                </span>
              </button>

              <button
                onClick={() => setActiveDossierTab("notes")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeDossierTab === "notes"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Case Notes</span>
                <span className="px-1.5 py-0.2 bg-indigo-100 text-indigo-800 text-[10px] rounded-full">
                  {dossierData?.notes?.length || 0}
                </span>
              </button>

              <button
                onClick={() => setActiveDossierTab("followups")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeDossierTab === "followups"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Follow-ups</span>
                <span className="px-1.5 py-0.2 bg-slate-100 text-slate-700 text-[10px] rounded-full">
                  {dossierData?.followUps?.length || 0}
                </span>
              </button>

              <button
                onClick={() => setActiveDossierTab("history")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeDossierTab === "history"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Audit History</span>
              </button>
            </div>

            {/* Dossier Content */}
            <div className="p-6 overflow-y-auto flex-1 text-xs space-y-5">
              {dossierLoading ? (
                <div className="py-12 text-center text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                  <span>Loading full case history...</span>
                </div>
              ) : (
                <>
                  {/* TAB 1: OVERVIEW */}
                  {activeDossierTab === "overview" && (
                    <div className="space-y-4">
                      {/* Participants */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Candidate Profile
                          </span>
                          <div className="font-black text-slate-900 text-sm">
                            {dossierData?.session?.student?.name}
                          </div>
                          <div className="text-slate-600 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            <span>{dossierData?.session?.student?.email}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-[11px]">
                            <div>
                              <span className="text-slate-400 block text-[10px]">NEET Score</span>
                              <b className="text-indigo-600 font-bold">{dossierData?.session?.student?.neetScore || "N/A"}</b>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">Category</span>
                              <b className="text-slate-800">{dossierData?.session?.student?.category || "General"}</b>
                            </div>
                          </div>
                        </div>

                        <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100 space-y-2">
                          <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">
                            Designated Admissions Counsellor
                          </span>
                          <div className="font-black text-indigo-950 text-sm">
                            {dossierData?.session?.counsellor?.name}
                          </div>
                          <div className="text-indigo-800 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{dossierData?.session?.counsellor?.email}</span>
                          </div>
                          <div className="pt-2 border-t border-indigo-100/80 text-[11px] text-indigo-900">
                            Role: <b className="capitalize">{dossierData?.session?.counsellor?.role}</b>
                          </div>
                        </div>
                      </div>

                      {/* Case Summary & Outcome */}
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                            Case Lifecycle Summary & Outcome
                          </h4>
                          <button
                            onClick={() => handleOpenStatusModal(dossierData.session)}
                            className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            Update Status
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <span className="text-slate-400 text-[11px] block">Lifecycle Status</span>
                            <span className="font-bold text-slate-800 capitalize">
                              {dossierData?.session?.status}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[11px] block">Opened On</span>
                            <span className="font-bold text-slate-800">
                              {dossierData?.session?.createdAt ? new Date(dossierData.session.createdAt).toLocaleDateString("en-IN") : "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[11px] block">Completed / Closed</span>
                            <span className="font-bold text-slate-800">
                              {dossierData?.session?.completedAt
                                ? new Date(dossierData.session.completedAt).toLocaleDateString("en-IN")
                                : "In Progress"}
                            </span>
                          </div>
                        </div>

                        {dossierData?.session?.outcome && (
                          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                            <span className="font-bold block text-[10px] uppercase">Official Outcome:</span>
                            <p className="mt-0.5">{dossierData.session.outcome}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: APPOINTMENTS BELONGING TO THIS CASE */}
                  {activeDossierTab === "appointments" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs">
                            Scheduled Consultations ({dossierData?.appointments?.length || 0})
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            Individual meeting sessions conducted or booked for this counselling case
                          </p>
                        </div>
                        {onNavigateTab && (
                          <button
                            onClick={() => {
                              setSelectedCase(null);
                              onNavigateTab("counselling-appointments");
                            }}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                          >
                            <span>Manage Appointments</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {dossierData?.appointments?.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                          <Calendar className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                          <p className="font-bold text-slate-700">No appointments scheduled for this case yet</p>
                          <p className="text-[11px] text-slate-400">
                            Appointments can be booked by candidate or scheduled from Appointments desk.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {dossierData?.appointments?.map((appt) => (
                            <div
                              key={appt._id}
                              className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-slate-900 text-[11px]">
                                    {appt.appointmentNumber || appt._id}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-slate-200 capitalize">
                                    {appt.mode}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 capitalize">
                                    {appt.status}
                                  </span>
                                </div>
                                <div className="text-slate-600 text-xs mt-1">
                                  {new Date(appt.scheduledStart).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}{" "}
                                  • {new Date(appt.scheduledStart).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                                </div>
                              </div>

                              {appt.meetingLink && (
                                <a
                                  href={appt.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Join Meeting</span>
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: CASE NOTES */}
                  {activeDossierTab === "notes" && (
                    <div className="space-y-4">
                      {/* Add Note Form */}
                      <form onSubmit={handleAddCaseNote} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                          <span className="font-bold text-slate-800 text-xs">Record Case Observation</span>
                          <div className="flex items-center gap-2">
                            <select
                              value={noteCategory}
                              onChange={(e) => setNoteCategory(e.target.value)}
                              className="p-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold text-[11px]"
                            >
                              <option value="academic">Academic Guidance</option>
                              <option value="budget">Budget & Fees</option>
                              <option value="preferences">Preferences</option>
                              <option value="follow_up">Follow-Up</option>
                              <option value="general">General</option>
                            </select>

                            <select
                              value={noteVisibility}
                              onChange={(e) => setNoteVisibility(e.target.value)}
                              className="p-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold text-[11px]"
                            >
                              <option value="internal">Internal (Staff Only)</option>
                              <option value="student_visible">Student Visible</option>
                            </select>
                          </div>
                        </div>

                        <textarea
                          required
                          maxLength={10000}
                          rows={2}
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Log cutoffs discussed, college choices agreed upon, or next steps..."
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20"
                        />

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-slate-400 font-mono">
                            {noteContent.length} / 10,000 chars
                          </span>
                          <button
                            type="submit"
                            disabled={submittingNote || !noteContent.trim()}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                          >
                            {submittingNote ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            <span>Post Note</span>
                          </button>
                        </div>
                      </form>

                      {/* Notes List */}
                      {dossierData?.notes?.length === 0 ? (
                        <p className="text-slate-400 italic text-center py-4">
                          No notes recorded for this counselling case yet.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {dossierData?.notes?.map((n) => (
                            <div
                              key={n._id}
                              className={`p-3.5 rounded-2xl border text-xs ${
                                n.visibility === "internal" ? "bg-amber-50/40 border-amber-200" : "bg-white border-slate-200"
                              }`}
                            >
                              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-900">{n.author?.name || "Officer"}</span>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-slate-100 text-slate-700">
                                    {n.category}
                                  </span>
                                  {n.visibility === "internal" ? (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                                      <Lock className="w-2.5 h-2.5" />
                                      <span>Internal</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                                      <Globe className="w-2.5 h-2.5" />
                                      <span>Student Visible</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                              <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{n.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: FOLLOW-UPS */}
                  {activeDossierTab === "followups" && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <h4 className="font-bold text-slate-900 text-xs">
                          Case Follow-Up Tasks ({dossierData?.followUps?.length || 0})
                        </h4>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddFollowUpModal(true)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-xs"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Schedule Follow-up</span>
                          </button>
                          {onNavigateTab && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCase(null);
                                onNavigateTab("counselling-followups");
                              }}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                            >
                              <span>Follow-ups Desk</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {dossierData?.followUps?.length === 0 ? (
                        <div className="text-center py-8 border border-dashed border-slate-200 rounded-2xl p-4">
                          <CheckSquare className="w-7 h-7 text-slate-300 mx-auto mb-1.5" />
                          <p className="text-xs font-semibold text-slate-600">No follow-up tasks linked to this case yet.</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Click "Schedule Follow-up" to assign a callback, document verification, or meeting.</p>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {dossierData?.followUps?.map((f) => {
                            const isPending = f.status === "pending" || f.status === "overdue";
                            const isCompleted = f.status === "completed";
                            return (
                              <div
                                key={f._id}
                                className="p-3.5 bg-slate-50/70 rounded-2xl border border-slate-200/80 hover:border-indigo-200 transition space-y-2"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-bold text-slate-900 text-xs">{f.title}</span>
                                      <span className="text-[9px] font-bold px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded uppercase">
                                        {f.type}
                                      </span>
                                      <span
                                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                          f.priority === "urgent" || f.priority === "high"
                                            ? "bg-rose-100 text-rose-800"
                                            : "bg-slate-100 text-slate-600"
                                        }`}
                                      >
                                        {f.priority}
                                      </span>
                                      <span
                                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                          isCompleted
                                            ? "bg-emerald-100 text-emerald-800"
                                            : f.status === "overdue"
                                            ? "bg-rose-100 text-rose-800 font-extrabold"
                                            : "bg-blue-100 text-blue-800"
                                        }`}
                                      >
                                        {f.status}
                                      </span>
                                    </div>
                                    {f.description && (
                                      <p className="text-[11px] text-slate-600 line-clamp-2">{f.description}</p>
                                    )}
                                    <div className="text-[10px] text-slate-400 flex items-center gap-3">
                                      <span>Due: {f.dueAt ? new Date(f.dueAt).toLocaleString("en-IN") : "No date"}</span>
                                      {f.visibility === "student_visible" && (
                                        <span className="text-emerald-600 font-semibold">• Student Visible</span>
                                      )}
                                    </div>
                                  </div>

                                  {isPending && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCompleteFollowUpTarget(f);
                                        setCompleteOutcome("");
                                      }}
                                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer shadow-xs"
                                    >
                                      <Check className="w-3 h-3" />
                                      <span>Mark Done</span>
                                    </button>
                                  )}
                                </div>

                                {f.outcome && (
                                  <div className="bg-emerald-50/70 p-2 rounded-xl border border-emerald-100 text-[11px] text-emerald-900">
                                    <span className="font-bold text-[9px] uppercase tracking-wider text-emerald-700 block">Outcome</span>
                                    {f.outcome}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 5: AUDIT HISTORY */}
                  {activeDossierTab === "history" && (
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-2">
                        Chronological Case History & Transitions
                      </h4>
                      {dossierData?.session?.history?.length === 0 ? (
                        <p className="text-slate-400 italic text-center py-4">No audit logs recorded yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {dossierData?.session?.history?.map((h, idx) => (
                            <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-start gap-2.5">
                              <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <b className="capitalize text-slate-800">{h.action.replace("_", " ")}</b>
                                  <span className="text-[10px] text-slate-400">
                                    {new Date(h.performedAt).toLocaleString("en-IN")}
                                  </span>
                                </div>
                                <p className="text-slate-600 mt-0.5">{h.details}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-[11px] text-slate-400 font-mono">
                Case Ref: {selectedCase._id}
              </span>
              <button
                onClick={() => {
                  setSelectedCase(null);
                  setDossierData(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STATUS CHANGE MODAL */}
      {/* ======================================================== */}
      {statusModalOpen && targetSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Update Case Status</h3>
                  <p className="text-[11px] text-slate-500">Ref: {targetSession.sessionNumber}</p>
                </div>
              </div>
              <button onClick={() => setStatusModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">New Case Status *</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-semibold text-slate-800"
                >
                  <option value="active">Active (Newly Opened)</option>
                  <option value="in_progress">In Progress (Consultations Underway)</option>
                  <option value="on_hold">On Hold (Pending Candidate Actions)</option>
                  <option value="completed">Completed (Advisory Closed)</option>
                  <option value="closed">Closed / Archived</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {newStatus === "completed"
                    ? "Case Completion Outcome *"
                    : newStatus === "cancelled"
                    ? "Cancellation Reason *"
                    : "Status Update Notes"}
                </label>
                <textarea
                  rows={3}
                  value={statusOutcome}
                  onChange={(e) => setStatusOutcome(e.target.value)}
                  placeholder="Record summary of recommendations, college allotment outcome, or status notes..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusUpdating}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {statusUpdating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Status</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* QUICK ADD FOLLOW-UP MODAL (CASE SCOPED) */}
      {/* ======================================================== */}
      {showAddFollowUpModal && dossierData?.session && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Schedule Follow-up Task</h3>
                  <p className="text-[11px] text-slate-500">Case: {dossierData.session.sessionNumber}</p>
                </div>
              </div>
              <button onClick={() => setShowAddFollowUpModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCaseFollowUp} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Call candidate to review NEET score choice matrix"
                  value={followUpTitle}
                  onChange={(e) => setFollowUpTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description & Action Notes</label>
                <textarea
                  rows={2}
                  placeholder="Specific details, documents to request, or questions to verify..."
                  value={followUpDesc}
                  onChange={(e) => setFollowUpDesc(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Task Type</label>
                  <select
                    value={followUpType}
                    onChange={(e) => setFollowUpType(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="call">Phone Call</option>
                    <option value="email">Email</option>
                    <option value="document">Document Request</option>
                    <option value="appointment">Appointment</option>
                    <option value="other">Other Advisory</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={followUpPriority}
                    onChange={(e) => setFollowUpPriority(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Due Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={followUpDueAt}
                    onChange={(e) => setFollowUpDueAt(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Visibility</label>
                  <select
                    value={followUpVisibility}
                    onChange={(e) => setFollowUpVisibility(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="internal">Staff Internal Only</option>
                    <option value="student_visible">Student Visible</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddFollowUpModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFollowUp}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {submittingFollowUp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Schedule Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* QUICK COMPLETE FOLLOW-UP MODAL */}
      {/* ======================================================== */}
      {completeFollowUpTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Mark Follow-up Completed</h3>
                  <p className="text-[11px] text-slate-500 truncate max-w-[260px]">{completeFollowUpTarget.title}</p>
                </div>
              </div>
              <button onClick={() => setCompleteFollowUpTarget(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCompleteCaseFollowUp} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Completion Outcome & Result Notes *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Record summary of outcome, student response, or next steps..."
                  value={completeOutcome}
                  onChange={(e) => setCompleteOutcome(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompleteFollowUpTarget(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={completingFollowUp}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {completingFollowUp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Confirm Completion</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

