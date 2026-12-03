import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  Award,
  GraduationCap,
  BookOpen,
  Layers,
  Stethoscope,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Database,
  X,
  Sparkles,
  ChevronsLeft,
  ChevronsRight,
  Radio,
  HelpCircle,
  Mail,
  Landmark,
  Send,
  Clock,
  Headphones,
  UserCheck,
  BarChart3,
  FileSpreadsheet,
  CheckSquare,
  BookMarked,
  Crown,
} from "lucide-react";
import { checkUserPermission, syncAdminProfile } from "../utils/permissionUtils";

const DEFAULT_WIDTH = 285;
const MIN_WIDTH = 210;
const MAX_WIDTH = 420;
const COLLAPSED_WIDTH = 76;

const Sidebar = ({ activeTab, setActiveTab, counts = {} }) => {
  const navigate = useNavigate();

  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Persistent collapsed and width state
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem("admin_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  const [sidebarWidth, setSidebarWidth] = useState(() => {
    try {
      const saved = parseInt(localStorage.getItem("admin_sidebar_width"), 10);
      return !isNaN(saved) && saved >= MIN_WIDTH && saved <= MAX_WIDTH ? saved : DEFAULT_WIDTH;
    } catch {
      return DEFAULT_WIDTH;
    }
  });

  const [isResizing, setIsResizing] = useState(false);
  const isResizingRef = useRef(false);

  // Dynamic admin state that auto-updates when SuperAdmin changes permissions
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  });

  const isSuperAdmin =
    adminUser.role === "superAdmin" ||
    adminUser.isSuperAdmin === true ||
    (adminUser.email && (adminUser.email.toLowerCase() === "superadmin@medcounsel.org" || adminUser.email.toLowerCase() === "vijaydinodia548@gmail.com"));

  // Live profile synchronization
  useEffect(() => {
    syncAdminProfile().then((fresh) => {
      if (fresh) setAdminUser(fresh);
    });

    const handlePermUpdate = (e) => {
      if (e.detail) setAdminUser(e.detail);
      else {
        try {
          const stored = JSON.parse(localStorage.getItem("admin") || "{}");
          setAdminUser(stored);
        } catch { }
      }
    };

    const handleFocus = () => {
      syncAdminProfile().then((fresh) => {
        if (fresh) setAdminUser(fresh);
      });
    };

    window.addEventListener("admin-permissions-updated", handlePermUpdate);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("admin-permissions-updated", handlePermUpdate);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Persist state changes
  useEffect(() => {
    try {
      localStorage.setItem("admin_sidebar_collapsed", isCollapsed ? "true" : "false");
    } catch { }
  }, [isCollapsed]);

  useEffect(() => {
    try {
      if (!isCollapsed) {
        localStorage.setItem("admin_sidebar_width", sidebarWidth.toString());
      }
    } catch { }
  }, [sidebarWidth, isCollapsed]);

  // Keyboard shortcut: Ctrl + B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Listen for mobile sidebar toggle from Header
  useEffect(() => {
    const handleToggle = () => {
      if (window.innerWidth < 1024) {
        setMobileOpen((prev) => !prev);
      } else {
        setIsCollapsed((prev) => !prev);
      }
    };
    const handleClose = () => setMobileOpen(false);

    window.addEventListener("toggle-admin-sidebar", handleToggle);
    window.addEventListener("close-admin-sidebar", handleClose);

    return () => {
      window.removeEventListener("toggle-admin-sidebar", handleToggle);
      window.removeEventListener("close-admin-sidebar", handleClose);
    };
  }, []);

  // Mouse Drag Resizing Logic
  const startResizing = (e) => {
    e.preventDefault();
    setIsResizing(true);
    isResizingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const onMouseMove = (moveEvent) => {
      if (!isResizingRef.current) return;
      const newWidth = moveEvent.clientX;

      if (newWidth < 140) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
        const clampedWidth = Math.min(Math.max(newWidth, MIN_WIDTH), MAX_WIDTH);
        setSidebarWidth(clampedWidth);
      }
    };

    const onMouseUp = () => {
      isResizingRef.current = false;
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const handleSelectTab = (tabId) => {
    if (setActiveTab) {
      setActiveTab(tabId);
    }
    setMobileOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/login");
  };

  // Permission checking helper: strict permission check from admin user data
  const hasPerm = (permId) => checkUserPermission(adminUser, permId);

  const rawSections = [
    {
      title: "Core Operations",
      items: [
        { id: "overview", label: "Overview", icon: LayoutDashboard, permission: "dashboard.view" },
        { id: "applications", label: "Applications", icon: Award, permission: "applications.view", badge: counts.totalApplications },
        { id: "students", label: "Student Directory", icon: Users, permission: "students.view", badge: counts.totalStudents },
      ],
    },
    {
      title: "Counselling Management",
      items: [
        { id: "counselling-dashboard", label: "Counselling Dashboard", icon: BarChart3, permission: "counsellingRequests.view" },
        { id: "counselling", label: "All Counselling Requests", icon: Headphones, permission: "counsellingRequests.view", badge: counts.totalCounsellingRequests },
        { id: "counsellors", label: "Counsellor Management", icon: Users, permission: "counsellingAssignments.view" },
        { id: "counselling-assignments", label: "Counsellor Assignments", icon: UserCheck, permission: "counsellingAssignments.view" },
        { id: "counselling-sessions", label: adminUser.role === "counsellor" ? "My Counselling Cases" : "Sessions", icon: Layers, permission: "counsellingAssignments.view" },
        { id: "counselling-appointments", label: adminUser.role === "counsellor" ? "My Appointments" : "Appointments", icon: Calendar, permission: "counsellingAssignments.view" },
        { id: "counselling-followups", label: adminUser.role === "counsellor" ? "My Follow-ups" : "Follow-ups", icon: CheckSquare, permission: "counsellingAssignments.view" },
        { id: "counselling-reports", label: "Counselling Reports", icon: FileSpreadsheet, permission: "counsellingRequests.view" },
      ],
    },
    {
      title: "Academic Management",
      items: [
        { id: "universities", label: "Universities", icon: Landmark, permission: "universities.view", badge: counts.totalUniversities },
        { id: "colleges", label: "Colleges", icon: Building2, permission: "colleges.view", badge: counts.totalColleges },
        { id: "college-courses", label: "College Courses", icon: BookMarked, permission: "courses.view", badge: counts.totalCollegeCourses },
        { id: "courses", label: "Courses / Degrees", icon: BookOpen, permission: "courses.view", badge: (counts.totalCourses || 0) + (counts.totalDegrees || 0) },
        { id: "streams", label: "Streams", icon: GraduationCap, permission: "streams.view", badge: counts.totalStreams },
        { id: "specializations", label: "Specializations", icon: Stethoscope, permission: "specializations.view", badge: counts.totalSpecializations },
      ],
    },
    {
      title: "Communications",
      items: [
        { id: "email-templates", label: "Email Templates", icon: Mail, permission: "emailTemplates.view", badge: counts.totalTemplates },
        { id: "send-email", label: "Send Email", icon: Send, permission: "emailTemplates.send" },
        { id: "email-history", label: "Email History", icon: Clock, permission: "emailTemplates.view" },
        { id: "contacts", label: "Contact Messages", icon: HelpCircle, permission: "contacts.view", badge: counts.totalContacts },
      ],
    },
    {
      title: "Monetization & Subscriptions",
      items: [
        {
          id: "premium-plans",
          label: "Premium Plans",
          icon: Crown,
          permission: "premiumPlans.view",
        },
      ],
    },
    {
      title: "Governance & Access",
      items: [
        { id: "roles", label: "Roles & Permissions", icon: ShieldCheck, permission: "view_roles", badge: counts.totalRoles },
        { id: "admins", label: "Users & Staff", icon: Users, permission: "view_roles", badge: counts.totalAdmins },
      ],
    },
  ];

  // Filter sections and items based on logged-in user's permissions
  const navSections = rawSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasPerm(item.permission)),
    }))
    .filter((section) => section.items.length > 0);

  const currentWidth = isCollapsed ? COLLAPSED_WIDTH : sidebarWidth;

  const renderContent = (collapsed = false) => (
    <div className="flex flex-col h-full bg-[#1f6f78] text-white/90 select-none relative overflow-hidden">
      {/* Directorate Header */}
      <div
        className={`border-b border-[#118a7e] flex items-center justify-between shrink-0 transition-all duration-200 ${collapsed ? "p-4 justify-center" : "p-4 sm:p-5"
          }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#93e4c1] text-[#133336] flex items-center justify-center shadow-lg shadow-[#93e4c1]/20 shrink-0 font-black">
            <Sparkles className="w-5 h-5 text-[#133336]" />
          </div>

          {!collapsed && (
            <div className="min-w-0 pr-1">
              <div className="text-[11px] font-extrabold tracking-wider uppercase text-[#93e4c1] leading-tight">
                {isSuperAdmin ? "Super Admin" : "Admissions Desk"}
              </div>
              <h2 className="text-xs sm:text-[13px] font-bold text-white tracking-tight leading-snug whitespace-nowrap">
                MedCounsel Directorate
              </h2>
            </div>
          )}
        </div>

        {/* Toggle Collapse Button (Desktop) */}
        {!collapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="hidden lg:flex p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-[#118a7e] transition cursor-pointer shrink-0"
            title="Collapse Sidebar (Ctrl + B)"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
        )}

        {/* Mobile close button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-[#118a7e] transition shrink-0"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* When Collapsed on Desktop: Expand Toggle Button */}
      {collapsed && (
        <div className="hidden lg:flex justify-center py-2.5 border-b border-[#118a7e]">
          <button
            onClick={() => setIsCollapsed(false)}
            className="p-2 rounded-lg text-white/70 hover:text-[#93e4c1] hover:bg-[#118a7e] transition cursor-pointer"
            title="Expand Sidebar (Ctrl + B)"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Sections */}
      <div
        className={`flex-1 overflow-y-auto space-y-6 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${collapsed ? "px-2.5 py-4" : "px-3.5 py-5"
          }`}
      >
        {navSections.map((section, sIdx) => (
          <div key={sIdx}>
            {!collapsed && (
              <div className="px-3 mb-2 text-xs font-bold uppercase tracking-wider text-[#93e4c1] truncate">
                {section.title}
              </div>
            )}
            {collapsed && <div className="h-px bg-[#118a7e] my-2 mx-1" />}

            <div className="space-y-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <div key={item.id} className="relative group">
                    <button
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer ${collapsed ? "justify-center p-3" : "gap-3.5 px-3.5 py-2.5"
                        } ${isActive
                          ? "bg-[#3baea0] text-[#133336] shadow-md shadow-[#3baea0]/30 font-black"
                          : "text-white/80 hover:text-white hover:bg-[#118a7e]/70"
                        }`}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-[#133336]" : "text-[#93e4c1] group-hover:text-white"
                          }`}
                      />

                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{item.label}</span>

                          {item.badge !== undefined && item.badge !== null && item.badge > 0 && (
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-full ${isActive
                                ? "bg-[#118a7e] text-white"
                                : "bg-[#118a7e] text-[#93e4c1] group-hover:text-white"
                                }`}
                            >
                              {item.badge}
                            </span>
                          )}

                          {isActive && <ChevronRight className="w-4 h-4 shrink-0 opacity-80" />}
                        </>
                      )}
                    </button>

                    {/* Floating Tooltip in Collapsed Mode */}
                    {collapsed && (
                      <div className="hidden lg:group-hover:flex items-center gap-2 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3.5 py-2 bg-[#118a7e] text-white text-xs font-bold rounded-xl shadow-2xl border border-[#3baea0]/50 whitespace-nowrap z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
                        <span>{item.label}</span>
                        {item.badge !== undefined && item.badge !== null && item.badge > 0 && (
                          <span className="bg-[#3baea0] text-[#133336] px-2 py-0.5 rounded-full text-xs font-bold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Profile & Logout */}
      <div className={`border-t border-[#118a7e] bg-[#118a7e]/60 ${collapsed ? "p-3" : "p-4"}`}>
        {!collapsed ? (
          <>
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#1f6f78] border border-[#3baea0]/30 mb-3">
              <div className="w-2.5 h-2.5 rounded-full bg-[#93e4c1] shadow-sm shadow-[#93e4c1]/80 animate-pulse shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-white truncate">
                  {adminUser?.name || "Administrator"}
                </div>
                <div className="text-xs text-[#93e4c1] capitalize truncate flex items-center gap-1.5 mt-0.5">
                  <Radio className="w-3 h-3 text-[#93e4c1]" />
                  <span>{adminUser?.role || "Authority"} • Online</span>
                </div>
              </div>
              <Database className="w-4 h-4 text-white/60 shrink-0" />
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-bold text-rose-300 hover:text-white hover:bg-rose-500/20 rounded-xl transition border border-transparent hover:border-rose-500/30 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl bg-[#118a7e] flex items-center justify-center text-[#93e4c1] text-sm font-bold shadow-sm"
              title={`${adminUser?.name || "Administrator"} (${adminUser?.role || "Authority"})`}
            >
              {(adminUser?.name || "A").charAt(0).toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive Draggable Resize Border (Desktop only) */}
      <div
        onMouseDown={startResizing}
        onDoubleClick={() => {
          setSidebarWidth(DEFAULT_WIDTH);
          setIsCollapsed(false);
        }}
        className={`hidden lg:block absolute top-0 right-0 w-2.5 h-full cursor-col-resize hover:bg-[#3baea0]/40 transition-colors z-40 group ${isResizing ? "bg-[#3baea0] w-1.5" : ""
          }`}
        title="Click & drag to resize sidebar. Double-click to reset."
      >
        <div className="absolute top-1/2 -translate-y-1/2 right-0.5 w-1 h-8 rounded-full bg-[#118a7e]/60 group-hover:bg-[#93e4c1] transition-colors" />
      </div>
    </div >
  );

  return (
    <>
      {/* Desktop Persistent & Adjustable Sidebar */}
      <aside
        style={{ width: `${currentWidth}px` }}
        className={`hidden lg:block h-[calc(100vh-64px)] sticky top-16 border-r border-[#118a7e] shrink-0 z-30 transition-[width] ${isResizing ? "duration-0" : "duration-200"
          }`}
      >
        {renderContent(isCollapsed)}
      </aside>

      {/* Mobile / Tablet Drawer with Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
          />
          <div className="relative w-76 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {renderContent(false)}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
