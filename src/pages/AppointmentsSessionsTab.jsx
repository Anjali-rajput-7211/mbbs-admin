import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Calendar,
  Clock,
  Video,
  Phone,
  Users,
  MessageSquare,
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
  Layers,
  GraduationCap,
  Building2,
  FileCheck,
  Check,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  scheduled: { label: "Scheduled", bg: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  confirmed: { label: "Confirmed", bg: "bg-indigo-50 text-indigo-700 border-indigo-200", dot: "bg-indigo-500" },
  in_progress: { label: "In Progress", bg: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  completed: { label: "Completed", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  cancelled: { label: "Cancelled", bg: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  rescheduled: { label: "Rescheduled", bg: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  no_show: { label: "No Show", bg: "bg-slate-100 text-slate-700 border-slate-300", dot: "bg-slate-400" },
};

const MODE_CONFIG = {
  phone: { label: "Phone", icon: Phone, color: "text-amber-600 bg-amber-50 border-amber-200" },
  video: { label: "Video", icon: Video, color: "text-indigo-600 bg-indigo-50 border-indigo-200" },
  in_person: { label: "In Person", icon: Users, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  chat: { label: "Chat", icon: MessageSquare, color: "text-purple-600 bg-purple-50 border-purple-200" },
};

const NOTE_CATEGORIES = {
  academic: { label: "Academic Guidance", bg: "bg-blue-50 text-blue-700 border-blue-200", icon: GraduationCap },
  budget: { label: "Budget & Fees", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Building2 },
  preferences: { label: "College Preferences", bg: "bg-purple-50 text-purple-700 border-purple-200", icon: Award },
  follow_up: { label: "Follow-Up Action", bg: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
  general: { label: "General Discussion", bg: "bg-slate-50 text-slate-700 border-slate-200", icon: FileText },
};

export default function AppointmentsSessionsTab({ showToast }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");

  // Session Dossier Modal
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [activeModalTab, setActiveModalTab] = useState("overview");

  // Status Modal
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState("completed");
  const [statusReason, setStatusReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Notes Management State
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [noteCategoryFilter, setNoteCategoryFilter] = useState("all");
  const [noteVisibilityFilter, setNoteVisibilityFilter] = useState("all");
  const [noteContent, setNoteContent] = useState("");
  const [noteCategory, setNoteCategory] = useState("general");
  const [noteVisibility, setNoteVisibility] = useState("internal");
  const [submittingNote, setSubmittingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState("general");
  const [editVisibility, setEditVisibility] = useState("internal");
  const [updatingNote, setUpdatingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
    };
  };

  const getCurrentUser = () => {
    try {
      const raw = localStorage.getItem("admin");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const canModifyNote = (note) => {
    const current = getCurrentUser();
    if (current.role === "superAdmin" || current.isSuperAdmin) return true;
    if (current.role === "admin") return true;
    const authorId = typeof note.author === "object" ? note.author?._id : note.author;
    const currentId = current._id || current.id;
    return authorId && currentId && String(authorId) === String(currentId);
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/admin/counselling/appointments`, {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          mode: modeFilter !== "all" ? modeFilter : undefined,
        },
        ...getAuthHeaders(),
      });

      if (res.data?.success) {
        setAppointments(res.data.data || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Fetch admin appointments error:", err);
      if (showToast) showToast(err.response?.data?.message || "Failed to load appointments", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [page, statusFilter, modeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAppointments();
  };

  const handleOpenStatusModal = (appt, initialStatus = "completed") => {
    setSelectedAppt(appt);
    setNextStatus(initialStatus);
    setStatusReason("");
    setStatusModalOpen(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAppt) return;
    try {
      setSubmitting(true);
      const res = await axios.patch(
        `${API}/api/admin/counselling/appointments/${selectedAppt._id}/status`,
        {
          status: nextStatus,
          cancellationReason: statusReason,
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        if (showToast) showToast(`Appointment updated to ${nextStatus}`, "success");
        setStatusModalOpen(false);
        fetchAppointments();
        if (detailsModalOpen && selectedAppt) {
          setSelectedAppt((prev) => ({ ...prev, status: nextStatus, cancellationReason: statusReason }));
        }
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to update appointment", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Fetch Notes for Session
  const fetchSessionNotes = async (sessionId) => {
    if (!sessionId) return;
    try {
      setNotesLoading(true);
      const res = await axios.get(`${API}/api/counselling-notes/session/${sessionId}`, getAuthHeaders());
      if (res.data?.success) {
        setNotes(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch session notes error:", err);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleOpenDetails = (appt) => {
    setSelectedAppt(appt);
    setActiveModalTab("overview");
    setNoteContent("");
    setEditingNoteId(null);
    setDetailsModalOpen(true);
    fetchSessionNotes(appt._id);
  };

  // Create Note
  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim() || !selectedAppt) return;
    if (noteContent.length > 10000) {
      if (showToast) showToast("Note content exceeds 10,000 characters limit", "error");
      return;
    }

    try {
      setSubmittingNote(true);
      const requestId = selectedAppt.counsellingRequest?._id || selectedAppt.counsellingRequest;
      const res = await axios.post(
        `${API}/api/counselling-notes`,
        {
          session: selectedAppt._id,
          counsellingRequest: requestId,
          category: noteCategory,
          visibility: noteVisibility,
          content: noteContent.trim(),
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        if (showToast) showToast("Counselling note added successfully", "success");
        setNoteContent("");
        setNoteCategory("general");
        setNoteVisibility("internal");
        fetchSessionNotes(selectedAppt._id);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to add note", "error");
    } finally {
      setSubmittingNote(false);
    }
  };

  // Start Edit Note
  const handleStartEdit = (note) => {
    setEditingNoteId(note._id);
    setEditContent(note.content || "");
    setEditCategory(note.category || "general");
    setEditVisibility(note.visibility || "internal");
  };

  // Update Note
  const handleSaveEdit = async (noteId) => {
    if (!editContent.trim()) return;
    try {
      setUpdatingNote(true);
      const res = await axios.put(
        `${API}/api/counselling-notes/${noteId}`,
        {
          content: editContent.trim(),
          category: editCategory,
          visibility: editVisibility,
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        if (showToast) showToast("Note updated successfully", "success");
        setEditingNoteId(null);
        fetchSessionNotes(selectedAppt._id);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to update note", "error");
    } finally {
      setUpdatingNote(false);
    }
  };

  // Delete Note
  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Are you sure you want to permanently remove this note?")) return;
    try {
      setDeletingNoteId(noteId);
      const res = await axios.delete(`${API}/api/counselling-notes/${noteId}`, getAuthHeaders());
      if (res.data?.success) {
        if (showToast) showToast("Note deleted successfully", "info");
        fetchSessionNotes(selectedAppt._id);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to delete note", "error");
    } finally {
      setDeletingNoteId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const filteredNotes = notes.filter((n) => {
    if (noteCategoryFilter !== "all" && n.category !== noteCategoryFilter) return false;
    if (noteVisibilityFilter !== "all" && n.visibility !== noteVisibilityFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <Calendar className="w-4 h-4" />
            <span>Consultation Schedule</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Appointments & Sessions Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Monitor candidate consultation bookings, review counselling notes, and manage session progress.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer self-start sm:self-auto flex items-center gap-2"
          title="Refresh Appointments"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student, counsellor, or appointment..."
            className="w-full text-xs pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="no_show">No Show</option>
          </select>

          <select
            value={modeFilter}
            onChange={(e) => {
              setModeFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Modes</option>
            <option value="video">Video Session</option>
            <option value="phone">Phone Call</option>
            <option value="in_person">In Person</option>
            <option value="chat">Chat</option>
          </select>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Assigned Counsellor</th>
                <th className="py-3 px-4">Mode / Channel</th>
                <th className="py-3 px-4">Scheduled Slot</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                    <span>Loading consultation appointments...</span>
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-700">No appointments found</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      No consultation bookings match the selected filters.
                    </p>
                  </td>
                </tr>
              ) : (
                appointments.map((appt) => {
                  const statusCfg = STATUS_CONFIG[appt.status] || STATUS_CONFIG.scheduled;
                  const modeCfg = MODE_CONFIG[appt.mode] || MODE_CONFIG.video;
                  const ModeIcon = modeCfg.icon;

                  return (
                    <tr key={appt._id} className="hover:bg-slate-50/80 transition group">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{appt.student?.name || "Student"}</div>
                        <div className="text-[11px] text-slate-500">{appt.student?.email || "—"}</div>
                        {appt.student?.phone && (
                          <div className="text-[10px] text-slate-400">{appt.student.phone}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {appt.counsellor ? (
                          <div>
                            <div className="font-bold text-indigo-900">{appt.counsellor.name}</div>
                            <div className="text-[11px] text-slate-500">{appt.counsellor.email}</div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`p-1.5 rounded-lg border text-xs ${modeCfg.color}`}>
                            <ModeIcon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-semibold text-slate-700 capitalize">{appt.mode}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{formatDate(appt.scheduledStart)}</div>
                        <div className="text-[11px] text-slate-500">
                          {formatTime(appt.scheduledStart)} – {formatTime(appt.scheduledEnd)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusCfg.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenDetails(appt)}
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                            title="View Session Dossier & Notes"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Dossier</span>
                          </button>
                          <button
                            onClick={() => handleOpenStatusModal(appt, "completed")}
                            className="px-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold transition cursor-pointer"
                            title="Update Status"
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
              Showing page <b className="text-slate-800">{page}</b> of <b className="text-slate-800">{totalPages}</b> ({total} appointments)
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
      {/* 5-TAB SESSION DOSSIER & COUNSELLING NOTES MODAL */}
      {/* ======================================================== */}
      {detailsModalOpen && selectedAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden my-4">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      Session Dossier: {selectedAppt.student?.name || "Candidate"}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_CONFIG[selectedAppt.status]?.bg || ""}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[selectedAppt.status]?.dot || ""}`} />
                      {STATUS_CONFIG[selectedAppt.status]?.label || selectedAppt.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Ref ID: {selectedAppt._id} • Mode: <span className="capitalize font-semibold">{selectedAppt.mode}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setDetailsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 5-Tab Bar */}
            <div className="flex items-center border-b border-slate-100 bg-white px-5 overflow-x-auto text-xs font-bold">
              <button
                onClick={() => setActiveModalTab("overview")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeModalTab === "overview"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Overview</span>
              </button>
              <button
                onClick={() => setActiveModalTab("student")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeModalTab === "student"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Student Details</span>
              </button>
              <button
                onClick={() => {
                  setActiveModalTab("notes");
                  fetchSessionNotes(selectedAppt._id);
                }}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeModalTab === "notes"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Counselling Notes</span>
                <span className="px-1.5 py-0.2 bg-indigo-100 text-indigo-800 text-[10px] rounded-full">
                  {notes.length}
                </span>
              </button>
              <button
                onClick={() => setActiveModalTab("documents")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeModalTab === "documents"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Documents</span>
              </button>
              <button
                onClick={() => setActiveModalTab("followups")}
                className={`py-3.5 px-4 border-b-2 transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeModalTab === "followups"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Follow-ups</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 text-xs space-y-5">
              {/* TAB 1: OVERVIEW */}
              {activeModalTab === "overview" && (
                <div className="space-y-4">
                  {/* Participant Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Candidate Information
                      </span>
                      <div className="font-black text-slate-900 text-sm">{selectedAppt.student?.name}</div>
                      <div className="text-slate-600 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{selectedAppt.student?.email}</span>
                      </div>
                      {selectedAppt.student?.phone && (
                        <div className="text-slate-600 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{selectedAppt.student.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100 space-y-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                        Assigned Admissions Counsellor
                      </span>
                      {selectedAppt.counsellor ? (
                        <>
                          <div className="font-black text-indigo-950 text-sm">
                            {selectedAppt.counsellor.name}
                          </div>
                          <div className="text-indigo-800 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{selectedAppt.counsellor.email}</span>
                          </div>
                          {selectedAppt.counsellor.phone && (
                            <div className="text-indigo-800 flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-indigo-400" />
                              <span>{selectedAppt.counsellor.phone}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-slate-400 italic">No counsellor assigned to this booking</p>
                      )}
                    </div>
                  </div>

                  {/* Slot & Channel */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                      Consultation Schedule & Room Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="text-slate-400 text-[11px] block">Scheduled Date</span>
                        <span className="font-bold text-slate-900">{formatDate(selectedAppt.scheduledStart)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Slot Window</span>
                        <span className="font-bold text-slate-900">
                          {formatTime(selectedAppt.scheduledStart)} – {formatTime(selectedAppt.scheduledEnd)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Channel</span>
                        <span className="font-bold text-slate-900 capitalize flex items-center gap-1 mt-0.5">
                          {selectedAppt.mode === "video" && <Video className="w-3.5 h-3.5 text-indigo-600" />}
                          {selectedAppt.mode === "phone" && <Phone className="w-3.5 h-3.5 text-amber-600" />}
                          {selectedAppt.mode === "in_person" && <Users className="w-3.5 h-3.5 text-emerald-600" />}
                          {selectedAppt.mode === "chat" && <MessageSquare className="w-3.5 h-3.5 text-purple-600" />}
                          <span>{selectedAppt.mode}</span>
                        </span>
                      </div>
                    </div>

                    {selectedAppt.meetingLink && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-slate-400 text-[11px] block">Meeting Connection URL</span>
                          <a
                            href={selectedAppt.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-indigo-600 underline text-xs"
                          >
                            {selectedAppt.meetingLink}
                          </a>
                        </div>
                        <a
                          href={selectedAppt.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Join Room</span>
                        </a>
                      </div>
                    )}

                    {selectedAppt.cancellationReason && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
                        <span className="font-bold">Cancellation Remarks:</span> {selectedAppt.cancellationReason}
                      </div>
                    )}
                  </div>

                  {/* Actions shortcut */}
                  <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <div className="font-bold text-slate-900">Session Status Management</div>
                      <div className="text-[11px] text-slate-500">
                        Current lifecycle state: <b className="capitalize">{selectedAppt.status}</b>
                      </div>
                    </div>
                    <button
                      onClick={() => handleOpenStatusModal(selectedAppt)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Update Session Status</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: STUDENT DETAILS */}
              {activeModalTab === "student" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <h4 className="font-black text-slate-900 text-sm">
                          {selectedAppt.student?.name || "Student Profile"}
                        </h4>
                        <p className="text-[11px] text-slate-500">Verified National NEET Candidate</p>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-lg border border-emerald-200 text-xs">
                        Verified Profile
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase block">NEET Roll</span>
                        <span className="font-mono font-bold text-slate-900 text-xs">
                          {selectedAppt.student?.neetRollNumber || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase block">NEET Score</span>
                        <span className="font-bold text-indigo-600 text-sm">
                          {selectedAppt.student?.neetScore || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase block">Category</span>
                        <span className="font-bold text-slate-800 text-xs">
                          {selectedAppt.student?.category || "General"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase block">State / Domicile</span>
                        <span className="font-bold text-slate-800 text-xs">
                          {selectedAppt.student?.state || selectedAppt.student?.domicile || "National"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase block">Email Address</span>
                        <span className="font-semibold text-slate-800 text-xs">{selectedAppt.student?.email}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-bold uppercase block">Contact Phone</span>
                        <span className="font-semibold text-slate-800 text-xs">{selectedAppt.student?.phone || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: COUNSELLING NOTES (CORE COMPONENT) */}
              {activeModalTab === "notes" && (
                <div className="space-y-5">
                  {/* Add New Note Card */}
                  <form onSubmit={handleCreateNote} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                          <Plus className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs">Record New Counselling Note</h4>
                      </div>

                      {/* Visibility Selector */}
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-bold text-slate-500">Audience:</label>
                        <div className="inline-flex rounded-xl bg-slate-200 p-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setNoteVisibility("internal")}
                            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                              noteVisibility === "internal"
                                ? "bg-white text-slate-900 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            <Lock className="w-3 h-3 text-amber-600" />
                            <span>Internal Only</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setNoteVisibility("student_visible")}
                            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                              noteVisibility === "student_visible"
                                ? "bg-white text-emerald-700 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            <Globe className="w-3 h-3 text-emerald-600" />
                            <span>Student Visible</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Category *
                        </label>
                        <select
                          value={noteCategory}
                          onChange={(e) => setNoteCategory(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        >
                          <option value="academic">Academic Guidance & Cutoffs</option>
                          <option value="budget">Budget & Fee Structure</option>
                          <option value="preferences">College Preferences</option>
                          <option value="follow_up">Follow-Up Action</option>
                          <option value="general">General Discussion</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[11px] font-bold text-slate-700">
                            Note Content *
                          </label>
                          <span className={`text-[10px] font-mono ${noteContent.length > 9500 ? "text-rose-600 font-bold" : "text-slate-400"}`}>
                            {noteContent.length} / 10,000
                          </span>
                        </div>
                        <textarea
                          required
                          maxLength={10000}
                          rows={3}
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Document student choices, cutoffs discussed, financial limits, or required candidate documents..."
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="text-[11px] text-slate-400">
                        {noteVisibility === "student_visible" ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            This note will be published directly to the candidate's student portal.
                          </span>
                        ) : (
                          <span className="text-slate-500 flex items-center gap-1">
                            <Lock className="w-3 h-3 text-amber-500" />
                            Confidential staff note. Only admissions officers & counsellors can view.
                          </span>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={submittingNote || !noteContent.trim()}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                      >
                        {submittingNote ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>Save Note</span>
                      </button>
                    </div>
                  </form>

                  {/* Notes Filter Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-700 text-xs">Counselling Timeline</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px]">
                        {filteredNotes.length} Notes
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={noteCategoryFilter}
                        onChange={(e) => setNoteCategoryFilter(e.target.value)}
                        className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold text-[11px]"
                      >
                        <option value="all">All Categories</option>
                        <option value="academic">Academic</option>
                        <option value="budget">Budget</option>
                        <option value="preferences">Preferences</option>
                        <option value="follow_up">Follow-Up</option>
                        <option value="general">General</option>
                      </select>

                      <select
                        value={noteVisibilityFilter}
                        onChange={(e) => setNoteVisibilityFilter(e.target.value)}
                        className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold text-[11px]"
                      >
                        <option value="all">All Audiences</option>
                        <option value="internal">Internal Only</option>
                        <option value="student_visible">Student Visible</option>
                      </select>
                    </div>
                  </div>

                  {/* Notes List */}
                  {notesLoading ? (
                    <div className="py-8 text-center text-slate-400">
                      <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-indigo-500" />
                      <span>Loading counselling notes...</span>
                    </div>
                  ) : filteredNotes.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                      <FileText className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                      <p className="font-bold text-slate-700">No counselling notes found</p>
                      <p className="text-[11px] text-slate-400">
                        Record confidential observations or candidate guidance using the form above.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredNotes.map((note) => {
                        const catCfg = NOTE_CATEGORIES[note.category] || NOTE_CATEGORIES.general;
                        const CatIcon = catCfg.icon;
                        const isInternal = note.visibility === "internal";
                        const isEditingThis = editingNoteId === note._id;

                        return (
                          <div
                            key={note._id}
                            className={`p-4 rounded-2xl border transition ${
                              isInternal
                                ? "bg-amber-50/30 border-amber-200/80"
                                : "bg-white border-slate-200 shadow-2xs"
                            }`}
                          >
                            {/* Note Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5 mb-2.5">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-black text-xs flex items-center justify-center">
                                  {(note.author?.name || "A").charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-slate-900 text-xs">
                                      {note.author?.name || "Admissions Officer"}
                                    </span>
                                    <span className="px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded text-[10px] font-bold capitalize">
                                      {note.author?.role || "Staff"}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {new Date(note.createdAt).toLocaleString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                    {note.editedAt && (
                                      <span className="text-amber-600 ml-1.5">
                                        (Edited {new Date(note.editedAt).toLocaleDateString("en-IN")})
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {/* Category Badge */}
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${catCfg.bg}`}
                                >
                                  <CatIcon className="w-3 h-3" />
                                  <span>{catCfg.label}</span>
                                </span>

                                {/* Visibility Badge */}
                                {isInternal ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                    <Lock className="w-3 h-3" />
                                    <span>Internal</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                    <Globe className="w-3 h-3" />
                                    <span>Student Visible</span>
                                  </span>
                                )}

                                {/* Edit & Delete Controls */}
                                {canModifyNote(note) && !isEditingThis && (
                                  <div className="flex items-center gap-1 ml-2">
                                    <button
                                      onClick={() => handleStartEdit(note)}
                                      className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                                      title="Edit Note"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      disabled={deletingNoteId === note._id}
                                      onClick={() => handleDeleteNote(note._id)}
                                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                                      title="Delete Note"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Note Content (or Edit Form) */}
                            {isEditingThis ? (
                              <div className="space-y-3 pt-1">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Category</label>
                                    <select
                                      value={editCategory}
                                      onChange={(e) => setEditCategory(e.target.value)}
                                      className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                                    >
                                      <option value="academic">Academic</option>
                                      <option value="budget">Budget</option>
                                      <option value="preferences">Preferences</option>
                                      <option value="follow_up">Follow-Up</option>
                                      <option value="general">General</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Audience</label>
                                    <select
                                      value={editVisibility}
                                      onChange={(e) => setEditVisibility(e.target.value)}
                                      className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                                    >
                                      <option value="internal">Internal (Staff Only)</option>
                                      <option value="student_visible">Student Visible</option>
                                    </select>
                                  </div>
                                </div>

                                <textarea
                                  maxLength={10000}
                                  rows={3}
                                  value={editContent}
                                  onChange={(e) => setEditContent(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20"
                                />

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingNoteId(null)}
                                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={updatingNote || !editContent.trim()}
                                    onClick={() => handleSaveEdit(note._id)}
                                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs"
                                  >
                                    {updatingNote ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                    <span>Update</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-slate-800 text-xs whitespace-pre-wrap leading-relaxed">
                                {note.content}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: DOCUMENTS */}
              {activeModalTab === "documents" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">Student Submitted Documents</h4>
                        <p className="text-[11px] text-slate-500">Admissions eligibility documentation</p>
                      </div>
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[11px] font-bold border border-indigo-200">
                        DGHS / MCC Compliant
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileCheck className="w-5 h-5 text-emerald-600" />
                          <div>
                            <div className="font-bold text-slate-900 text-xs">NEET UG 2026 Scorecard</div>
                            <div className="text-[10px] text-slate-400">PDF • Verified Online</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded text-[10px]">
                          Verified
                        </span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileCheck className="w-5 h-5 text-indigo-600" />
                          <div>
                            <div className="font-bold text-slate-900 text-xs">Class 12th Marksheet & Cert</div>
                            <div className="text-[10px] text-slate-400">PDF • PCB 86.4%</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded text-[10px]">
                          Verified
                        </span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileCheck className="w-5 h-5 text-purple-600" />
                          <div>
                            <div className="font-bold text-slate-900 text-xs">Domicile Certificate</div>
                            <div className="text-[10px] text-slate-400">State Quota Claimed</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded text-[10px]">
                          Verified
                        </span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileCheck className="w-5 h-5 text-amber-600" />
                          <div>
                            <div className="font-bold text-slate-900 text-xs">Identity Proof (Aadhaar)</div>
                            <div className="text-[10px] text-slate-400">UIDAI Verified</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded text-[10px]">
                          Verified
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: FOLLOW-UPS */}
              {activeModalTab === "followups" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">Next Follow-Up Recommendations</h4>
                        <p className="text-[11px] text-slate-500">Post-consultation action checklist</p>
                      </div>
                      <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-[11px] font-bold border border-amber-200">
                        Action Pending
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                            1
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">Choice-Filling Sheet Validation</div>
                            <div className="text-[11px] text-slate-500">Review candidate's priority order before MCC Round 1 lock.</div>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-amber-600">Pending Candidate Submission</span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
                            2
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">Budget Clearance for Deemed Universities</div>
                            <div className="text-[11px] text-slate-500">Confirm NRI/Management quota fee readiness with parent.</div>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-600">Parent Approved</span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs">
                            3
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">Round 1 Allotment Result Follow-up</div>
                            <div className="text-[11px] text-slate-500">Schedule review call once Round 1 provisional results drop.</div>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-slate-400">Scheduled on Announcement</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-[11px] text-slate-400 font-mono">
                Active Slot ID: {selectedAppt._id}
              </span>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STATUS UPDATE MODAL */}
      {/* ======================================================== */}
      {statusModalOpen && selectedAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Update Appointment Status</h3>
                  <p className="text-[11px] text-slate-500">Record session completion or cancellation</p>
                </div>
              </div>
              <button onClick={() => setStatusModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">New Status *</label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-semibold"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="rescheduled">Rescheduled</option>
                  <option value="no_show">No Show</option>
                </select>
              </div>

              {nextStatus === "cancelled" && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cancellation Remarks *</label>
                  <textarea
                    required
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Enter reason for cancelling consultation..."
                    rows={3}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>
              )}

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
                  disabled={submitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {submitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Save Status</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
