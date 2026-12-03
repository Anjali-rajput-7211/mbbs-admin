import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Clock,
  RefreshCw,
  Mail,
  CheckCircle2,
  AlertCircle,
  Search,
  User,
  Calendar,
  Layers,
  ArrowRight,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function EmailHistoryTab() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isForbidden, setIsForbidden] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setIsForbidden(false);
      let url = `${API}/api/email-history?page=${page}&limit=25`;
      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }

      const res = await axios.get(url, getAuthHeaders());
      if (res.data?.success) {
        setHistory(res.data.data || []);
        setTotal(res.data.total || 0);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setIsForbidden(true);
      } else if (err.response?.status !== 401) {
        console.error("Fetch email history error:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
              <Clock className="w-4 h-4" />
              <span>Audit & Dispatch Logging</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Email Sending History
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Review real-time email dispatch records, provider submission message IDs, and delivery statuses.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-hidden"
            >
              <option value="all">All Dispatch Statuses</option>
              <option value="submitted">Submitted Successfully</option>
              <option value="failed">Delivery Failed</option>
            </select>

            <button
              type="button"
              onClick={fetchHistory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
            <p className="text-xs font-bold">Loading email audit logs...</p>
          </div>
        ) : isForbidden ? (
          <div className="p-16 text-center text-slate-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
            <p className="text-sm font-bold text-slate-200">Access Restricted</p>
            <p className="text-xs text-slate-400">You do not have authority to view dispatched email history logs.</p>
          </div>
        ) : history.length === 0 ? (
          <div className="p-16 text-center text-slate-500 space-y-2">
            <Mail className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-sm font-bold text-slate-300">No email logs found</p>
            <p className="text-xs">Sent email history will automatically be recorded here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th scope="col" className="py-3 px-4">Timestamp</th>
                  <th scope="col" className="py-3 px-4">Recipient</th>
                  <th scope="col" className="py-3 px-4">Template & Subject</th>
                  <th scope="col" className="py-3 px-4">Sender</th>
                  <th scope="col" className="py-3 px-4 text-center">Status</th>
                  <th scope="col" className="py-3 px-4 text-right">Message ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {history.map((log) => {
                  const dateStr = log.createdAt
                    ? new Date(log.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "—";

                  return (
                    <tr key={log._id} className="hover:bg-slate-800/40 transition">
                      {/* Timestamp */}
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {dateStr}
                      </td>

                      {/* Recipient */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">
                          {log.recipient?.name || log.context?.studentName || "Candidate"}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {log.recipientEmail}
                        </div>
                      </td>

                      {/* Template & Subject */}
                      <td className="py-3 px-4">
                        <span className="font-bold text-indigo-400 block truncate max-w-xs">
                          {log.templateName || log.template?.title || "Custom Template"}
                        </span>
                        <span className="text-[11px] text-slate-300 truncate max-w-xs block">
                          &ldquo;{log.subject}&rdquo;
                        </span>
                      </td>

                      {/* Sender */}
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                        <div className="text-slate-300 font-semibold">
                          {log.sender?.name || "Admin"}
                        </div>
                        <div className="text-[10px] uppercase text-indigo-400/80">
                          {log.sender?.role || "Staff"}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        {log.status === "submitted" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-950 text-emerald-400 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Submitted</span>
                          </span>
                        ) : (
                          <span
                            title={log.error || "Failed delivery"}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-950 text-rose-400 border border-rose-800"
                          >
                            <AlertCircle className="w-3 h-3" />
                            <span>Failed</span>
                          </span>
                        )}
                      </td>

                      {/* Message ID / Error */}
                      <td className="py-3 px-4 text-right font-mono text-[10px] text-slate-400">
                        {log.messageId ? (
                          <span className="truncate max-w-[120px] inline-block" title={log.messageId}>
                            {log.messageId}
                          </span>
                        ) : log.error ? (
                          <span className="text-rose-400 truncate max-w-[140px] inline-block" title={log.error}>
                            {log.error}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
