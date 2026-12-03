import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  ShieldCheck,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  UserCheck,
  RefreshCw,
  AlertCircle,
  Users,
  CheckSquare,
  Square,
  Save,
  Lock,
  Shield,
  Sliders,
  Sparkles,
  Filter,
  ArrowRight,
  ChevronRight,
  ShieldAlert,
  Building2,
  BookOpen,
  GraduationCap,
  Headphones,
  Mail,
  HelpCircle,
  TrendingUp,
  LayoutDashboard,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Module icon mapping for UI headers
const MODULE_ICONS = {
  Dashboard: LayoutDashboard,
  Students: Users,
  Universities: Building2,
  Colleges: Building2,
  Courses: BookOpen,
  Streams: GraduationCap,
  "Counselling Requests": Headphones,
  "Counselling Assignments": UserCheck,
  "Email Templates": Mail,
  "Contact Messages": HelpCircle,
  Reports: TrendingUp,
  "SuperAdmin Governance": Shield,
};

export default function RolesTab({ showToast }) {
  // Mode: "admin-permissions" (Direct Admin Permission Control) or "roles" (Role Templates)
  const [activeMode, setActiveMode] = useState("admin-permissions");

  // State
  const [admins, setAdmins] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingPermissions, setSavingPermissions] = useState(false);

  // Selected Admin for Direct Permission Management
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [adminPermissions, setAdminPermissions] = useState([]);
  const [adminSearch, setAdminSearch] = useState("");
  const [permissionFilter, setPermissionFilter] = useState("");

  // Role Template modal states
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    permissions: [],
    status: "active",
  });

  // Assign Role modal state
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignForm, setAssignForm] = useState({
    userId: "",
    role: "",
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  // Fetch Admins, Roles, and Permissions from MongoDB
  const fetchData = async () => {
    setLoading(true);
    try {
      const [adminsRes, rolesRes, permsRes] = await Promise.all([
        axios.get(`${API}/getAllAdmins`, getAuthHeaders()).catch(() => ({ data: { success: false, data: [] } })),
        axios.get(`${API}/getAllRoles`, getAuthHeaders()).catch(() => ({ data: { success: false, data: [] } })),
        axios.get(`${API}/getPermissions`, getAuthHeaders()).catch(() => ({ data: { success: false, data: [] } })),
      ]);

      if (adminsRes.data?.success) {
        const adminList = adminsRes.data.data || [];
        // Filter to display non-superadmin and staff admin accounts
        const staffAdmins = adminList.filter((a) => a.role === "admin" || !a.isSuperAdmin);
        setAdmins(staffAdmins);

        // Keep currently selected admin updated or auto-select first admin
        if (selectedAdmin) {
          const updatedSelected = staffAdmins.find((a) => a._id === selectedAdmin._id);
          if (updatedSelected) {
            setSelectedAdmin(updatedSelected);
            setAdminPermissions(Array.isArray(updatedSelected.permissions) ? updatedSelected.permissions : []);
          }
        } else if (staffAdmins.length > 0) {
          setSelectedAdmin(staffAdmins[0]);
          setAdminPermissions(Array.isArray(staffAdmins[0].permissions) ? staffAdmins[0].permissions : []);
        }
      }

      if (rolesRes.data?.success) {
        setRoles(rolesRes.data.data || []);
      }

      if (permsRes.data?.success) {
        setPermissions(permsRes.data.data || []);
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to load permission data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter out superadmin governance permissions for regular admins
  const operationalPermissions = permissions.filter(
    (p) => p.category !== "SuperAdmin Governance" && p.category !== "Role"
  );

  // Group permissions by Module/Category
  const groupedPermissions = operationalPermissions.reduce((acc, perm) => {
    const cat = perm.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(perm);
    return acc;
  }, {});

  // Handle selecting an Admin
  const handleSelectAdmin = (admin) => {
    setSelectedAdmin(admin);
    setAdminPermissions(Array.isArray(admin.permissions) ? [...admin.permissions] : []);
  };

  // Toggle single permission for selected Admin
  const handleToggleAdminPermission = (permId) => {
    setAdminPermissions((prev) => {
      if (prev.includes(permId)) {
        return prev.filter((p) => p !== permId);
      } else {
        return [...prev, permId];
      }
    });
  };

  // Toggle all permissions in a specific module
  const handleToggleModulePermissions = (modulePerms) => {
    const moduleIds = modulePerms.map((p) => p.id);
    const allSelected = moduleIds.every((id) => adminPermissions.includes(id));

    setAdminPermissions((prev) => {
      if (allSelected) {
        return prev.filter((id) => !moduleIds.includes(id));
      } else {
        return Array.from(new Set([...prev, ...moduleIds]));
      }
    });
  };

  // Grant All Operational Permissions
  const handleGrantAllOperational = () => {
    const allIds = operationalPermissions.map((p) => p.id);
    setAdminPermissions(allIds);
    if (showToast) showToast("All operational permissions selected", "info");
  };

  // Clear all permissions (Zero Permissions)
  const handleClearAllPermissions = () => {
    setAdminPermissions([]);
    if (showToast) showToast("Cleared all permissions for this admin", "info");
  };

  // Save Permissions to MongoDB
  const handleSaveAdminPermissions = async () => {
    if (!selectedAdmin) {
      if (showToast) showToast("No admin user selected", "error");
      return;
    }

    setSavingPermissions(true);
    try {
      const res = await axios.put(
        `${API}/api/superadmin/admins/${selectedAdmin._id}/permissions`,
        { permissions: adminPermissions },
        getAuthHeaders()
      );

      if (res.data.success) {
        if (showToast) {
          showToast(
            `Permissions saved for ${selectedAdmin.name}! (${adminPermissions.length} granted)`,
            "success"
          );
        }

        // Notify active sessions immediately
        window.dispatchEvent(
          new CustomEvent("admin-permissions-updated", {
            detail: {
              ...selectedAdmin,
              permissions: adminPermissions,
            },
          })
        );

        // Update local admin record
        setAdmins((prev) =>
          prev.map((a) =>
            a._id === selectedAdmin._id ? { ...a, permissions: adminPermissions } : a
          )
        );
        setSelectedAdmin((prev) => ({ ...prev, permissions: adminPermissions }));
      }
    } catch (err) {
      if (showToast) showToast(err.response?.data?.message || "Failed to save permissions", "error");
    } finally {
      setSavingPermissions(false);
    }
  };

  // Filtered admins list
  const filteredAdmins = admins.filter(
    (a) =>
      a.name?.toLowerCase().includes(adminSearch.toLowerCase()) ||
      a.email?.toLowerCase().includes(adminSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner and Navigation Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              SuperAdmin Access Governance
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Strict Dynamic Role & Permission Control
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            SuperAdmin controls every permission explicitly. Admins possess zero access unless granted.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setActiveMode("admin-permissions")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeMode === "admin-permissions"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Admin Staff Permissions</span>
          </button>
          <button
            onClick={() => setActiveMode("roles")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeMode === "roles"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Role Templates</span>
          </button>
          <button
            onClick={fetchData}
            className="p-2 hover:bg-slate-200 text-slate-600 rounded-xl transition cursor-pointer ml-1"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-600" : ""}`} />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODE 1: SUPERADMIN -> ADMIN DIRECT PERMISSION MANAGER    */}
      {/* ======================================================== */}
      {activeMode === "admin-permissions" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Admin Staff Selector (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Select Admin User</h3>
                <p className="text-[11px] text-slate-500">Pick an admin to inspect or assign permissions</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
                {filteredAdmins.length} Staff
              </span>
            </div>

            {/* Admin Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff by name or email..."
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-indigo-500 font-medium"
              />
            </div>

            {/* Admins List */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredAdmins.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs italic">
                  No admin staff accounts found.
                </div>
              ) : (
                filteredAdmins.map((admin) => {
                  const isSelected = selectedAdmin?._id === admin._id;
                  const permCount = Array.isArray(admin.permissions) ? admin.permissions.length : 0;

                  return (
                    <div
                      key={admin._id}
                      onClick={() => handleSelectAdmin(admin)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-indigo-50/80 border-indigo-400 shadow-xs"
                          : "bg-white hover:bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs truncate">
                            {admin.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                              admin.status === "active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {admin.status || "active"}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">{admin.email}</div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            permCount > 0
                              ? "bg-indigo-100 text-indigo-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {permCount} perms
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Permission Matrix (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {selectedAdmin ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
                {/* Admin Header with Counter & Quick Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900">{selectedAdmin.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        Role: {selectedAdmin.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedAdmin.email} &bull; Currently granted:{" "}
                      <b className="text-indigo-600">{adminPermissions.length}</b> of{" "}
                      {operationalPermissions.length} operational permissions
                    </p>
                  </div>

                  {/* Top Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleGrantAllOperational}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Grant All
                    </button>
                    <button
                      onClick={handleClearAllPermissions}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Clear All (0)
                    </button>
                    <button
                      onClick={handleSaveAdminPermissions}
                      disabled={savingPermissions}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      {savingPermissions ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Permissions</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Filter input */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Quick filter permissions by name, category, or code..."
                    value={permissionFilter}
                    onChange={(e) => setPermissionFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                {/* Grouped Permission Accordion / Sections */}
                <div className="space-y-4">
                  {Object.entries(groupedPermissions).map(([category, perms]) => {
                    const filteredPerms = perms.filter(
                      (p) =>
                        p.name?.toLowerCase().includes(permissionFilter.toLowerCase()) ||
                        p.id?.toLowerCase().includes(permissionFilter.toLowerCase()) ||
                        category.toLowerCase().includes(permissionFilter.toLowerCase())
                    );

                    if (filteredPerms.length === 0) return null;

                    const allCatSelected = filteredPerms.every((p) =>
                      adminPermissions.includes(p.id)
                    );
                    const someCatSelected =
                      !allCatSelected &&
                      filteredPerms.some((p) => adminPermissions.includes(p.id));
                    const CatIcon = MODULE_ICONS[category] || ShieldCheck;

                    return (
                      <div
                        key={category}
                        className="p-4 bg-slate-50/70 border border-slate-200 rounded-2xl space-y-3"
                      >
                        {/* Module Header with Toggle */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                          <div className="flex items-center gap-2.5">
                            <span className="p-1.5 bg-white text-indigo-600 rounded-lg shadow-2xs border border-slate-200">
                              <CatIcon className="w-4 h-4" />
                            </span>
                            <span className="font-bold text-slate-800 text-xs sm:text-sm">
                              {category}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              ({filteredPerms.filter((p) => adminPermissions.includes(p.id)).length}/
                              {filteredPerms.length})
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleModulePermissions(filteredPerms)}
                            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                          >
                            {allCatSelected ? (
                              <>
                                <CheckSquare className="w-4 h-4 text-indigo-600" />
                                <span>Revoke All</span>
                              </>
                            ) : (
                              <>
                                <Square className="w-4 h-4 text-slate-400" />
                                <span>Grant All</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Permission Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {filteredPerms.map((perm) => {
                            const isChecked = adminPermissions.includes(perm.id);

                            return (
                              <div
                                key={perm.id}
                                onClick={() => handleToggleAdminPermission(perm.id)}
                                className={`p-3 rounded-xl border transition cursor-pointer flex items-start gap-2.5 ${
                                  isChecked
                                    ? "bg-indigo-50/90 border-indigo-300 text-indigo-950"
                                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100/50"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {}} // handled by parent div click
                                  className="w-4 h-4 rounded text-indigo-600 border-slate-300 mt-0.5 pointer-events-none"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold leading-snug">{perm.name}</div>
                                  <div className="text-[10px] font-mono text-slate-500 truncate">
                                    {perm.id}
                                  </div>
                                  {perm.description && (
                                    <div className="text-[11px] text-slate-500 leading-tight mt-1 line-clamp-2">
                                      {perm.description}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Sticky Bottom Save Bar */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    Changes apply immediately across all staff sessions upon saving.
                  </div>
                  <button
                    onClick={handleSaveAdminPermissions}
                    disabled={savingPermissions}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold transition shadow-md shadow-indigo-600/30 cursor-pointer"
                  >
                    {savingPermissions ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Permissions for {selectedAdmin.name}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400 space-y-3">
                <Users className="w-12 h-12 mx-auto text-slate-300" />
                <h4 className="text-base font-bold text-slate-700">No Admin Selected</h4>
                <p className="text-xs max-w-sm mx-auto">
                  Please pick an admin user from the left list to review and update their permissions.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODE 2: ROLE TEMPLATES MANAGEMENT (ORIGINAL TEMPLATES)   */}
      {/* ======================================================== */}
      {activeMode === "roles" && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Configured Role Profiles</h3>
              <p className="text-xs text-slate-500">Manage reusable permission bundles</p>
            </div>
            <button
              onClick={() => {
                setEditingRole(null);
                setRoleForm({
                  name: "",
                  description: "",
                  permissions: [],
                  status: "active",
                });
                setShowRoleModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Role Template</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {roles.map((role) => (
              <div
                key={role._id}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 card-hover"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-black text-slate-900 text-base">{role.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${
                        role.status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {role.status || "active"}
                    </span>
                  </div>
                  {role.description && (
                    <p className="text-xs text-slate-500 line-clamp-2">{role.description}</p>
                  )}
                  <div className="mt-3 text-xs font-bold text-indigo-700">
                    Granted Permissions:{" "}
                    <span className="font-mono">{role.permissions?.length || 0}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => {
                      setEditingRole(role);
                      setRoleForm({
                        name: role.name || "",
                        description: role.description || "",
                        permissions: Array.isArray(role.permissions) ? role.permissions : [],
                        status: role.status || "active",
                      });
                      setShowRoleModal(true);
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Permissions</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Role Edit Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {editingRole ? `Edit Role: ${editingRole.name}` : "Create Role Template"}
              </h3>
              <button
                onClick={() => setShowRoleModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Role Name</label>
                <input
                  type="text"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                  placeholder="e.g. Verification Officer"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  placeholder="Responsibilities and access scope..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 h-20"
                />
              </div>

              {/* Permission Checkboxes for Role */}
              <div className="space-y-3 pt-2">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px] block">
                  Select Included Permissions
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {operationalPermissions.map((p) => {
                    const isChecked = roleForm.permissions.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setRoleForm((prev) => ({
                            ...prev,
                            permissions: isChecked
                              ? prev.permissions.filter((id) => id !== p.id)
                              : [...prev.permissions, p.id],
                          }));
                        }}
                        className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center gap-2 ${
                          isChecked
                            ? "bg-indigo-50 border-indigo-300 text-indigo-950 font-bold"
                            : "bg-white border-slate-200 text-slate-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="w-3.5 h-3.5 rounded text-indigo-600 border-slate-300 pointer-events-none"
                        />
                        <span className="truncate">{p.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50/50">
              <button
                onClick={() => setShowRoleModal(false)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    if (editingRole) {
                      await axios.put(
                        `${API}/updateRole/${editingRole._id}`,
                        roleForm,
                        getAuthHeaders()
                      );
                      if (showToast) showToast("Role updated!", "success");
                    } else {
                      await axios.post(`${API}/addRole`, roleForm, getAuthHeaders());
                      if (showToast) showToast("Role created!", "success");
                    }
                    setShowRoleModal(false);
                    fetchData();
                  } catch (err) {
                    if (showToast)
                      showToast(err.response?.data?.message || "Failed to save role", "error");
                  }
                }}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Save Role Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
