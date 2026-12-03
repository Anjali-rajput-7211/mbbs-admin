import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Headphones,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  X,
  Phone,
  Video,
  Users,
  MessageSquare,
  UserPlus,
  RefreshCw,
  Sparkles,
  Award,
  BookOpen,
  MapPin,
  Calendar,
  IndianRupee,
  ChevronRight,
  ShieldCheck,
  Check,
  ArrowRight,
  AlertTriangle,
  UserCheck,
  UserX,
  Tag,
  ChevronLeft,
  Mail,
  Edit3,
  Repeat,
  FileText,
  Lock,
  Globe,
  Trash2,
  Send,
  Plus,
  Building2,
  GraduationCap,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  new: { label: "New", bg: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  approved: { label: "Approved", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  assigned: { label: "Assigned", bg: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  contact_pending: { label: "Contact Pending", bg: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  in_progress: { label: "In Progress", bg: "bg-indigo-50 text-indigo-700 border-indigo-200", dot: "bg-indigo-500" },
  recommendations_shared: { label: "Recommendations Shared", bg: "bg-teal-50 text-teal-700 border-teal-200", dot: "bg-teal-500" },
  converted: { label: "Converted", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  closed: { label: "Closed", bg: "bg-slate-100 text-slate-700 border-slate-300", dot: "bg-slate-400" },
  cancelled: { label: "Cancelled", bg: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  rejected: { label: "Rejected", bg: "bg-rose-100 text-rose-800 border-rose-300", dot: "bg-rose-600" },
};

const PRIORITY_CONFIG = {
  high: { label: "High", bg: "bg-rose-100 text-rose-800 border-rose-300" },
  normal: { label: "Normal", bg: "bg-slate-100 text-slate-700 border-slate-200" },
  low: { label: "Low", bg: "bg-slate-50 text-slate-500 border-slate-200" },
};

const COUNSELLING_MODES = {
  phone: "Phone",
  video: "Video",
  in_person: "In Person",
  chat: "Chat",
};

export default function CounsellingTab({ showToast, hasPermission, initialRequestId }) {
  const [requests, setRequests] = useState([]);
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [limit, setLimit] = useState(10);

  // Filters state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [academicYearFilter, setAcademicYearFilter] = useState("all");

  // Modals state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [assignModalRequest, setAssignModalRequest] = useState(null);

  // Status & Priority Quick Edit states inside Details View
  const [editingStatus, setEditingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState("new");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);

  const [editingPriority, setEditingPriority] = useState(false);
  const [newPriority, setNewPriority] = useState("normal");
  const [priorityUpdating, setPriorityUpdating] = useState(false);

  // Assign Form state
  const [assignForm, setAssignForm] = useState({
    counsellorId: "",
    assignmentType: "manual",
    reassignmentReason: "",
  });
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  // Approve / Reject / Auto-Assign state
  const [approvingId, setApprovingId] = useState(null);
  const [rejectModalRequest, setRejectModalRequest] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectSubmitting, setRejectSubmitting] = useState(false);
  const [autoAssigningId, setAutoAssigningId] = useState(null);

  // Notes State for Request
  const [requestNotes, setRequestNotes] = useState([]);
  const [requestNotesLoading, setRequestNotesLoading] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNoteCategory, setNewNoteCategory] = useState("general");
  const [newNoteVisibility, setNewNoteVisibility] = useState("internal");
  const [addingNote, setAddingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  // Approve Request
  const handleApproveRequest = async (reqItem) => {
    setApprovingId(reqItem._id);
    try {
      const res = await axios.put(
        `${API}/api/admin/counselling-requests/${reqItem._id}/approve`,
        {},
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast(res.data.message || "Counselling request approved!", "success");
        fetchRequests();
        if (selectedRequest?._id === reqItem._id) {
          fetchRequestDetails(reqItem._id);
        }
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to approve request", "error");
    } finally {
      setApprovingId(null);
    }
  };

  // Open Reject Modal
  const handleOpenReject = (reqItem) => {
    setRejectModalRequest(reqItem);
    setRejectReason("");
  };

  // Submit Rejection
  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      if (showToast) showToast("Rejection reason is mandatory", "error");
      return;
    }
    setRejectSubmitting(true);
    try {
      const res = await axios.put(
        `${API}/api/admin/counselling-requests/${rejectModalRequest._id}/reject`,
        { rejectionReason: rejectReason.trim() },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast(res.data.message || "Request marked as rejected", "success");
        setRejectModalRequest(null);
        fetchRequests();
        if (selectedRequest?._id === rejectModalRequest._id) {
          fetchRequestDetails(rejectModalRequest._id);
        }
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to reject request", "error");
    } finally {
      setRejectSubmitting(false);
    }
  };

  // Auto-Assign Counsellor
  const handleAutoAssign = async (reqItem) => {
    setAutoAssigningId(reqItem._id);
    try {
      const res = await axios.post(
        `${API}/api/admin/counselling-assignments/auto-assign`,
        { requestId: reqItem._id },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast(res.data.message || "Counsellor auto-assigned successfully!", "success");
        fetchRequests();
        if (selectedRequest?._id === reqItem._id) {
          fetchRequestDetails(reqItem._id);
        }
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to auto-assign counsellor", "error");
    } finally {
      setAutoAssigningId(null);
    }
  };

  // 1. Fetch All Counselling Requests (Paginated & Filtered via Admin API)
  const fetchRequests = async () => {
    setLoading(true);
    setFetchError("");
    try {
      const res = await axios.get(`${API}/api/admin/counselling-requests`, {
        ...getAuthHeaders(),
        params: {
          search: search || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          priority: priorityFilter !== "all" ? priorityFilter : undefined,
          academicYear: academicYearFilter !== "all" ? academicYearFilter : undefined,
          page: currentPage,
          limit,
        },
      });

      if (res.data && res.data.success) {
        setRequests(res.data.data || []);
        setTotalCount(res.data.count || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Fetch requests error:", err);
      const msg = err.response?.data?.message || "Failed to load counselling requests";
      setFetchError(msg);
      if (showToast) showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Available Counsellors Directory
  const fetchCounsellors = async () => {
    try {
      const res = await axios.get(`${API}/api/counsellors`, getAuthHeaders());
      if (res.data && res.data.success) {
        setCounsellors(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch counsellors error:", err);
    }
  };

  // Fetch Notes for Request
  const fetchRequestNotes = async (requestId) => {
    if (!requestId) return;
    try {
      setRequestNotesLoading(true);
      const res = await axios.get(`${API}/api/counselling-notes/request/${requestId}`, getAuthHeaders());
      if (res.data?.success) {
        setRequestNotes(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch request notes error:", err);
    } finally {
      setRequestNotesLoading(false);
    }
  };

  const handleAddRequestNote = async (e) => {
    e.preventDefault();
    if (!newNoteContent.trim() || !selectedRequest) return;
    if (newNoteContent.length > 10000) {
      if (showToast) showToast("Note exceeds 10,000 characters limit", "error");
      return;
    }
    try {
      setAddingNote(true);
      const res = await axios.post(
        `${API}/api/counselling-notes`,
        {
          counsellingRequest: selectedRequest._id,
          category: newNoteCategory,
          visibility: newNoteVisibility,
          content: newNoteContent.trim(),
        },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast("Counselling note added successfully", "success");
        setNewNoteContent("");
        setNewNoteCategory("general");
        setNewNoteVisibility("internal");
        fetchRequestNotes(selectedRequest._id);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to add note", "error");
    } finally {
      setAddingNote(false);
    }
  };

  const handleDeleteRequestNote = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this counselling note?")) return;
    try {
      setDeletingNoteId(noteId);
      const res = await axios.delete(`${API}/api/counselling-notes/${noteId}`, getAuthHeaders());
      if (res.data?.success) {
        if (showToast) showToast("Note deleted successfully", "info");
        fetchRequestNotes(selectedRequest._id);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to delete note", "error");
    } finally {
      setDeletingNoteId(null);
    }
  };

  // 3. Fetch Single Request by ID (for initialRequestId from route param)
  const fetchRequestDetails = async (id) => {
    try {
      const res = await axios.get(`${API}/api/admin/counselling-requests/${id}`, getAuthHeaders());
      if (res.data?.success) {
        setSelectedRequest(res.data.data);
        setNewStatus(res.data.data.status || "new");
        setNewPriority(res.data.data.priority || "normal");
        fetchRequestNotes(id);
      }
    } catch (err) {
      console.error("Fetch request details error:", err);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchCounsellors();
  }, [currentPage, limit, statusFilter, priorityFilter, academicYearFilter]);

  // Handle URL deep-link to request
  useEffect(() => {
    if (initialRequestId) {
      fetchRequestDetails(initialRequestId);
    }
  }, [initialRequestId]);

  // Handle Search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRequests();
  };

  // Handle Open Request Details
  const handleOpenDetails = (req) => {
    setSelectedRequest(req);
    setNewStatus(req.status || "new");
    setNewPriority(req.priority || "normal");
    setStatusRemarks(req.cancellationReason || "");
    setEditingStatus(false);
    setEditingPriority(false);
    setNewNoteContent("");
    fetchRequestNotes(req._id);
  };

  // Handle Status Update
  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setStatusUpdating(true);
    try {
      const res = await axios.patch(
        `${API}/api/admin/counselling-requests/${selectedRequest._id}/status`,
        { status: newStatus, cancellationReason: statusRemarks },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast(`Status updated to '${newStatus}'`, "success");
        setSelectedRequest((prev) => ({
          ...prev,
          status: newStatus,
          closedAt: newStatus === "closed" || newStatus === "cancelled" ? new Date() : prev.closedAt,
          cancellationReason: statusRemarks || prev.cancellationReason,
        }));
        setEditingStatus(false);
        fetchRequests();
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to update status", "error");
    } finally {
      setStatusUpdating(false);
    }
  };

  // Handle Priority Update
  const handleUpdatePrioritySubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setPriorityUpdating(true);
    try {
      const res = await axios.patch(
        `${API}/api/admin/counselling-requests/${selectedRequest._id}/priority`,
        { priority: newPriority },
        getAuthHeaders()
      );
      if (res.data?.success) {
        if (showToast) showToast(`Priority updated to '${newPriority}'`, "success");
        setSelectedRequest((prev) => ({ ...prev, priority: newPriority }));
        setEditingPriority(false);
        fetchRequests();
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to update priority", "error");
    } finally {
      setPriorityUpdating(false);
    }
  };

  // Handle Assign / Reassign Counsellor
  const handleOpenAssign = (req) => {
    setAssignModalRequest(req);
    const active = req.activeAssignment;
    setAssignForm({
      counsellorId: active?.counsellor?._id || "",
      assignmentType: "manual",
      reassignmentReason: "",
    });
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignForm.counsellorId) {
      if (showToast) showToast("Please select a counsellor", "error");
      return;
    }
    setAssignSubmitting(true);
    try {
      const isReassign = !!assignModalRequest.activeAssignment;
      if (isReassign) {
        await axios.patch(
          `${API}/api/counselling-assignments/${assignModalRequest.activeAssignment._id}/reassign`,
          {
            newCounsellorId: assignForm.counsellorId,
            reassignmentReason: assignForm.reassignmentReason || "Administrative reassignment",
          },
          getAuthHeaders()
        );
        if (showToast) showToast("Counsellor reassigned successfully!", "success");
      } else {
        await axios.post(
          `${API}/api/counselling-assignments`,
          {
            counsellingRequestId: assignModalRequest._id,
            counsellorId: assignForm.counsellorId,
            assignmentType: assignForm.assignmentType,
          },
          getAuthHeaders()
        );
        if (showToast) showToast("Counsellor assigned successfully!", "success");
      }

      setAssignModalRequest(null);
      fetchRequests();
      if (selectedRequest && selectedRequest._id === assignModalRequest._id) {
        fetchRequestDetails(selectedRequest._id);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to assign counsellor", "error");
    } finally {
      setAssignSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* 1. Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-600 shadow-xs">
            <Headphones className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Counselling Requests</h1>
            <p className="text-xs text-slate-500">
              Manage student admission consultation requests, review choices, and assign designated officers.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setCurrentPage(1);
            fetchRequests();
          }}
          disabled={loading}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-indigo-600 transition shadow-xs cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-600" : ""}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 2. Search & Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by request number, student name, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold focus:bg-white focus:outline-hidden"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="assigned">Assigned</option>
              <option value="contact_pending">Contact Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="recommendations_shared">Recommendations Shared</option>
              <option value="converted">Converted</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold focus:bg-white focus:outline-hidden"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="normal">Normal Priority</option>
              <option value="low">Low Priority</option>
            </select>

            {/* Academic Year Filter */}
            <select
              value={academicYearFilter}
              onChange={(e) => {
                setAcademicYearFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold focus:bg-white focus:outline-hidden"
            >
              <option value="all">All Academic Years</option>
              <option value="2026-27">2026-27</option>
              <option value="2027-28">2027-28</option>
              <option value="2025-26">2025-26</option>
            </select>

            {(search || statusFilter !== "all" || priorityFilter !== "all" || academicYearFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setPriorityFilter("all");
                  setAcademicYearFilter("all");
                  setCurrentPage(1);
                }}
                className="px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 3. Requests Table (Exact 10 Required Columns) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
            <p className="text-xs font-semibold text-slate-600">Loading student counselling requests...</p>
          </div>
        ) : fetchError ? (
          <div className="p-12 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Error Loading Requests</h3>
            <p className="text-xs text-slate-500">{fetchError}</p>
            <button
              onClick={fetchRequests}
              className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold transition"
            >
              Retry
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
              <Headphones className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Counselling Requests Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no student counselling consultation records matching your query.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">1. Request Number</th>
                  <th className="py-3.5 px-4">2. Student Name</th>
                  <th className="py-3.5 px-4">3. Student Email</th>
                  <th className="py-3.5 px-4">4. Academic Year</th>
                  <th className="py-3.5 px-4">5. Admission Level</th>
                  <th className="py-3.5 px-4">6. Preferred Courses</th>
                  <th className="py-3.5 px-4">7. Priority</th>
                  <th className="py-3.5 px-4">8. Status</th>
                  <th className="py-3.5 px-4">Assignment</th>
                  <th className="py-3.5 px-4">9. Created Date</th>
                  <th className="py-3.5 px-4 text-right">10. Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {requests.map((req) => {
                  const statusConf = STATUS_CONFIG[req.status] || STATUS_CONFIG.new;
                  const priorityConf = PRIORITY_CONFIG[req.priority] || PRIORITY_CONFIG.normal;

                  return (
                    <tr key={req._id} className="hover:bg-slate-50/60 transition">
                      {/* 1. Request Number */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900 font-mono">
                        {req.requestNumber}
                      </td>

                      {/* 2. Student Name */}
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {req.student?.name || "Student"}
                      </td>

                      {/* 3. Student Email */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {req.student?.email || "—"}
                      </td>

                      {/* 4. Academic Year */}
                      <td className="py-3.5 px-4 font-semibold text-slate-800 whitespace-nowrap">
                        {req.academicYear}
                      </td>

                      {/* 5. Admission Level */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">
                          {req.admissionLevel}
                        </span>
                      </td>

                      {/* 6. Preferred Courses */}
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="flex flex-wrap gap-1">
                          {req.preferredCourses && req.preferredCourses.length > 0 ? (
                            req.preferredCourses.slice(0, 2).map((c) => (
                              <span
                                key={c._id}
                                className="px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded-md text-[10px] font-semibold border border-purple-100 truncate max-w-[100px]"
                                title={c.name}
                              >
                                {c.code || c.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Any</span>
                          )}
                          {req.preferredCourses && req.preferredCourses.length > 2 && (
                            <span className="text-[10px] text-slate-400 font-bold self-center">
                              +{req.preferredCourses.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 7. Priority */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ${priorityConf.bg}`}>
                          {priorityConf.label}
                        </span>
                      </td>

                      {/* 8. Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusConf.bg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusConf.dot}`}></span>
                          {statusConf.label}
                        </span>
                      </td>

                      {/* Assignment */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {req.activeAssignment ? (
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                              <UserCheck className="w-3 h-3 text-purple-600" />
                              <span className="truncate max-w-[110px]">{req.activeAssignment.counsellor?.name || "Assigned"}</span>
                            </span>
                            {(!hasPermission || hasPermission("counsellingAssignments.reassign")) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAssign(req);
                                }}
                                className="p-1 hover:bg-slate-100 text-slate-500 rounded-md transition cursor-pointer"
                                title="Reassign Counsellor"
                              >
                                <Repeat className="w-3.5 h-3.5 text-amber-600" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                              Unassigned
                            </span>
                            {(!hasPermission || hasPermission("counsellingAssignments.create") || hasPermission("counsellingRequests.updateStatus")) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAssign(req);
                                }}
                                className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-md transition cursor-pointer text-[10px] flex items-center gap-1 border border-emerald-200"
                                title="Assign Counsellor"
                              >
                                <UserPlus className="w-3 h-3" />
                                <span>Assign</span>
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {/* 9. Created Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 text-[11px]">
                        {new Date(req.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* 10. Action */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {req.status === "new" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproveRequest(req);
                              }}
                              disabled={approvingId === req._id}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition border border-emerald-200 cursor-pointer disabled:opacity-50"
                              title="Approve Request"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {!req.activeAssignment && req.status !== "rejected" && req.status !== "closed" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAutoAssign(req);
                              }}
                              disabled={autoAssigningId === req._id}
                              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition border border-indigo-200 cursor-pointer disabled:opacity-50"
                              title="Fair Auto-Assign Counsellor"
                            >
                              <Sparkles className={`w-3.5 h-3.5 ${autoAssigningId === req._id ? "animate-spin" : ""}`} />
                            </button>
                          )}
                          {req.status !== "rejected" && req.status !== "closed" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenReject(req);
                              }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition border border-rose-200 cursor-pointer"
                              title="Reject Request (With Mandatory Reason)"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(req)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition border border-slate-200 cursor-pointer text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalCount > 0 && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 bg-slate-50/50">
            <div>
              Showing <b className="text-slate-900">{(currentPage - 1) * limit + 1}</b> to{" "}
              <b className="text-slate-900">{Math.min(currentPage * limit, totalCount)}</b> of{" "}
              <b className="text-slate-900">{totalCount}</b> counselling requests
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Previous
              </button>
              <span className="font-semibold text-slate-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* SECTION 6: ADMIN – VIEW COMPLETE REQUEST DETAILS MODAL */}
      {/* ======================================================== */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-8 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
                  <Headphones className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-slate-900 font-mono">
                      {selectedRequest.requestNumber}
                    </h2>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_CONFIG[selectedRequest.status]?.bg || ""}`}>
                      {STATUS_CONFIG[selectedRequest.status]?.label || selectedRequest.status}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${PRIORITY_CONFIG[selectedRequest.priority]?.bg || ""}`}>
                      {selectedRequest.priority?.toUpperCase()} PRIORITY
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Created on {new Date(selectedRequest.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRequest(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Separate Clear Sections */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* Quick Update Bar: Status & Priority */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                    Workflow Controls
                  </span>
                  <div className="flex items-center gap-2">
                    {(!hasPermission || hasPermission("counsellingRequests.updateStatus")) && (
                      <button
                        onClick={() => setEditingStatus(!editingStatus)}
                        className="px-2.5 py-1 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                      >
                        {editingStatus ? "Cancel" : "Update Status"}
                      </button>
                    )}
                    {(!hasPermission || hasPermission("counsellingRequests.updatePriority")) && (
                      <button
                        onClick={() => setEditingPriority(!editingPriority)}
                        className="px-2.5 py-1 text-xs font-bold text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition cursor-pointer"
                      >
                        {editingPriority ? "Cancel" : "Update Priority"}
                      </button>
                    )}
                    {(!hasPermission || hasPermission("counsellingRequests.updateStatus")) && (
                      <button
                        onClick={() => handleOpenAssign(selectedRequest)}
                        className="px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition cursor-pointer"
                      >
                        Assign Counsellor
                      </button>
                    )}
                  </div>
                </div>

                {/* Edit Status Form */}
                {editingStatus && (
                  <form onSubmit={handleUpdateStatusSubmit} className="pt-2 border-t border-slate-200/80 space-y-2">
                    <div className="flex items-center gap-2">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-hidden"
                      >
                        <option value="new">new</option>
                        <option value="assigned">assigned</option>
                        <option value="contact_pending">contact_pending</option>
                        <option value="in_progress">in_progress</option>
                        <option value="recommendations_shared">recommendations_shared</option>
                        <option value="converted">converted</option>
                        <option value="closed">closed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Optional remarks / reason..."
                        value={statusRemarks}
                        onChange={(e) => setStatusRemarks(e.target.value)}
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden"
                      />
                      <button
                        type="submit"
                        disabled={statusUpdating}
                        className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold transition hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {statusUpdating ? "Saving..." : "Save Status"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Edit Priority Form */}
                {editingPriority && (
                  <form onSubmit={handleUpdatePrioritySubmit} className="pt-2 border-t border-slate-200/80 flex items-center gap-2">
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-hidden"
                    >
                      <option value="low">low</option>
                      <option value="normal">normal</option>
                      <option value="high">high</option>
                    </select>
                    <button
                      type="submit"
                      disabled={priorityUpdating}
                      className="px-4 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-bold transition hover:bg-purple-700 disabled:opacity-50"
                    >
                      {priorityUpdating ? "Saving..." : "Save Priority"}
                    </button>
                  </form>
                )}
              </div>

              {/* 1. Student Details */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  1. Student Details
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Full Name</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {selectedRequest.student?.name || "Student"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email Address</span>
                    <span className="font-medium text-slate-800 font-mono">
                      {selectedRequest.student?.email || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Phone Number</span>
                    <span className="font-medium text-slate-800">
                      {selectedRequest.student?.phone || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Academic Details */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  2. Academic Details
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Academic Year</span>
                    <span className="font-bold text-indigo-700">{selectedRequest.academicYear}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Admission Level</span>
                    <span className="font-bold text-purple-700">{selectedRequest.admissionLevel}</span>
                  </div>
                </div>
              </div>

              {/* 3. Preferences (Streams, Courses, Locations) */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  3. Student Preferences
                </span>

                <div>
                  <span className="text-slate-400 block text-[11px] mb-1">Preferred Streams:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.preferredStreams?.length > 0 ? (
                      selectedRequest.preferredStreams.map((s) => (
                        <span key={s._id} className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-semibold border border-indigo-100">
                          {s.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">Open to all streams</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px] mb-1">Preferred Courses:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.preferredCourses?.length > 0 ? (
                      selectedRequest.preferredCourses.map((c) => (
                        <span key={c._id} className="px-2.5 py-0.5 bg-purple-50 text-purple-700 rounded-md font-semibold border border-purple-100">
                          {c.name} {c.code ? `(${c.code})` : ""}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">Open to all courses</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px] mb-1">Preferred Locations:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.preferredLocations?.length > 0 ? (
                      selectedRequest.preferredLocations.map((loc, idx) => (
                        <span key={idx} className="px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md font-medium border border-slate-200">
                          {[loc.city, loc.state, loc.country].filter(Boolean).join(", ")}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">All locations in India</span>
                    )}
                  </div>
                </div>
              </div>

              {/* 4. Budget */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  4. Budget Range
                </span>
                <p className="font-bold text-slate-800">
                  ₹{Number(selectedRequest.budget?.min || 0).toLocaleString("en-IN")} — ₹{Number(selectedRequest.budget?.max || 0).toLocaleString("en-IN")}{" "}
                  <span className="text-slate-500 font-normal">({selectedRequest.budget?.currency || "INR"})</span>
                </p>
              </div>

              {/* 5. Entrance Exams */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  5. Entrance Exams Performance
                </span>
                {selectedRequest.entranceExams?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedRequest.entranceExams.map((ex, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-0.5">
                        <div className="font-bold text-slate-900">{ex.exam?.name || "Exam"}</div>
                        <div className="text-slate-600">
                          {ex.score != null && <span>Score: <b className="text-slate-800">{ex.score}</b> </span>}
                          {ex.percentile != null && <span>({ex.percentile}%) </span>}
                          {ex.rank != null && <span className="font-mono font-bold text-indigo-700">AIR #{ex.rank} </span>}
                          {ex.year != null && <span>&bull; {ex.year}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No exam records attached</p>
                )}
              </div>

              {/* 6. Counselling Preferences */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  6. Counselling Preferences
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Counselling Mode</span>
                    <span className="font-bold text-slate-800 capitalize">
                      {COUNSELLING_MODES[selectedRequest.counsellingMode] || selectedRequest.counsellingMode}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Preferred Date</span>
                    <span className="font-bold text-slate-800">
                      {selectedRequest.preferredTime?.date ? new Date(selectedRequest.preferredTime.date).toLocaleString("en-IN") : "Flexible"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Timezone</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {selectedRequest.preferredTime?.timezone || "Asia/Kolkata"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 7. Request Information & Assigned Counsellor */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  7. Request Information & Audit
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Request Number</span>
                    <span className="font-mono font-bold text-slate-900">{selectedRequest.requestNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Status</span>
                    <span className="font-bold text-slate-800 capitalize">{selectedRequest.status}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Priority</span>
                    <span className="font-bold text-slate-800 capitalize">{selectedRequest.priority}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Source</span>
                    <span className="font-bold text-slate-800 capitalize">{selectedRequest.source}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-slate-500 text-[11px]">
                  <div>Created: {new Date(selectedRequest.createdAt).toLocaleString("en-IN")}</div>
                  <div>Updated: {new Date(selectedRequest.updatedAt).toLocaleString("en-IN")}</div>
                </div>

                {selectedRequest.closedAt && (
                  <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
                    <b>Closed At:</b> {new Date(selectedRequest.closedAt).toLocaleString("en-IN")}
                  </div>
                )}
                {selectedRequest.cancellationReason && (
                  <div className="p-2 bg-rose-50 text-rose-800 rounded-lg border border-rose-200">
                    <b>Remarks / Reason:</b> {selectedRequest.cancellationReason}
                  </div>
                )}
              </div>

              {/* Active Counsellor Assignment Card */}
              {selectedRequest.activeAssignment && (
                <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-1">
                  <span className="font-bold text-purple-700 uppercase tracking-wider text-[10px] block">
                    Assigned Admissions Counsellor
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {selectedRequest.activeAssignment.counsellor?.name}
                      </div>
                      <div className="text-slate-600">
                        {selectedRequest.activeAssignment.counsellor?.email} {selectedRequest.activeAssignment.counsellor?.phone ? `• ${selectedRequest.activeAssignment.counsellor.phone}` : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded-md font-bold uppercase text-[10px]">
                        {selectedRequest.activeAssignment.assignmentType}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. Counselling Notes & Advisory History */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                      8. Counselling Notes & Guidance Records ({requestNotes.length})
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Direct counsellor advisory timeline
                  </span>
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddRequestNote} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-700">Add Confidential or Student Note</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={newNoteCategory}
                        onChange={(e) => setNewNoteCategory(e.target.value)}
                        className="p-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold text-[11px]"
                      >
                        <option value="academic">Academic Guidance</option>
                        <option value="budget">Budget & Fees</option>
                        <option value="preferences">Preferences</option>
                        <option value="follow_up">Follow-Up</option>
                        <option value="general">General</option>
                      </select>

                      <select
                        value={newNoteVisibility}
                        onChange={(e) => setNewNoteVisibility(e.target.value)}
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
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Enter observation, counseling advice, or verified merit guidance..."
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-400 font-mono">
                      {newNoteContent.length} / 10,000 chars
                    </span>
                    <button
                      type="submit"
                      disabled={addingNote || !newNoteContent.trim()}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
                    >
                      {addingNote ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                      <span>Post Note</span>
                    </button>
                  </div>
                </form>

                {/* Notes List */}
                {requestNotesLoading ? (
                  <div className="py-4 text-center text-slate-400 text-xs">
                    <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-1 text-indigo-500" />
                    <span>Loading notes...</span>
                  </div>
                ) : requestNotes.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px] py-2 text-center">
                    No counselling notes recorded yet for this candidate request.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto">
                    {requestNotes.map((n) => {
                      const isInternal = n.visibility === "internal";
                      return (
                        <div
                          key={n._id}
                          className={`p-3 rounded-xl border text-xs ${
                            isInternal ? "bg-amber-50/40 border-amber-200/80" : "bg-slate-50 border-slate-200"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900">{n.author?.name || "Admissions Desk"}</span>
                              <span className="text-[10px] text-slate-400 capitalize">({n.author?.role || "Staff"})</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                • {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded text-[9px] font-bold uppercase">
                                {n.category}
                              </span>
                              {isInternal ? (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded text-[9px] font-bold">
                                  <Lock className="w-2.5 h-2.5" />
                                  <span>Internal</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded text-[9px] font-bold">
                                  <Globe className="w-2.5 h-2.5" />
                                  <span>Student Visible</span>
                                </span>
                              )}
                              <button
                                disabled={deletingNoteId === n._id}
                                onClick={() => handleDeleteRequestNote(n._id)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer transition disabled:opacity-50"
                                title="Delete note"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{n.content}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50">
              <div className="flex flex-wrap items-center gap-2">
                {selectedRequest.status === "new" && (
                  <button
                    type="button"
                    onClick={() => handleApproveRequest(selectedRequest)}
                    disabled={approvingId === selectedRequest._id}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Request</span>
                  </button>
                )}
                {!selectedRequest.activeAssignment && selectedRequest.status !== "rejected" && selectedRequest.status !== "closed" && (
                  <button
                    type="button"
                    onClick={() => handleAutoAssign(selectedRequest)}
                    disabled={autoAssigningId === selectedRequest._id}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${autoAssigningId === selectedRequest._id ? "animate-spin" : ""}`} />
                    <span>Auto-Assign</span>
                  </button>
                )}
                {((selectedRequest.activeAssignment && (!hasPermission || hasPermission("counsellingAssignments.reassign") || hasPermission("counsellingRequests.updateStatus"))) ||
                  (!selectedRequest.activeAssignment && (!hasPermission || hasPermission("counsellingAssignments.create") || hasPermission("counsellingRequests.updateStatus")))) && (
                  <button
                    onClick={() => handleOpenAssign(selectedRequest)}
                    className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{selectedRequest.activeAssignment ? "Reassign" : "Manual Assign"}</span>
                  </button>
                )}
                {selectedRequest.status !== "rejected" && selectedRequest.status !== "closed" && (
                  <button
                    type="button"
                    onClick={() => handleOpenReject(selectedRequest)}
                    className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                )}
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ASSIGN / REASSIGN COUNSELLOR */}
      {/* ======================================================== */}
      {assignModalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <UserPlus className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {assignModalRequest.activeAssignment ? "Reassign Counsellor" : "Assign Counsellor"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Request #{assignModalRequest.requestNumber} &bull; {assignModalRequest.student?.name}
                  </p>
                </div>
              </div>
              <button onClick={() => setAssignModalRequest(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Select Counsellor *
                </label>
                <select
                  required
                  value={assignForm.counsellorId}
                  onChange={(e) => setAssignForm({ ...assignForm, counsellorId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden"
                >
                  <option value="">-- Choose Counsellor --</option>
                  {counsellors.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.email}) - {c.role}
                    </option>
                  ))}
                </select>
              </div>

              {assignModalRequest.activeAssignment && (
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                    Reassignment Reason
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Candidate requested specific stream guidance"
                    value={assignForm.reassignmentReason}
                    onChange={(e) => setAssignForm({ ...assignForm, reassignmentReason: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalRequest(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition disabled:opacity-50"
                >
                  {assignSubmitting ? "Saving..." : "Confirm Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ======================================================== */}
      {/* MODAL: MANDATORY REJECTION REASON */}
      {/* ======================================================== */}
      {rejectModalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                  <XCircle className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Reject Request</h3>
                  <p className="text-xs text-slate-500 font-mono">
                    #{rejectModalRequest.requestNumber} &bull; {rejectModalRequest.student?.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectModalRequest(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Reason for Rejection <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="State the clear, administrative reason for rejecting this counselling request..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-indigo-500 text-slate-800"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  A rejection reason is mandatory and will be logged for audit and transparent student notification.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectModalRequest(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rejectSubmitting || !rejectReason.trim()}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{rejectSubmitting ? "Rejecting..." : "Confirm Rejection"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
