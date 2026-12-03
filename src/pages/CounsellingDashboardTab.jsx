import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart3,
  Headphones,
  Users,
  UserCheck,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  TrendingUp,
  Award,
  Video,
  Phone,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  FileSpreadsheet,
  XCircle,
  Repeat,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function CounsellingDashboardTab({ setActiveTab, showToast }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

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
      setLoading(true);
      setError(null);
      const res = await axios.get(`${API}/api/admin/counselling/dashboard-stats`, getAuthHeaders());
      if (res.data?.success && res.data.data) {
        setStats(res.data.data);
      } else {
        setError(res.data?.message || "Failed to load dashboard metrics.");
      }
    } catch (err) {
      console.error("Fetch counselling dashboard stats error:", err);
      setError(err.response?.data?.message || err.message || "Unable to retrieve dashboard stats.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 animate-spin">
          <RefreshCw className="w-6 h-6" />
        </div>
        <div className="text-center">
          <h3 className="text-sm font-bold text-slate-800">Aggregating Counselling Metrics</h3>
          <p className="text-xs text-slate-500 mt-1">Calculating real-time requests, workloads, and appointment records...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="text-sm font-bold text-rose-900">Failed to Load Counselling Dashboard</h3>
        <p className="text-xs text-rose-700">{error || "Something went wrong while connecting to the database."}</p>
        <button
          onClick={fetchStats}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const kpis = [
    {
      title: "Total Requests",
      count: stats.totalRequests,
      icon: Headphones,
      color: "from-blue-600 to-indigo-600",
      bg: "bg-blue-50 text-blue-700 border-blue-200",
      tab: "counselling",
    },
    {
      title: "Pending Requests",
      count: stats.pendingRequests,
      icon: Clock,
      color: "from-amber-500 to-orange-500",
      bg: "bg-amber-50 text-amber-700 border-amber-200",
      tab: "counselling",
    },
    {
      title: "Approved Requests",
      count: stats.approvedRequests,
      icon: CheckCircle2,
      color: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      tab: "counselling",
    },
    {
      title: "Assigned Requests",
      count: stats.assignedRequests,
      icon: UserCheck,
      color: "from-purple-500 to-indigo-500",
      bg: "bg-purple-50 text-purple-700 border-purple-200",
      tab: "counselling-assignments",
    },
    {
      title: "Active Consultations",
      count: stats.activeConsultations,
      icon: Sparkles,
      color: "from-indigo-600 to-purple-600",
      bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
      tab: "counselling-appointments",
    },
    {
      title: "Scheduled Appointments",
      count: stats.scheduledAppointments,
      icon: Calendar,
      color: "from-cyan-600 to-blue-600",
      bg: "bg-cyan-50 text-cyan-700 border-cyan-200",
      tab: "counselling-appointments",
    },
    {
      title: "Completed Consultations",
      count: stats.completedConsultations,
      icon: Award,
      color: "from-teal-600 to-emerald-600",
      bg: "bg-teal-50 text-teal-700 border-teal-200",
      tab: "counselling-reports",
    },
    {
      title: "Rejected Requests",
      count: stats.rejectedRequests,
      icon: XCircle,
      color: "from-rose-500 to-red-600",
      bg: "bg-rose-50 text-rose-700 border-rose-200",
      tab: "counselling",
    },
    {
      title: "Reassignment Requests",
      count: stats.reassignmentRequests,
      icon: Repeat,
      color: "from-orange-500 to-amber-600",
      bg: "bg-orange-50 text-orange-700 border-orange-200",
      tab: "counselling-assignments",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Actions */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>National MBBS Admissions Directorate</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Counselling Management Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time central command for candidate requests, counsellor allocation, slot bookings, and admission conversion progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setActiveTab && setActiveTab("counselling")}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/30"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>View All Requests</span>
            </button>
            <button
              onClick={() => setActiveTab && setActiveTab("counsellors")}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer backdrop-blur-xs"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Counsellor Desk</span>
            </button>
            <button
              onClick={fetchStats}
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition cursor-pointer"
              title="Refresh Metrics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 9 KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              onClick={() => setActiveTab && setActiveTab(kpi.tab)}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-indigo-600 transition">
                  {kpi.title}
                </span>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-tr ${kpi.color} shadow-xs shrink-0`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {kpi.count}
                </span>
                <span className="text-[11px] font-bold text-indigo-600 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
                  <span>Explore</span>
                  <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Section: Status Distribution Chart & Monthly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Status Distribution Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Request Status Distribution</h3>
                <p className="text-[11px] text-slate-500">Live breakdown across all submitted requests</p>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              {stats.totalRequests} Total
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {stats.statusDistribution.map((item, idx) => {
              const pct = stats.totalRequests > 0 ? Math.round((item.count / stats.totalRequests) * 100) : 0;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="font-mono text-slate-900 font-bold">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Activity Trend */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Monthly Consultation Activity</h3>
                <p className="text-[11px] text-slate-500">6-Month historical intake vs appointments</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-indigo-600">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Requests
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Bookings
              </span>
            </div>
          </div>

          {/* Simple Visual Chart Bars */}
          <div className="h-56 flex items-end justify-between gap-3 pt-4 px-2">
            {stats.monthlyActivity.map((monthData, idx) => {
              const maxVal = Math.max(
                ...stats.monthlyActivity.map((m) => Math.max(m.requests, m.appointments)),
                5
              );
              const reqHeight = Math.max(10, Math.round((monthData.requests / maxVal) * 160));
              const apptHeight = Math.max(10, Math.round((monthData.appointments / maxVal) * 160));

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full flex items-end justify-center gap-1 h-44">
                    <div
                      style={{ height: `${reqHeight}px` }}
                      className="w-4 bg-indigo-500 rounded-t-md hover:bg-indigo-600 transition shadow-xs group-hover:scale-105"
                      title={`${monthData.month}: ${monthData.requests} requests`}
                    />
                    <div
                      style={{ height: `${apptHeight}px` }}
                      className="w-4 bg-emerald-500 rounded-t-md hover:bg-emerald-600 transition shadow-xs group-hover:scale-105"
                      title={`${monthData.month}: ${monthData.appointments} appointments`}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600">{monthData.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Requests & Upcoming Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Counselling Requests */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Recent Candidate Requests</h3>
                <p className="text-[11px] text-slate-500">Latest admission guidance inquiries</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab && setActiveTab("counselling")}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentRequests && stats.recentRequests.length > 0 ? (
              stats.recentRequests.map((req) => (
                <div key={req._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{req.requestNumber}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 capitalize">
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {req.student?.name || "Student"} • {req.academicYear} ({req.admissionLevel})
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab && setActiveTab("counselling")}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                    title="View Request"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No recent counselling requests found.</p>
            )}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Upcoming Appointments</h3>
                <p className="text-[11px] text-slate-500">Confirmed & scheduled consultation slots</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab && setActiveTab("counselling-appointments")}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.upcomingAppointments && stats.upcomingAppointments.length > 0 ? (
              stats.upcomingAppointments.map((appt) => {
                const dateStr = new Date(appt.scheduledStart).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                });
                const timeStr = new Date(appt.scheduledStart).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <div key={appt._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{appt.student?.name || "Student"}</span>
                        <span className="text-[11px] text-slate-500">with {appt.counsellor?.name || "Counsellor"}</span>
                      </div>
                      <p className="text-[11px] text-indigo-600 font-medium mt-0.5 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        <span>{dateStr} at {timeStr} ({appt.mode})</span>
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                      {appt.status}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No upcoming appointments scheduled.</p>
            )}
          </div>
        </div>
      </div>

      {/* Counsellor Workload Overview */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Counsellor Workload & Capacity</h3>
              <p className="text-[11px] text-slate-500">Live active allocations and session completions per officer</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab && setActiveTab("counsellors")}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Manage All Counsellors</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Counsellor</th>
                <th className="py-2.5 px-3">Specialization</th>
                <th className="py-2.5 px-3">Availability</th>
                <th className="py-2.5 px-3 text-center">Active Load</th>
                <th className="py-2.5 px-3 text-center">Completed Sessions</th>
                <th className="py-2.5 px-3 text-right">Capacity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.counsellorWorkload && stats.counsellorWorkload.length > 0 ? (
                stats.counsellorWorkload.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-400">{c.email}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{c.specialization}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          c.availability === "available"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : c.availability === "busy"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-700 border border-slate-300"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            c.availability === "available"
                              ? "bg-emerald-500"
                              : c.availability === "busy"
                              ? "bg-amber-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {c.availability}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-indigo-600">
                      {c.activeAssignmentsCount}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600">
                      {c.completedSessionsCount}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {c.activeAssignmentsCount > 5 ? (
                        <span className="text-[11px] font-bold text-amber-600">High Workload</span>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-600">Ready for Assignment</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No active counsellors found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

