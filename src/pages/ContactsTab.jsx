import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  HelpCircle,
  Search,
  RefreshCw,
  Eye,
  Mail,
  Phone,
  Calendar,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Inbox,
  User,
} from "lucide-react";
import ContactDetailsModal from "./ContactDetailsModal";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_BADGES = {
  new: {
    label: "New",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dot: "bg-amber-400",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    dot: "bg-blue-400",
  },
  resolved: {
    label: "Resolved",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  closed: {
    label: "Closed",
    badge: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    dot: "bg-slate-400",
  },
};

export default function ContactsTab({ showToast, initialContactId }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Selected contact for details modal
  const [selectedContact, setSelectedContact] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      let url = `${API}/api/contacts?page=${page}&limit=${limit}`;
      if (statusFilter && statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }
      if (search.trim()) {
        url += `&search=${encodeURIComponent(search.trim())}`;
      }

      const res = await axios.get(url, getAuthHeaders());
      if (res.data?.success) {
        setContacts(res.data.data || []);
        const pagination = res.data.pagination || {};
        setTotal(pagination.total || res.data.total || 0);
        setTotalPages(pagination.totalPages || Math.ceil((pagination.total || 0) / limit) || 1);
      } else {
        setErrorMsg(res.data?.message || "Failed to load contact submissions.");
      }
    } catch (err) {
      console.error("Fetch contacts error:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to connect to the backend server. Please verify authentication."
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, search]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Open direct contact if initialContactId provided
  useEffect(() => {
    if (initialContactId) {
      const fetchDirect = async () => {
        try {
          const res = await axios.get(`${API}/api/contacts/${initialContactId}`, getAuthHeaders());
          if (res.data?.success && res.data.data) {
            setSelectedContact(res.data.data);
            setModalOpen(true);
          }
        } catch (err) {
          console.error("Fetch direct contact error:", err);
        }
      };
      fetchDirect();
    }
  }, [initialContactId]);

  const handleOpenDetails = (contact) => {
    setSelectedContact(contact);
    setModalOpen(true);
  };

  const handleStatusUpdated = (contactId, newStatus) => {
    setContacts((prev) =>
      prev.map((c) => ((c._id === contactId || c.id === contactId) ? { ...c, status: newStatus } : c))
    );
    if (showToast) {
      showToast(`Inquiry status updated to ${newStatus.replace("_", " ")}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">
              <HelpCircle className="w-4 h-4" />
              <span>Directorate Communications & Inquiries</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Contact Messages
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Review, track, and resolve queries submitted by candidates and parents through the public Contact Us portal.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchContacts}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-400" : ""}`} />
              <span>Refresh Records</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, phone, or ticket ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:bg-slate-800 focus:border-indigo-500 focus:outline-none transition"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            { id: "all", label: "All Statuses" },
            { id: "new", label: "New" },
            { id: "in_progress", label: "In Progress" },
            { id: "resolved", label: "Resolved" },
            { id: "closed", label: "Closed" },
          ].map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700/80"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={fetchContacts}
            className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-bold transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Contact Messages Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-300">
            <thead className="bg-slate-800/50 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Candidate / Inquirer</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Description Preview</th>
                <th className="py-3.5 px-4">Submitted Date</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                // Skeletons
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="h-4 w-32 bg-slate-800 rounded mb-1.5" />
                      <div className="h-3 w-20 bg-slate-800/60 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-3.5 w-36 bg-slate-800 rounded mb-1.5" />
                      <div className="h-3 w-24 bg-slate-800/60 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-3.5 w-48 bg-slate-800 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-3.5 w-24 bg-slate-800 rounded" />
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="h-6 w-20 bg-slate-800 rounded-full mx-auto" />
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="h-8 w-16 bg-slate-800 rounded-xl ml-auto" />
                    </td>
                  </tr>
                ))
              ) : contacts.length === 0 ? (
                // Empty state
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-500 mx-auto flex items-center justify-center mb-3">
                      <Inbox className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-slate-300">No contact messages found</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      {search || statusFilter !== "all"
                        ? "Try clearing the search query or changing the status filter."
                        : "Candidate submissions from the Contact Us form will appear here in real time."}
                    </p>
                  </td>
                </tr>
              ) : (
                contacts.map((c) => {
                  const statusInfo = STATUS_BADGES[c.status] || STATUS_BADGES.new;
                  const desc = c.description || c.message || "";
                  const truncatedDesc =
                    desc.length > 70 ? desc.substring(0, 67) + "..." : desc;

                  const dateStr = c.createdAt
                    ? new Date(c.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A";

                  return (
                    <tr
                      key={c._id || c.id}
                      className="hover:bg-slate-800/30 transition duration-150"
                    >
                      {/* Name & Ticket */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{c.name}</span>
                        </div>
                        <span className="font-mono text-[10px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                          {c.ticketId || `TKT-${String(c._id).substring(0, 8)}`}
                        </span>
                      </td>

                      {/* Contact Info (Email & Phone) */}
                      <td className="py-4 px-4 space-y-1">
                        <a
                          href={`mailto:${c.email}`}
                          className="flex items-center gap-1.5 text-xs text-sky-400 hover:underline max-w-[200px] truncate"
                          title={c.email}
                        >
                          <Mail className="w-3 h-3 shrink-0" />
                          <span className="truncate">{c.email}</span>
                        </a>
                        <a
                          href={`tel:${c.phone}`}
                          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
                        >
                          <Phone className="w-3 h-3 shrink-0 text-emerald-400" />
                          <span>{c.phone || "—"}</span>
                        </a>
                      </td>

                      {/* Description Preview */}
                      <td className="py-4 px-4 max-w-xs">
                        <p className="text-xs text-slate-300 leading-snug truncate" title={desc}>
                          {truncatedDesc || "—"}
                        </p>
                      </td>

                      {/* Submitted Date */}
                      <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          <span>{dateStr}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusInfo.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                          <span>{statusInfo.label}</span>
                        </span>
                      </td>

                      {/* Action View */}
                      <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(c)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            Showing{" "}
            <span className="font-bold text-white">
              {contacts.length === 0 ? 0 : (page - 1) * limit + 1}
            </span>{" "}
            to{" "}
            <span className="font-bold text-white">
              {Math.min(page * limit, total)}
            </span>{" "}
            of <span className="font-bold text-white">{total}</span> contact inquiries
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 bg-slate-800/80 rounded-lg text-xs font-bold text-white">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Details Modal */}
      {modalOpen && selectedContact && (
        <ContactDetailsModal
          isOpen={modalOpen}
          contact={selectedContact}
          onClose={() => {
            setModalOpen(false);
            setSelectedContact(null);
          }}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </div>
  );
}
