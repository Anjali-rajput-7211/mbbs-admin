import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import {
  Mail,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  Calendar,
  Sparkles,
  Copy,
  Send,
  Eye,
  RefreshCw,
  Tag,
  Info,
  Check,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import CKEditorComponent from "./CKEditorComponent";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Approved standard placeholders for MBBS Counselling templates
const SYSTEM_PLACEHOLDERS = [
  { tag: "{{studentName}}", label: "Student Name", desc: "Full candidate name" },
  { tag: "{{studentEmail}}", label: "Student Email", desc: "Candidate email address" },
  { tag: "{{applicationId}}", label: "Application ID", desc: "e.g. APP-2026-98765" },
  { tag: "{{applicationStatus}}", label: "Application Status", desc: "e.g. Submitted, Under Review, Approved" },
  { tag: "{{universityName}}", label: "University Name", desc: "Affiliated university" },
  { tag: "{{collegeName}}", label: "College Name", desc: "Allotted/Applied medical college" },
  { tag: "{{courseName}}", label: "Course Name", desc: "e.g. MBBS, BDS, MD" },
  { tag: "{{counsellingRound}}", label: "Counselling Round", desc: "e.g. Round 1, Mop-Up" },
  { tag: "{{allotmentStatus}}", label: "Allotment Status", desc: "e.g. Allotted, Provisional, Pending" },
  { tag: "{{verificationLink}}", label: "Verification Link", desc: "Action or verification URL" },
  { tag: "{{supportEmail}}", label: "Support Email", desc: "Official helpline email" },
];

// Predefined system template presets for 1-click loading
const TEMPLATE_PRESETS = [
  {
    title: "Student Registration Confirmation",
    subject: "Welcome to Central MBBS Counselling Portal 2026",
    description: `
      <h2>Welcome {{studentName}},</h2>
      <p>Your registration on the Central MBBS Counselling Portal 2026 has been successfully completed.</p>
      <p>Your registered email is: <strong>{{studentEmail}}</strong>.</p>
      <p>Please log in to complete your document uploads and choice preference filling before the round deadline.</p>
      <p>Helpline: {{supportEmail}}</p>
    `,
  },
  {
    title: "Application Submitted Successfully",
    subject: "MBBS Counselling Application Submitted — {{applicationId}}",
    description: `
      <h2>Dear {{studentName}},</h2>
      <p>Your counselling application <strong>{{applicationId}}</strong> for <strong>{{courseName}}</strong> at <strong>{{collegeName}}</strong> ({{universityName}}) has been submitted successfully.</p>
      <p>Current Status: <strong>{{applicationStatus}}</strong></p>
      <p>You may track your counselling schedule and updates on the student portal.</p>
    `,
  },
  {
    title: "Document Verification Approved",
    subject: "Notice: Your NEET Credentials & Documents are Verified",
    description: `
      <h2>Hello {{studentName}},</h2>
      <p>We are pleased to inform you that your academic documents and NEET verification for application <strong>{{applicationId}}</strong> have been approved by the counselling authority.</p>
      <p>You are now eligible to participate in <strong>{{counsellingRound}}</strong> choice filling.</p>
    `,
  },
  {
    title: "Provisional Seat Allotment Confirmation",
    subject: "Seat Allotment Result: {{collegeName}} — {{courseName}}",
    description: `
      <h2>Congratulations {{studentName}}!</h2>
      <p>You have been provisionally allotted an MBBS/BDS seat in <strong>{{counsellingRound}}</strong>.</p>
      <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 10px; margin: 15px 0;">
        <p><strong>Allotted College:</strong> {{collegeName}}</p>
        <p><strong>Affiliated University:</strong> {{universityName}}</p>
        <p><strong>Course:</strong> {{courseName}}</p>
        <p><strong>Status:</strong> {{allotmentStatus}}</p>
      </div>
      <p>Please click the link below to accept the seat and download your provisional allotment letter:</p>
      <p><a href="{{verificationLink}}" style="background-color: #4f46e5; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Download Allotment Letter</a></p>
    `,
  },
  {
    title: "Counselling Round Announcement",
    subject: "Important Announcement: {{counsellingRound}} Seat Matrix & Schedule",
    description: `
      <h2>Dear Candidate {{studentName}},</h2>
      <p>The Directorate has officially opened choice locking for <strong>{{counsellingRound}}</strong>.</p>
      <p>Kindly verify your preferred colleges and confirm your submission before the deadline.</p>
      <p>Support Contact: {{supportEmail}}</p>
    `,
  },
];

const EmailTemplatesTab = ({ onTemplatesUpdated, onSelectSendTemplate }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Refs to inject placeholders into CKEditor instances
  const addEditorRef = useRef(null);
  const editEditorRef = useRef(null);

  // Add Form State
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [templateStatus, setTemplateStatus] = useState("active");
  const [adding, setAdding] = useState(false);

  // Edit Modal State
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState("active");
  const [saving, setSaving] = useState(false);

  // Preview Modal State
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [renderedPreview, setRenderedPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Duplicate Loading State
  const [duplicatingId, setDuplicatingId] = useState(null);

  // Toast Notification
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

  // Fetch Templates from Backend
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      let url = `${API}/api/email-templates`;
      if (statusFilter !== "all") {
        url += `?status=${statusFilter}`;
      }
      const res = await axios.get(url, getAuthHeaders());
      if (res.data?.success) {
        const list = res.data.data || [];
        setTemplates(list);
        if (onTemplatesUpdated) {
          onTemplatesUpdated(list.length);
        }
      }
    } catch (err) {
      console.error("Fetch templates error:", err);
      showToast(err.response?.data?.message || "Failed to load templates", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [statusFilter]);

  // Filter templates by Search
  const filteredTemplates = useMemo(() => {
    if (!searchQuery.trim()) return templates;
    const q = searchQuery.toLowerCase();
    return templates.filter((tpl) => {
      const t = (tpl.title || tpl.name || "").toLowerCase();
      const s = (tpl.subject || "").toLowerCase();
      const d = (tpl.description || tpl.body || "").toLowerCase();
      return t.includes(q) || s.includes(q) || d.includes(q);
    });
  }, [templates, searchQuery]);

  // Load Preset Template into Add Form
  const handleLoadPreset = (preset) => {
    setTitle(preset.title);
    setSubject(preset.subject);
    setDescription(preset.description);
    showToast(`Loaded preset: "${preset.title}"`, "success");
  };

  // Insert placeholder into Add Form CKEditor
  const handleInsertPlaceholderAdd = (tag) => {
    if (addEditorRef.current && addEditorRef.current.insertPlaceholder) {
      addEditorRef.current.insertPlaceholder(` ${tag} `);
      showToast(`Inserted ${tag}`, "success");
    } else {
      setDescription((prev) => (prev ? `${prev} ${tag}` : tag));
      showToast(`Appended ${tag}`, "success");
    }
  };

  // Insert placeholder into Edit Form CKEditor
  const handleInsertPlaceholderEdit = (tag) => {
    if (editEditorRef.current && editEditorRef.current.insertPlaceholder) {
      editEditorRef.current.insertPlaceholder(` ${tag} `);
      showToast(`Inserted ${tag}`, "success");
    } else {
      setEditDescription((prev) => (prev ? `${prev} ${tag}` : tag));
      showToast(`Appended ${tag}`, "success");
    }
  };

  // Add New Template
  const handleAddTemplate = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      showToast("Please enter a template title", "error");
      return;
    }

    if (!description.trim()) {
      showToast("Please enter email content in the editor", "error");
      return;
    }

    try {
      setAdding(true);
      const res = await axios.post(
        `${API}/api/email-templates`,
        {
          title: title.trim(),
          subject: subject.trim() || title.trim(),
          description: description.trim(),
          status: templateStatus,
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        showToast("Email template saved to MongoDB successfully!", "success");
        setTitle("");
        setSubject("");
        setDescription("");
        setTemplateStatus("active");
        fetchTemplates();
      }
    } catch (err) {
      console.error("Add template error:", err);
      showToast(err.response?.data?.message || "Failed to add email template", "error");
    } finally {
      setAdding(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (template) => {
    setEditingTemplate(template);
    setEditTitle(template.title || template.name || "");
    setEditSubject(template.subject || template.title || "");
    setEditDescription(template.description || template.body || "");
    setEditStatus(template.status || "active");
  };

  // Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editTitle.trim()) {
      showToast("Template title cannot be empty", "error");
      return;
    }

    if (!editDescription.trim()) {
      showToast("Template content cannot be empty", "error");
      return;
    }

    try {
      setSaving(true);
      const res = await axios.put(
        `${API}/api/email-templates/${editingTemplate._id}`,
        {
          title: editTitle.trim(),
          subject: editSubject.trim() || editTitle.trim(),
          description: editDescription.trim(),
          status: editStatus,
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        showToast("Email template updated successfully!", "success");
        setEditingTemplate(null);
        fetchTemplates();
      }
    } catch (err) {
      console.error("Update template error:", err);
      showToast(err.response?.data?.message || "Failed to update template", "error");
    } finally {
      setSaving(false);
    }
  };

  // Toggle Template Status (active / inactive)
  const handleToggleStatus = async (template) => {
    try {
      const res = await axios.patch(
        `${API}/api/email-templates/${template._id}/status`,
        {},
        getAuthHeaders()
      );
      if (res.data?.success) {
        showToast(res.data.message || "Template status updated", "success");
        fetchTemplates();
      }
    } catch (err) {
      console.error("Toggle status error:", err);
      showToast(err.response?.data?.message || "Failed to update status", "error");
    }
  };

  // Duplicate Template
  const handleDuplicate = async (template) => {
    try {
      setDuplicatingId(template._id);
      const res = await axios.post(
        `${API}/api/email-templates/${template._id}/duplicate`,
        {},
        getAuthHeaders()
      );
      if (res.data?.success) {
        showToast(`Cloned template "${template.title}" successfully!`, "success");
        fetchTemplates();
      }
    } catch (err) {
      console.error("Duplicate error:", err);
      showToast(err.response?.data?.message || "Failed to duplicate template", "error");
    } finally {
      setDuplicatingId(null);
    }
  };

  // Delete Template
  const handleDelete = async (template) => {
    if (!window.confirm(`Are you sure you want to delete template "${template.title}"?`)) {
      return;
    }

    try {
      const res = await axios.delete(
        `${API}/api/email-templates/${template._id}`,
        getAuthHeaders()
      );
      if (res.data?.success) {
        showToast("Email template deleted successfully", "success");
        fetchTemplates();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete template", "error");
    }
  };

  // Open Preview Modal
  const handleOpenPreview = async (template) => {
    setPreviewTemplate(template);
    setRenderedPreview(null);
    try {
      setLoadingPreview(true);
      const res = await axios.post(
        `${API}/api/email-templates/${template._id}/preview`,
        {},
        getAuthHeaders()
      );
      if (res.data?.success) {
        setRenderedPreview(res.data.data);
      }
    } catch (err) {
      console.error("Preview render error:", err);
      showToast(err.response?.data?.message || "Failed to render preview", "error");
    } finally {
      setLoadingPreview(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold border animate-in fade-in slide-in-from-top-4 duration-200 ${
            toast.type === "error"
              ? "bg-rose-900/90 text-rose-100 border-rose-700"
              : "bg-emerald-900/90 text-emerald-100 border-emerald-700"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-5 h-5 text-rose-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
              <Mail className="w-4 h-4" />
              <span>Communications & Notifications Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Email Templates Designer
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Create and manage dynamic email templates with rich formatting, approved dynamic placeholders,
              and live previewing for candidate notifications.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-hidden"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. CREATE NEW TEMPLATE FORM                               */}
      {/* ========================================================= */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Create New Custom Template</h2>
              <p className="text-xs text-slate-400">Design an HTML email template with placeholders</p>
            </div>
          </div>

          {/* Quick Presets Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Quick Presets:</span>
            <select
              onChange={(e) => {
                const found = TEMPLATE_PRESETS.find((p) => p.title === e.target.value);
                if (found) handleLoadPreset(found);
              }}
              defaultValue=""
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 focus:outline-hidden"
            >
              <option value="" disabled>Load Standard Template...</option>
              {TEMPLATE_PRESETS.map((p) => (
                <option key={p.title} value={p.title}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <form onSubmit={handleAddTemplate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Template Name / Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Student Registration Confirmation"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-hidden"
                required
              />
            </div>

            <div className="md:col-span-5 space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Email Subject Line <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Welcome to MBBS Counselling Portal {{studentName}}"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-hidden"
                required
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                Status
              </label>
              <select
                value={templateStatus}
                onChange={(e) => setTemplateStatus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs font-semibold text-white focus:outline-hidden"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Placeholders Selector Bar */}
          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400">
              <Tag className="w-3.5 h-3.5" />
              <span>Click to Insert Dynamic Placeholders:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SYSTEM_PLACEHOLDERS.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => handleInsertPlaceholderAdd(item.tag)}
                  title={`${item.label} — ${item.desc}`}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-indigo-600 text-slate-300 hover:text-white border border-slate-700/80 hover:border-indigo-500 text-[11px] font-mono font-bold transition cursor-pointer"
                >
                  {item.tag}
                </button>
              ))}
            </div>
          </div>

          {/* Rich Text Editor */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-300">
              HTML Email Body / Content <span className="text-rose-400">*</span>
            </label>
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-white">
              <CKEditorComponent
                ref={addEditorRef}
                value={description}
                onChange={(val) => setDescription(val)}
                placeholder="Draft formatted email content here. You can insert links, tables, headings, and dynamic variables..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={adding}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{adding ? "Saving Template..." : "Save Template to MongoDB"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* ========================================================= */}
      {/* 2. SAVED TEMPLATES DIRECTORY TABLE                        */}
      {/* ========================================================= */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Saved Templates Directory</h2>
            <p className="text-xs text-slate-400">
              Showing {filteredTemplates.length} of {templates.length} templates
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates by title or subject..."
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-hidden"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
            <p className="text-xs font-bold">Loading email templates...</p>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="p-16 text-center text-slate-500 space-y-2">
            <Mail className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-sm font-bold text-slate-300">No email templates found</p>
            <p className="text-xs">Create your first template above or clear your search filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th scope="col" className="py-3 px-4">Template Title</th>
                  <th scope="col" className="py-3 px-4">Subject Line</th>
                  <th scope="col" className="py-3 px-4 text-center">Status</th>
                  <th scope="col" className="py-3 px-4">Created</th>
                  <th scope="col" className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredTemplates.map((tpl) => {
                  const isActive = tpl.status === "active";
                  return (
                    <tr key={tpl._id} className="hover:bg-slate-800/40 transition">
                      {/* Title */}
                      <td className="py-3.5 px-4 font-bold text-white">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span className="truncate max-w-xs">{tpl.title || tpl.name}</span>
                        </div>
                      </td>

                      {/* Subject */}
                      <td className="py-3.5 px-4 font-medium text-slate-300">
                        <span className="truncate max-w-sm block">
                          &ldquo;{tpl.subject || tpl.title}&rdquo;
                        </span>
                      </td>

                      {/* Status Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(tpl)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border cursor-pointer transition ${
                            isActive
                              ? "bg-emerald-950 text-emerald-400 border-emerald-800 hover:bg-emerald-900/60"
                              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
                          }`}
                          title="Click to toggle active/inactive"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-slate-400"}`} />
                          <span>{tpl.status || "active"}</span>
                        </button>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                        {tpl.createdAt ? new Date(tpl.createdAt).toLocaleDateString() : "—"}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Preview Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenPreview(tpl)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-400 transition"
                            title="Preview with sample data"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Duplicate Button */}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(tpl)}
                            disabled={duplicatingId === tpl._id}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            title="Duplicate Template"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(tpl)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition"
                            title="Edit Template"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => handleDelete(tpl)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-rose-400 transition"
                            title="Delete Template"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </div>

      {/* ========================================================= */}
      {/* 3. PREVIEW MODAL                                          */}
      {/* ========================================================= */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">
                  Preview: {previewTemplate.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {loadingPreview ? (
                <div className="p-16 text-center text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
                  <p className="text-xs">Rendering preview with authoritative data...</p>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
                    <p className="text-slate-400">
                      Subject: <strong className="text-white">{renderedPreview?.subject}</strong>
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      From: MBBS Admissions Directorate &lt;support@mbbscounselling.gov.in&gt;
                    </p>
                  </div>

                  <div className="bg-white rounded-xl p-5 text-slate-800 text-xs border border-slate-300 min-h-48 leading-relaxed shadow-sm email-content-preview">
                    <div
                      dangerouslySetInnerHTML={{
                        __html: renderedPreview?.html || "<p>No content</p>",
                      }}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. EDIT TEMPLATE MODAL                                    */}
      {/* ========================================================= */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">
                  Edit Template: {editingTemplate.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto space-y-4 pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    Template Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-hidden"
                    required
                  />
                </div>

                <div className="sm:col-span-4 space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    Subject Line <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-hidden"
                    required
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-hidden"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Placeholder pills */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1.5">
                <span className="text-[11px] font-bold text-amber-400">Click to insert placeholder:</span>
                <div className="flex flex-wrap gap-1.5">
                  {SYSTEM_PLACEHOLDERS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => handleInsertPlaceholderEdit(item.tag)}
                      className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-amber-600 text-slate-300 hover:text-white border border-slate-800 text-[10px] font-mono font-bold transition"
                    >
                      {item.tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editor */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">
                  Email Body Content <span className="text-rose-400">*</span>
                </label>
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-white">
                  <CKEditorComponent
                    ref={editEditorRef}
                    value={editDescription}
                    onChange={(val) => setEditDescription(val)}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-lg shadow-amber-600/30"
                >
                  <Check className="w-4 h-4" />
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailTemplatesTab;
