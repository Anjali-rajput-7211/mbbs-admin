import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  GraduationCap,
  Building2,
  BookOpen,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Layers,
  Sparkles,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Award,
  Check,
  Stethoscope,
  Users,
  ShieldCheck,
  Info,
  HelpCircle,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function CollegeCoursesTab({ hasPermission }) {
  // 1. Permission checks
  const canView = hasPermission ? hasPermission("collegeCourses.view") || hasPermission("courses.view") : true;
  const canCreate = hasPermission ? hasPermission("collegeCourses.create") || hasPermission("courses.create") : true;
  const canEdit = hasPermission ? hasPermission("collegeCourses.edit") || hasPermission("courses.edit") : true;
  const canDelete = hasPermission ? hasPermission("collegeCourses.delete") || hasPermission("courses.delete") : true;

  // 2. Data States
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    totalMappings: 0,
    activeMappings: 0,
    inactiveMappings: 0,
    openAdmissions: 0,
    closedAdmissions: 0,
    collegesOfferingMBBS: 0,
    collegesOfferingBDS: 0,
    totalSeatsConfigured: 0,
    totalAvailableSeats: 0,
  });
  const [loading, setLoading] = useState(true);

  // Master Reference Catalogs
  const [collegesList, setCollegesList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [streamsList, setStreamsList] = useState([]);
  const [specializationsList, setSpecializationsList] = useState([]);

  // 3. Filters & Pagination States
  const [search, setSearch] = useState("");
  const [filterCollege, setFilterCollege] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  const [filterStream, setFilterStream] = useState("");
  const [filterMode, setFilterMode] = useState("");
  const [filterAdmission, setFilterAdmission] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1 });

  // 4. Modals State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // Modal in-form search for college
  const [collegeSearchQuery, setCollegeSearchQuery] = useState("");

  // 5. Form State
  const initialForm = {
    college: "",
    course: "",
    stream: "",
    specialization: "",
    duration: 5.5,
    totalSeats: 150,
    availableSeats: 150,
    mode: "offline",
    admissionOpen: true,
    applicationDeadline: "",
    status: "active",
  };
  const [formData, setFormData] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // 6. Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch reference catalogs once
  const fetchCatalogs = async () => {
    try {
      const [colRes, crsRes, stRes, specRes] = await Promise.all([
        axios.get(`${API}/getAllColleges`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
        axios.get(`${API}/getAllCourses`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
        axios.get(`${API}/getAllStreams`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
        axios.get(`${API}/getAllSpecializations`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
      ]);

      if (colRes.data?.data) {
        setCollegesList(colRes.data.data.filter((c) => !c.isDeleted && c.status !== "inactive"));
      }
      if (crsRes.data?.data) {
        setCoursesList(crsRes.data.data.filter((c) => !c.isDeleted && c.status !== "inactive"));
      }
      if (stRes.data?.data) {
        setStreamsList(stRes.data.data.filter((s) => !s.isDeleted && s.status !== "inactive"));
      }
      if (specRes.data?.data) {
        setSpecializationsList(specRes.data.data.filter((sp) => !sp.isDeleted && sp.status !== "inactive"));
      }
    } catch (err) {
      console.error("Failed to load catalogs:", err);
    }
  };

  // Fetch table data with search & filters
  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("limit", limit);
      if (search.trim()) params.append("search", search.trim());
      if (filterCollege) params.append("college", filterCollege);
      if (filterCourse) params.append("course", filterCourse);
      if (filterStream) params.append("stream", filterStream);
      if (filterMode) params.append("mode", filterMode);
      if (filterAdmission) params.append("admissionOpen", filterAdmission);
      if (filterStatus) params.append("status", filterStatus);

      const res = await axios.get(`${API}/api/admin/college-courses?${params.toString()}`, getAuthHeaders());
      if (res.data?.success) {
        setItems(res.data.data || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error("Fetch college courses error:", err);
      showToast(err.response?.data?.message || "Failed to load college course records", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogs();
  }, []);

  useEffect(() => {
    fetchData();
  }, [page, limit, filterCollege, filterCourse, filterStream, filterMode, filterAdmission, filterStatus]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchData();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Filtered colleges in modal search
  const filteredModalColleges = useMemo(() => {
    if (!collegeSearchQuery.trim()) return collegesList;
    const q = collegeSearchQuery.toLowerCase().trim();
    return collegesList.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.location?.city?.toLowerCase().includes(q) ||
        c.location?.state?.toLowerCase().includes(q) ||
        c.collegeType?.toLowerCase().includes(q)
    );
  }, [collegesList, collegeSearchQuery]);

  // Dynamic specializations for selected course in modal
  const availableSpecializations = useMemo(() => {
    if (!formData.course) return [];
    return specializationsList.filter((s) => {
      const cId = s.course?._id || s.course;
      return String(cId) === String(formData.course);
    });
  }, [formData.course, specializationsList]);

  // Handle Course Change: auto-set stream and default duration
  const handleCourseChange = (courseId) => {
    const selectedCourse = coursesList.find((c) => String(c._id) === String(courseId));
    let derivedDuration = 5.5;
    if (selectedCourse?.duration?.value) {
      derivedDuration = Number(selectedCourse.duration.value);
    } else if (typeof selectedCourse?.duration === "number") {
      derivedDuration = selectedCourse.duration;
    }

    const courseStreamId = selectedCourse?.stream?._id || selectedCourse?.stream || "";

    setFormData((prev) => ({
      ...prev,
      course: courseId,
      stream: courseStreamId ? String(courseStreamId) : prev.stream,
      specialization: "", // Reset specialization when course changes
      duration: derivedDuration,
    }));
  };

  // Dynamic Seat Change & Real-Time Validation
  const handleSeatChange = (field, val) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: val };
      const tot = field === "totalSeats" ? Number(val) : Number(prev.totalSeats);
      const avail = field === "availableSeats" ? Number(val) : Number(prev.availableSeats);
      setFormErrors((prevErr) => {
        const nextErr = { ...prevErr };
        if (!isNaN(tot) && !isNaN(avail) && avail > tot) {
          nextErr.availableSeats = `Available seats (${avail}) cannot exceed total intake (${tot})`;
        } else {
          delete nextErr.availableSeats;
        }
        return nextErr;
      });
      return updated;
    });
  };

  // Form Validation
  const validateForm = () => {
    const errors = {};
    if (!formData.college) errors.college = "Please select a medical college";
    if (!formData.course) errors.course = "Please select a course / degree";
    if (formData.duration === "" || Number(formData.duration) <= 0) {
      errors.duration = "Duration must be greater than 0";
    }
    if (formData.totalSeats === "" || Number(formData.totalSeats) < 0) {
      errors.totalSeats = "Total seats must be a valid non-negative number";
    }
    if (formData.availableSeats === "" || Number(formData.availableSeats) < 0) {
      errors.availableSeats = "Available seats must be a valid non-negative number";
    }
    if (Number(formData.availableSeats) > Number(formData.totalSeats)) {
      errors.availableSeats = `Available seats (${formData.availableSeats}) cannot exceed total intake (${formData.totalSeats})`;
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData(initialForm);
    setFormErrors({});
    setCollegeSearchQuery("");
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      college: item.college?._id || item.college || "",
      course: item.course?._id || item.course || "",
      stream: item.stream?._id || item.stream || item.course?.stream?._id || item.course?.stream || "",
      specialization: item.specialization?._id || item.specialization || "",
      duration: item.duration ?? 5.5,
      totalSeats: item.totalSeats ?? 0,
      availableSeats: item.availableSeats ?? 0,
      mode: item.mode || "offline",
      admissionOpen: Boolean(item.admissionOpen),
      applicationDeadline: item.applicationDeadline
        ? new Date(item.applicationDeadline).toISOString().split("T")[0]
        : "",
      status: item.status || "active",
    });
    setFormErrors({});
    setCollegeSearchQuery("");
    setIsEditModalOpen(true);
  };

  // Open View Details Modal
  const handleOpenView = (item) => {
    setSelectedItem(item);
    setIsViewModalOpen(true);
  };

  // Open Delete Modal
  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setIsDeleteModalOpen(true);
  };

  // Submit Create
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const payload = {
        college: formData.college,
        course: formData.course,
        stream: formData.stream || null,
        specialization: formData.specialization || null,
        duration: Number(formData.duration),
        totalSeats: Number(formData.totalSeats),
        availableSeats: Number(formData.availableSeats),
        mode: formData.mode,
        admissionOpen: Boolean(formData.admissionOpen),
        applicationDeadline: formData.applicationDeadline || null,
        status: formData.status,
      };

      const res = await axios.post(`${API}/api/admin/college-courses`, payload, getAuthHeaders());
      if (res.data?.success) {
        showToast("College course mapping created successfully", "success");
        setIsAddModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error("Create mapping error:", err);
      showToast(err.response?.data?.message || "Failed to create college course mapping", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Update
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const payload = {
        stream: formData.stream || null,
        specialization: formData.specialization || null,
        duration: Number(formData.duration),
        totalSeats: Number(formData.totalSeats),
        availableSeats: Number(formData.availableSeats),
        mode: formData.mode,
        admissionOpen: Boolean(formData.admissionOpen),
        applicationDeadline: formData.applicationDeadline || null,
        status: formData.status,
      };

      const res = await axios.put(`${API}/api/admin/college-courses/${selectedItem._id}`, payload, getAuthHeaders());
      if (res.data?.success) {
        showToast("College course updated successfully", "success");
        setIsEditModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error("Update mapping error:", err);
      showToast(err.response?.data?.message || "Failed to update college course", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Status Toggle
  const handleToggleStatus = async (item) => {
    if (!canEdit) {
      showToast("You do not have permission to change status", "error");
      return;
    }
    try {
      const res = await axios.patch(`${API}/api/admin/college-courses/${item._id}/status`, {}, getAuthHeaders());
      if (res.data?.success) {
        showToast(`Status changed to ${res.data.data?.status}`, "success");
        fetchData();
      }
    } catch (err) {
      console.error("Toggle status error:", err);
      showToast(err.response?.data?.message || "Failed to toggle status", "error");
    }
  };

  // Submit Soft Delete
  const handleDelete = async () => {
    try {
      setSubmitting(true);
      const res = await axios.delete(`${API}/api/admin/college-courses/${selectedItem._id}`, getAuthHeaders());
      if (res.data?.success) {
        showToast("College course mapping removed successfully", "success");
        setIsDeleteModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error("Delete mapping error:", err);
      showToast(err.response?.data?.message || "Failed to delete college course", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearch("");
    setFilterCollege("");
    setFilterCourse("");
    setFilterStream("");
    setFilterMode("");
    setFilterAdmission("");
    setFilterStatus("");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(filterCollege) ||
    Boolean(filterCourse) ||
    Boolean(filterStream) ||
    Boolean(filterMode) ||
    Boolean(filterAdmission) ||
    Boolean(filterStatus);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-xs font-bold border animate-in fade-in slide-in-from-top-4 duration-200 ${
            toast.type === "error"
              ? "bg-rose-900/90 text-rose-100 border-rose-700"
              : "bg-emerald-900/90 text-emerald-100 border-emerald-700"
          }`}
        >
          {toast.type === "error" ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
            <span>Academic Management &bull; Course Offerings</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            College Course Management
          </h2>
          <p className="text-xs text-slate-400">
            Configure MBBS, BDS, and specialized degrees offered across medical institutions with intake seats and admission states.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchData}
            title="Refresh Data"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
          </button>

          {canCreate && (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Map College Course</span>
            </button>
          )}
        </div>
      </div>

      {/* Real MongoDB KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Mappings</span>
          <div className="text-2xl font-black text-white font-mono">{stats.totalMappings}</div>
          <span className="text-[10px] text-indigo-400 font-semibold">{stats.activeMappings} active &bull; {stats.inactiveMappings} inactive</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">MBBS Colleges</span>
          <div className="text-2xl font-black text-indigo-400 font-mono">{stats.collegesOfferingMBBS}</div>
          <span className="text-[10px] text-slate-400">Institutes offering MBBS</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">BDS Colleges</span>
          <div className="text-2xl font-black text-purple-400 font-mono">{stats.collegesOfferingBDS}</div>
          <span className="text-[10px] text-slate-400">Institutes offering BDS</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Admissions Open</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">{stats.openAdmissions}</div>
          <span className="text-[10px] text-slate-400">{stats.closedAdmissions} closed cycles</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Configured Seats</span>
          <div className="text-2xl font-black text-white font-mono">{stats.totalSeatsConfigured.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Total intake capacity</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Available Seats</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">{stats.totalAvailableSeats.toLocaleString()}</div>
          <span className="text-[10px] text-emerald-400/80 font-semibold">Vacant allotment seats</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by college, course, stream, or specialization..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          {/* College Filter */}
          <div>
            <select
              value={filterCollege}
              onChange={(e) => {
                setFilterCollege(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="">All Colleges</option>
              {collegesList.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Course Filter */}
          <div>
            <select
              value={filterCourse}
              onChange={(e) => {
                setFilterCourse(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="">All Courses</option>
              {coursesList.map((cr) => (
                <option key={cr._id} value={cr._id}>
                  {cr.name} {cr.code ? `(${cr.code})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Mode Filter */}
          <div>
            <select
              value={filterMode}
              onChange={(e) => {
                setFilterMode(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="">All Modes</option>
              <option value="offline">Offline / On-Campus</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>

          {/* Admission & Status Quick Filters */}
          <div className="flex gap-2">
            <select
              value={filterAdmission}
              onChange={(e) => {
                setFilterAdmission(e.target.value);
                setPage(1);
              }}
              className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2.5 text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="">Admissions</option>
              <option value="true">Open</option>
              <option value="false">Closed</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setPage(1);
              }}
              className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2.5 text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Active Filter Clear Tags */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
            <span>Filtered results active</span>
            <button
              onClick={handleResetFilters}
              className="px-2.5 py-1 rounded-md bg-slate-800 text-rose-400 hover:bg-rose-950/40 text-[11px] font-bold cursor-pointer transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Medical College</th>
                <th className="py-3.5 px-4">Offered Course</th>
                <th className="py-3.5 px-4">Stream / Specialization</th>
                <th className="py-3.5 px-4">Mode / Duration</th>
                <th className="py-3.5 px-4 text-center">Seat Matrix (Avail / Total)</th>
                <th className="py-3.5 px-4 text-center">Admission</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-semibold">Loading college courses...</span>
                    </div>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-500">
                    <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">No college course mappings found</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {hasActiveFilters ? "Try clearing your filters or search terms." : "Click '+ Map College Course' to configure your first course offering."}
                    </p>
                  </td>
                </tr>
              ) : (
                items.map((row) => {
                  const totalSeats = Number(row.totalSeats) || 0;
                  const availableSeats = Number(row.availableSeats) || 0;
                  const fillPercentage = totalSeats > 0 ? Math.round(((totalSeats - availableSeats) / totalSeats) * 100) : 0;

                  return (
                    <tr key={row._id} className="hover:bg-slate-800/40 transition">
                      {/* College Column */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400 font-bold text-xs shrink-0 overflow-hidden">
                            {row.college?.logo ? (
                              <img src={row.college.logo} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Building2 className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-white block truncate max-w-[200px]">
                              {row.college?.name || "Unknown College"}
                            </span>
                            <span className="text-[10px] text-slate-500 block truncate">
                              {row.college?.location?.city ? `${row.college.location.city}, ` : ""}{row.college?.location?.state || row.college?.ownership || "Medical Institute"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Course Column */}
                      <td className="py-3.5 px-4">
                        <div className="min-w-0">
                          <span className="font-bold text-indigo-300 block truncate">
                            {row.course?.name || "Unknown Course"}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {row.course?.code ? `Code: ${row.course.code}` : "Degree Course"}
                          </span>
                        </div>
                      </td>

                      {/* Stream / Specialization Column */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {row.stream?.name && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm bg-slate-800 text-slate-300 text-[10px] font-medium truncate max-w-[150px] block">
                              {row.stream.shortName || row.stream.name}
                            </span>
                          )}
                          {row.specialization?.name ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-950/50 text-purple-300 border border-purple-800/50 text-[11px] font-medium">
                              {row.specialization.name}
                            </span>
                          ) : (
                            <span className="text-slate-500 text-[11px] italic">General / Core</span>
                          )}
                        </div>
                      </td>

                      {/* Mode / Duration */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <span className="capitalize font-semibold text-slate-200 block text-[11px]">
                            {row.mode || "offline"}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {row.duration ? `${row.duration} Years` : "—"}
                          </span>
                        </div>
                      </td>

                      {/* Seat Matrix */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <div className="flex items-center gap-1 font-mono text-xs">
                            <span className="font-extrabold text-emerald-400">{availableSeats}</span>
                            <span className="text-slate-500">/</span>
                            <span className="font-bold text-slate-300">{totalSeats}</span>
                          </div>
                          {totalSeats > 0 && (
                            <div className="w-20 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  fillPercentage >= 90
                                    ? "bg-rose-500"
                                    : fillPercentage >= 70
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                }`}
                                style={{ width: `${Math.min(fillPercentage, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Admission Open Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {row.admissionOpen ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Open
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 text-[10px] font-bold">
                            Closed
                          </span>
                        )}
                      </td>

                      {/* Status Toggle Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(row)}
                          disabled={!canEdit}
                          title={canEdit ? "Click to toggle status" : "Status"}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                            canEdit ? "cursor-pointer hover:opacity-80" : "cursor-default"
                          } ${
                            row.status === "active"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${row.status === "active" ? "bg-emerald-400" : "bg-rose-400"}`} />
                          <span className="capitalize">{row.status || "active"}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenView(row)}
                            title="View Details"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {canEdit && (
                            <button
                              onClick={() => handleOpenEdit(row)}
                              title="Edit Record"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-900/40 text-slate-300 hover:text-indigo-300 transition cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {canDelete && (
                            <button
                              onClick={() => handleOpenDelete(row)}
                              title="Delete Record"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-300 hover:text-rose-300 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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

        {/* Pagination Bar */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            Showing <strong className="text-white">{items.length}</strong> of{" "}
            <strong className="text-white">{pagination.totalRecords}</strong> mapped offerings
          </span>

          <div className="flex items-center gap-2">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-hidden"
            >
              <option value="10">10 per page</option>
              <option value="25">25 per page</option>
              <option value="50">50 per page</option>
            </select>

            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-mono text-xs text-white">
                {page} / {pagination.totalPages || 1}
              </span>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* ADD / EDIT MAP COLLEGE COURSE MODAL (MULTI-SECTION) */}
      {/* ======================================================== */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-hidden">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl max-w-3xl w-full shadow-2xl flex flex-col h-[90vh] max-h-[760px] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header (Fixed at top) */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 shrink-0 bg-slate-900/95">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {isAddModalOpen ? "Map College Course Offering" : "Edit College Course Offering"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Connect an institution with curriculum parameters, seat matrix, and admission cycle.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Multi-Section Form (Scrollable) */}
            <form id="collegeCourseModalForm" onSubmit={isAddModalOpen ? handleCreate : handleUpdate} className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5">
              {/* SECTION 1: COLLEGE INFORMATION */}
              <div className="space-y-3 p-4 bg-slate-950/70 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>1. Medical College Selection</span>
                </div>

                {isAddModalOpen && collegesList.length > 5 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={collegeSearchQuery}
                      onChange={(e) => setCollegeSearchQuery(e.target.value)}
                      placeholder="Filter colleges list by name or city..."
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Medical College <span className="text-rose-500">*</span>
                  </label>
                  <select
                    disabled={isEditModalOpen}
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer disabled:opacity-60"
                  >
                    <option value="">-- Choose Medical College ({filteredModalColleges.length} Available) --</option>
                    {filteredModalColleges.map((col) => (
                      <option key={col._id} value={col._id}>
                        {col.name} {col.location?.city ? `(${col.location.city}, ${col.location?.state || ""})` : ""}
                      </option>
                    ))}
                  </select>
                  {formErrors.college && <p className="text-rose-400 text-[11px] mt-1 font-semibold">{formErrors.college}</p>}
                </div>
              </div>

              {/* SECTION 2 & 3: COURSE, STREAM & SPECIALIZATION */}
              <div className="space-y-4 p-4 bg-slate-950/70 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  <span>2. Curriculum, Stream & Specialization</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Course Dropdown */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Course / Degree <span className="text-rose-500">*</span>
                    </label>
                    <select
                      disabled={isEditModalOpen}
                      value={formData.course}
                      onChange={(e) => handleCourseChange(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer disabled:opacity-60"
                    >
                      <option value="">-- Choose Course --</option>
                      {coursesList.map((crs) => (
                        <option key={crs._id} value={crs._id}>
                          {crs.name} {crs.code ? `(${crs.code})` : ""} {crs.degreeLevel ? `• ${crs.degreeLevel}` : ""}
                        </option>
                      ))}
                    </select>
                    {formErrors.course && <p className="text-rose-400 text-[11px] mt-1 font-semibold">{formErrors.course}</p>}
                  </div>

                  {/* Stream Dropdown */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Academic Stream <span className="text-slate-500">(Auto-linked or Optional)</span>
                    </label>
                    <select
                      value={formData.stream}
                      onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer"
                    >
                      <option value="">None / General Medical Stream</option>
                      {streamsList.map((st) => (
                        <option key={st._id} value={st._id}>
                          {st.name} {st.shortName ? `(${st.shortName})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Specialization Dropdown */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Medical Specialization <span className="text-slate-500">(Optional)</span>
                    </label>
                    {availableSpecializations.length > 0 && (
                      <span className="text-[10px] text-indigo-400 font-medium">
                        {availableSpecializations.length} specializations available for selected course
                      </span>
                    )}
                  </div>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer"
                  >
                    <option value="">General / Core (No Specialization)</option>
                    {availableSpecializations.map((spec) => (
                      <option key={spec._id} value={spec._id}>
                        {spec.name} {spec.code ? `(${spec.code})` : ""}
                      </option>
                    ))}
                  </select>
                  {availableSpecializations.length === 0 && formData.course && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      No course-specific specializations configured for this course. Mapped as core degree.
                    </p>
                  )}
                </div>
              </div>

              {/* SECTION 4: MODE & DURATION */}
              <div className="space-y-3 p-4 bg-slate-950/70 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <Clock className="w-4 h-4" />
                  <span>3. Instruction Mode & Course Duration</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Course Duration (Years) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g. 5.5"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden font-mono"
                    />
                    {formErrors.duration && <p className="text-rose-400 text-[11px] mt-1 font-semibold">{formErrors.duration}</p>}
                    <span className="text-[10px] text-slate-500 mt-0.5 block">Standard MBBS is 5.5 yrs; MD/MS is 3 yrs.</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Instruction Mode <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.mode}
                      onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer"
                    >
                      <option value="offline">Offline / On-Campus Hospital & Lecture</option>
                      <option value="online">Online / Tele-learning</option>
                      <option value="hybrid">Hybrid (Classroom + Clinical Rotations)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 5: SEAT MATRIX */}
              <div className="space-y-3 p-4 bg-slate-950/70 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                    <Users className="w-4 h-4" />
                    <span>4. Seat Capacity & Availability</span>
                  </div>
                  {Number(formData.totalSeats) > 0 && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      Allotted: {Math.max(0, Number(formData.totalSeats) - Number(formData.availableSeats))} / {formData.totalSeats} seats
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Total Intake Seats <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.totalSeats}
                      onChange={(e) => handleSeatChange("totalSeats", e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-hidden"
                    />
                    {formErrors.totalSeats && <p className="text-rose-400 text-[11px] mt-1 font-semibold">{formErrors.totalSeats}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Available Allotment Seats <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.availableSeats}
                      onChange={(e) => handleSeatChange("availableSeats", e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-hidden"
                    />
                    {formErrors.availableSeats && <p className="text-rose-400 text-[11px] mt-1 font-semibold">{formErrors.availableSeats}</p>}
                  </div>
                </div>
              </div>

              {/* SECTION 6 & 7: ADMISSION CYCLE & RECORD STATUS */}
              <div className="space-y-3 p-4 bg-slate-950/70 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <Calendar className="w-4 h-4" />
                  <span>5. Admission Cycle & Publication Status</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Application Deadline <span className="text-slate-500">(Optional)</span>
                    </label>
                    <input
                      type="date"
                      value={formData.applicationDeadline}
                      onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Record Status <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-hidden cursor-pointer"
                    >
                      <option value="active">Active (Visible in Medical College Explorer & Choices)</option>
                      <option value="inactive">Inactive (Hidden from Students)</option>
                    </select>
                  </div>
                </div>

                {/* Admission Open Toggle */}
                <div className="flex items-center gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <input
                    type="checkbox"
                    id="admissionOpenToggle"
                    checked={formData.admissionOpen}
                    onChange={(e) => setFormData({ ...formData, admissionOpen: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-0 bg-slate-950 border-slate-700 cursor-pointer"
                  />
                  <label htmlFor="admissionOpenToggle" className="text-xs text-slate-200 font-medium cursor-pointer">
                    Accepting Admissions Now (Candidates can select and file choices for this course offering)
                  </label>
                </div>
              </div>
            </form>

            {/* Modal Sticky Footer (Always Visible Outside Form) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-slate-800 bg-slate-950/95 shrink-0">
              <div className="text-xs w-full sm:w-auto">
                {Number(formData.availableSeats) > Number(formData.totalSeats) ? (
                  <span className="flex items-center gap-1.5 text-rose-400 font-semibold bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Available seats ({formData.availableSeats}) cannot exceed total intake ({formData.totalSeats})
                  </span>
                ) : !formData.college || !formData.course ? (
                  <span className="text-slate-400">
                    Required fields marked with <span className="text-rose-400">*</span> are mandatory
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Ready to save offering
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  form="collegeCourseModalForm"
                  type="submit"
                  disabled={
                    submitting ||
                    !formData.college ||
                    !formData.course ||
                    Number(formData.availableSeats) > Number(formData.totalSeats)
                  }
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : isAddModalOpen ? (
                    "Create Mapping"
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VIEW DETAILS MODAL */}
      {/* ======================================================== */}
      {isViewModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Course Offering Details</h3>
                  <p className="text-xs text-slate-400 font-mono">ID: {selectedItem._id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsViewModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* College Card */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500">Institution</span>
                <p className="text-sm font-bold text-white">{selectedItem.college?.name}</p>
                <p className="text-slate-400">{selectedItem.college?.location?.city}, {selectedItem.college?.location?.state}</p>
              </div>

              {/* Course & Specialization Card */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Degree Course</span>
                  <p className="font-bold text-indigo-300">{selectedItem.course?.name}</p>
                  <p className="text-slate-500 font-mono">{selectedItem.course?.code || "No code"}</p>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Specialization</span>
                  <p className="font-bold text-purple-300">
                    {selectedItem.specialization?.name || "General / Core"}
                  </p>
                  {selectedItem.stream?.name && (
                    <p className="text-slate-500 font-medium">{selectedItem.stream?.shortName || selectedItem.stream?.name}</p>
                  )}
                </div>
              </div>

              {/* Seat Matrix */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Seats</span>
                  <span className="text-lg font-black text-white font-mono">{selectedItem.totalSeats}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Available</span>
                  <span className="text-lg font-black text-emerald-400 font-mono">{selectedItem.availableSeats}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Duration</span>
                  <span className="text-lg font-black text-white font-mono">{selectedItem.duration} Yrs</span>
                </div>
              </div>

              {/* Admission Info */}
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Admission Open Status:</span>
                  <span className={`font-bold ${selectedItem.admissionOpen ? "text-emerald-400" : "text-slate-400"}`}>
                    {selectedItem.admissionOpen ? "Accepting Applications" : "Admissions Closed"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Application Deadline:</span>
                  <span className="font-mono text-slate-300">
                    {selectedItem.applicationDeadline
                      ? new Date(selectedItem.applicationDeadline).toLocaleDateString()
                      : "Open / Ongoing"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Instruction Mode:</span>
                  <span className="capitalize font-semibold text-white">{selectedItem.mode || "offline"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Record Status:</span>
                  <span className="capitalize font-bold text-indigo-400">{selectedItem.status}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsViewModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ======================================================== */}
      {isDeleteModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-600/20 text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Remove Course Offering?</h4>
                <p className="text-xs text-slate-400">This action will soft-delete the course offering mapping.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
              <p className="text-slate-300 font-semibold">
                College: <span className="text-white">{selectedItem.college?.name}</span>
              </p>
              <p className="text-slate-300 font-semibold">
                Course: <span className="text-indigo-400">{selectedItem.course?.name}</span>
              </p>
            </div>

            <p className="text-xs text-slate-400">
              The record will be archived and will no longer appear in student choice filling or public explorer.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition cursor-pointer"
              >
                {submitting ? "Removing..." : "Confirm Removal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
