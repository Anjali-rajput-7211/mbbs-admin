import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FileSpreadsheet,
  Download,
  RefreshCw,
  Award,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  BarChart3,
  Calendar,
  AlertCircle,
  Video,
  Phone,
  MessageSquare,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function CounsellingReportsTab({ showToast }) {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
    };
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${API}/api/admin/counselling/reports`, getAuthHeaders());
      if (res.data?.success && res.data.data) {
        setReports(res.data.data);
      } else {
        setError(res.data?.message || "Failed to load reports");
      }
    } catch (err) {
      console.error("Fetch reports error:", err);
      setError(err.response?.data?.message || err.message || "Failed to generate counselling reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Export Counsellor Performance to CSV
  const handleExportCSV = () => {
    if (!reports || !reports.counsellorPerformance || reports.counsellorPerformance.length === 0) {
      if (showToast) showToast("No report data available to export", "info");
      return;
    }

    const headers = [
      "Counsellor Name",
      "Email",
      "Qualification",
      "Total Assigned",
      "Completed Sessions",
      "Cancelled Sessions",
      "Completion Rate",
      "Avg Rating",
    ];

    const rows = reports.counsellorPerformance.map((c) => [
      `"${c.name}"`,
      `"${c.email}"`,
      `"${c.qualification}"`,
      c.totalAssigned,
      c.completedSessions,
      c.cancelledSessions,
      `"${c.completionRate}"`,
      `"${c.avgRating}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `MedCounsel_Counselling_Report_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (showToast) showToast("Counselling performance report downloaded successfully!", "success");
  };

  if (loading) {
    return (
      <div className="min-h-[360px] flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !reports) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="text-sm font-bold text-rose-900">Failed to Generate Reports</h3>
        <p className="text-xs text-rose-700">{error || "Something went wrong."}</p>
        <button
          onClick={fetchReports}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const { metrics, counsellorPerformance, modeBreakdown } = reports;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Admissions Analytics</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Counselling & Conversion Reports
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Audit officer performance, monitor session conversion rates, and download structured CSV reports.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchReports}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
            title="Refresh Report Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-600/30"
          >
            <Download className="w-4 h-4" />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Consultations</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{metrics.totalConsultations}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Across all registered slots</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Completed Sessions</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">{metrics.completedAppointments}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Successfully concluded</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">Conversion Rate</span>
          <div className="text-2xl font-black text-indigo-600 mt-1">{metrics.conversionRate}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Seat allotment conversions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Avg Session Time</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{metrics.avgCompletionTime}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Per consultation booking</p>
        </div>
      </div>

      {/* Counsellor Performance Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-4 p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Counsellor Performance Metrics</h3>
              <p className="text-[11px] text-slate-500">Individual officer case completion and rating statistics</p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
            {counsellorPerformance.length} Active Officers
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Counsellor</th>
                <th className="py-2.5 px-3">Qualification</th>
                <th className="py-2.5 px-3 text-center">Allocated Cases</th>
                <th className="py-2.5 px-3 text-center">Completed Sessions</th>
                <th className="py-2.5 px-3 text-center">Cancelled</th>
                <th className="py-2.5 px-3 text-center">Completion Rate</th>
                <th className="py-2.5 px-3 text-right">Student Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {counsellorPerformance.map((c, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-400">{c.email}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{c.qualification}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-slate-900">{c.totalAssigned}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600">{c.completedSessions}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-rose-500">{c.cancelledSessions}</td>
                  <td className="py-3 px-3 text-center font-bold text-indigo-600">{c.completionRate}</td>
                  <td className="py-3 px-3 text-right font-bold text-amber-600">{c.avgRating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Consultation Mode Distribution */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">Consultation Channel Utilization</h3>
            <p className="text-[11px] text-slate-500">Distribution across preferred meeting modes</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
          {modeBreakdown.map((m, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider capitalize">
                {m.mode}
              </span>
              <div className="text-xl font-black text-slate-900">{m.count} Sessions</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

