import React, { useState } from "react";
import axios from "axios";
import {
  X,
  User,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  FileText,
  Tag,
  Shield,
  HelpCircle,
  ArrowLeft,
  Calendar,
  Layers,
  ChevronDown,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_BADGES = {
  new: {
    label: "New Inquiry",
    bg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    dot: "bg-amber-400",
  },
  in_progress: {
    label: "In Progress",
    bg: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    dot: "bg-blue-400",
  },
  resolved: {
    label: "Resolved",
    bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  closed: {
    label: "Closed",
    bg: "bg-slate-500/10 text-slate-400 border-slate-500/30",
    dot: "bg-slate-400",
  },
};

export default function ContactDetailsModal({
  isOpen,
  onClose,
  contact,
  onStatusUpdated,
}) {
  const [copiedField, setCopiedField] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(contact?.status || "new");
  const [statusMsg, setStatusMsg] = useState("");

  if (!isOpen || !contact) return null;

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const copyToClipboard = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === currentStatus) return;
    try {
      setUpdatingStatus(true);
      setStatusMsg("");
      const id = contact._id || contact.id;
      const res = await axios.patch(
        `${API}/api/contacts/${id}/status`,
        { status: newStatus },
        getAuthHeaders()
      );
      if (res.data?.success) {
        setCurrentStatus(newStatus);
        setStatusMsg(`Status updated to "${newStatus.replace("_", " ")}"`);
        if (onStatusUpdated) {
          onStatusUpdated(id, newStatus);
        }
        setTimeout(() => setStatusMsg(""), 3000);
      }
    } catch (err) {
      console.error("Status update error:", err);
      setStatusMsg("Failed to update status. Please try again.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const activeBadge = STATUS_BADGES[currentStatus] || STATUS_BADGES.new;

  const formattedDate = contact.createdAt
    ? new Date(contact.createdAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "N/A";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl text-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              title="Back to Contact Messages"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">
                  Ticket Docket
                </span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-[11px] font-bold">
                  {contact.ticketId || `TKT-${String(contact._id).substring(0, 8)}`}
                </span>
              </div>
              <h2 className="text-lg font-black text-white tracking-tight mt-0.5">
                Contact Inquiry Details
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${activeBadge.bg}`}
            >
              <span className={`w-2 h-2 rounded-full ${activeBadge.dot} animate-pulse`} />
              <span className="capitalize">{activeBadge.label}</span>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs sm:text-sm">
          {/* Status Message Toast */}
          {statusMsg && (
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs flex items-center justify-between">
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Candidate Name */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                <span>Full Name</span>
              </span>
              <p className="text-sm sm:text-base font-bold text-white break-words">
                {contact.name || "N/A"}
              </p>
            </div>

            {/* Submission Date */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Submitted Date & Time</span>
              </span>
              <p className="text-xs sm:text-sm font-semibold text-slate-200">
                {formattedDate}
              </p>
            </div>

            {/* Email Address with Copy & Mailto */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-800 space-y-1 sm:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-sky-400" />
                  <span>Email Address</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(contact.email, "email")}
                  className="p-1 rounded-md bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  {copiedField === "email" ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <a
                href={`mailto:${contact.email}`}
                className="text-xs sm:text-sm font-bold text-sky-400 hover:underline break-all block"
              >
                {contact.email || "N/A"}
              </a>
            </div>

            {/* Phone Number with Copy & Tel */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-800 space-y-1 sm:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Phone Number</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(contact.phone, "phone")}
                  className="p-1 rounded-md bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  {copiedField === "phone" ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <a
                href={`tel:${contact.phone}`}
                className="text-xs sm:text-sm font-bold text-emerald-400 hover:underline break-all block"
              >
                {contact.phone || "N/A"}
              </a>
            </div>
          </div>

          {/* Complete Description / Message */}
          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Complete Message / Description</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(contact.description || contact.message, "description")
                }
                className="p-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              >
                {copiedField === "description" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Description</span>
                  </>
                )}
              </button>
            </div>
            {/* Safely render multiline plain text without executing unsanitized HTML */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 text-slate-200 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed select-text font-normal">
              {contact.description || contact.message || "No description provided."}
            </div>
          </div>

          {/* Status Update Control */}
          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white block">Workflow Status</span>
              <span className="text-[11px] text-slate-400">
                Update inquiry resolution status in real-time
              </span>
            </div>

            <div className="flex items-center gap-2">
              {["new", "in_progress", "resolved", "closed"].map((st) => {
                const isCurrent = currentStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleStatusChange(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition capitalize cursor-pointer border ${
                      isCurrent
                        ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                        : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    } disabled:opacity-50`}
                  >
                    {st.replace("_", " ")}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-slate-500">
            ID: {contact._id || contact.id}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
          >
            Back to Contacts
          </button>
        </div>
      </div>
    </div>
  );
}
