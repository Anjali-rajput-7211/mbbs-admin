// ==========================================
// CENTRAL ADMIN PERMISSION UTILITY
// MBBS Counselling Management System - Strict Dynamic RBAC
// ==========================================

import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// SuperAdmin-only governance permissions (Admins never have these)
const SUPERADMIN_ONLY_PERMS = [
  "view_roles",
  "create_roles",
  "edit_roles",
  "delete_roles",
  "manage_roles",
];

/**
 * Builds module-scoped aliases for a given permission ID
 * Bidirectionally converts between dot notation and underscore notation
 */
export const getPermissionAliases = (permissionId) => {
  if (!permissionId) return [];
  const aliases = new Set([permissionId]);

  // Dot notation conversion (e.g. students.view -> view_students, students.create -> create_students / add_students)
  if (permissionId.includes(".")) {
    const [mod, act] = permissionId.split(".");
    let verb = act;
    if (act === "edit") verb = "edit";
    if (act === "create") verb = "create";
    if (act === "delete") verb = "delete";
    if (act === "view") verb = "view";
    aliases.add(`${verb}_${mod}`);
    if (act === "create") aliases.add(`add_${mod}`);
    if (act === "edit") aliases.add(`update_${mod}`);
  }

  // Underscore notation conversion (e.g. view_students -> students.view, add_students -> students.create)
  if (permissionId.includes("_")) {
    const parts = permissionId.split("_");
    const verb = parts[0];
    const mod = parts.slice(1).join("_");
    let act = verb;
    if (verb === "add") act = "create";
    if (verb === "update") act = "edit";
    aliases.add(`${mod}.${act}`);
    if (verb === "create") aliases.add(`add_${mod}`);
    if (verb === "edit") aliases.add(`update_${mod}`);
  }

  // Module-specific exact mappings:
  // Students
  if (permissionId === "students.view" || permissionId === "view_students") {
    aliases.add("students.view");
    aliases.add("view_students");
  }
  if (permissionId === "students.viewDetails") {
    aliases.add("students.viewDetails");
    aliases.add("students.view");
    aliases.add("view_students");
  }
  if (permissionId === "students.create" || permissionId === "create_students" || permissionId === "add_students") {
    aliases.add("students.create");
    aliases.add("create_students");
    aliases.add("add_students");
  }
  if (permissionId === "students.edit" || permissionId === "edit_students" || permissionId === "update_students") {
    aliases.add("students.edit");
    aliases.add("edit_students");
    aliases.add("update_students");
  }
  if (permissionId === "students.delete" || permissionId === "delete_students") {
    aliases.add("students.delete");
    aliases.add("delete_students");
  }

  // Universities
  if (permissionId === "universities.view" || permissionId === "view_universities") {
    aliases.add("universities.view");
    aliases.add("view_universities");
  }
  if (permissionId === "universities.viewDetails") {
    aliases.add("universities.viewDetails");
    aliases.add("universities.view");
    aliases.add("view_universities");
  }
  if (permissionId === "universities.create" || permissionId === "create_universities" || permissionId === "add_universities") {
    aliases.add("universities.create");
    aliases.add("create_universities");
    aliases.add("add_universities");
  }
  if (permissionId === "universities.edit" || permissionId === "edit_universities" || permissionId === "update_universities") {
    aliases.add("universities.edit");
    aliases.add("edit_universities");
    aliases.add("update_universities");
  }
  if (permissionId === "universities.delete" || permissionId === "delete_universities") {
    aliases.add("universities.delete");
    aliases.add("delete_universities");
  }

  // Colleges
  if (permissionId === "colleges.view" || permissionId === "view_colleges") {
    aliases.add("colleges.view");
    aliases.add("view_colleges");
  }
  if (permissionId === "colleges.viewDetails") {
    aliases.add("colleges.viewDetails");
    aliases.add("colleges.view");
    aliases.add("view_colleges");
  }
  if (permissionId === "colleges.create" || permissionId === "create_colleges" || permissionId === "add_colleges") {
    aliases.add("colleges.create");
    aliases.add("create_colleges");
    aliases.add("add_colleges");
  }
  if (permissionId === "colleges.edit" || permissionId === "edit_colleges" || permissionId === "update_colleges") {
    aliases.add("colleges.edit");
    aliases.add("edit_colleges");
    aliases.add("update_colleges");
  }
  if (permissionId === "colleges.delete" || permissionId === "delete_colleges") {
    aliases.add("colleges.delete");
    aliases.add("delete_colleges");
  }

  // Courses & Degrees
  if (permissionId === "courses.view" || permissionId === "view_courses" || permissionId === "view_degrees" || permissionId === "degrees.view") {
    aliases.add("courses.view");
    aliases.add("view_courses");
    aliases.add("view_degrees");
    aliases.add("degrees.view");
  }
  if (permissionId === "courses.create" || permissionId === "create_courses" || permissionId === "create_degrees" || permissionId === "add_courses" || permissionId === "add_degrees") {
    aliases.add("courses.create");
    aliases.add("create_courses");
    aliases.add("add_courses");
    aliases.add("create_degrees");
    aliases.add("add_degrees");
  }
  if (permissionId === "courses.edit" || permissionId === "edit_courses" || permissionId === "edit_degrees" || permissionId === "update_courses" || permissionId === "update_degrees") {
    aliases.add("courses.edit");
    aliases.add("edit_courses");
    aliases.add("update_courses");
    aliases.add("edit_degrees");
    aliases.add("update_degrees");
  }
  if (permissionId === "courses.delete" || permissionId === "delete_courses" || permissionId === "delete_degrees") {
    aliases.add("courses.delete");
    aliases.add("delete_courses");
    aliases.add("delete_degrees");
  }

  // Streams
  if (permissionId === "streams.view" || permissionId === "view_streams") {
    aliases.add("streams.view");
    aliases.add("view_streams");
  }
  if (permissionId === "streams.create" || permissionId === "create_streams" || permissionId === "add_streams") {
    aliases.add("streams.create");
    aliases.add("create_streams");
    aliases.add("add_streams");
  }
  if (permissionId === "streams.edit" || permissionId === "edit_streams" || permissionId === "update_streams") {
    aliases.add("streams.edit");
    aliases.add("edit_streams");
    aliases.add("update_streams");
  }
  if (permissionId === "streams.delete" || permissionId === "delete_streams") {
    aliases.add("streams.delete");
    aliases.add("delete_streams");
  }

  // Specializations
  if (permissionId === "specializations.view" || permissionId === "view_specializations") {
    aliases.add("specializations.view");
    aliases.add("view_specializations");
  }
  if (permissionId === "specializations.create" || permissionId === "create_specializations" || permissionId === "add_specializations") {
    aliases.add("specializations.create");
    aliases.add("create_specializations");
    aliases.add("add_specializations");
  }
  if (permissionId === "specializations.edit" || permissionId === "edit_specializations" || permissionId === "update_specializations") {
    aliases.add("specializations.edit");
    aliases.add("edit_specializations");
    aliases.add("update_specializations");
  }
  if (permissionId === "specializations.delete" || permissionId === "delete_specializations") {
    aliases.add("specializations.delete");
    aliases.add("delete_specializations");
  }

  // Counselling Requests
  if (permissionId === "counsellingRequests.view" || permissionId === "view_counselling") {
    aliases.add("counsellingRequests.view");
    aliases.add("view_counselling");
  }
  if (permissionId === "counsellingRequests.viewDetails") {
    aliases.add("counsellingRequests.viewDetails");
    aliases.add("counsellingRequests.view");
    aliases.add("view_counselling");
  }
  if (
    permissionId === "counsellingRequests.updateStatus" ||
    permissionId === "manage_counselling" ||
    permissionId === "edit_counselling"
  ) {
    aliases.add("counsellingRequests.updateStatus");
    aliases.add("manage_counselling");
    aliases.add("edit_counselling");
  }
  if (permissionId === "counsellingRequests.updatePriority") {
    aliases.add("counsellingRequests.updatePriority");
    aliases.add("manage_counselling");
  }

  // Counselling Assignments
  if (
    permissionId === "counsellingAssignments.view" ||
    permissionId === "view_counselling_assignments" ||
    permissionId === "view_counselling"
  ) {
    aliases.add("counsellingAssignments.view");
    aliases.add("view_counselling_assignments");
    aliases.add("view_counselling");
    aliases.add("counsellingRequests.view");
  }
  if (
    permissionId === "counsellingAssignments.viewDetails" ||
    permissionId === "view_counselling_assignments"
  ) {
    aliases.add("counsellingAssignments.viewDetails");
    aliases.add("counsellingAssignments.view");
    aliases.add("view_counselling_assignments");
    aliases.add("view_counselling");
  }
  if (
    permissionId === "counsellingAssignments.create" ||
    permissionId === "assign_counsellor" ||
    permissionId === "create_counselling_assignments" ||
    permissionId === "manage_counselling"
  ) {
    aliases.add("counsellingAssignments.create");
    aliases.add("assign_counsellor");
    aliases.add("create_counselling_assignments");
    aliases.add("manage_counselling");
  }
  if (
    permissionId === "counsellingAssignments.reassign" ||
    permissionId === "reassign_counsellor" ||
    permissionId === "manage_counselling"
  ) {
    aliases.add("counsellingAssignments.reassign");
    aliases.add("reassign_counsellor");
    aliases.add("manage_counselling");
  }
  if (
    permissionId === "counsellingAssignments.complete" ||
    permissionId === "complete_counselling_assignment" ||
    permissionId === "manage_counselling"
  ) {
    aliases.add("counsellingAssignments.complete");
    aliases.add("complete_counselling_assignment");
    aliases.add("manage_counselling");
  }

  // Follow-ups
  if (
    permissionId === "followUps.view" ||
    permissionId === "view_followups" ||
    permissionId === "counsellingAssignments.view" ||
    permissionId === "counsellingRequests.view"
  ) {
    aliases.add("followUps.view");
    aliases.add("view_followups");
    aliases.add("counsellingAssignments.view");
    aliases.add("counsellingRequests.view");
  }
  if (
    permissionId === "followUps.create" ||
    permissionId === "create_followups" ||
    permissionId === "counsellingAssignments.create"
  ) {
    aliases.add("followUps.create");
    aliases.add("create_followups");
    aliases.add("counsellingAssignments.create");
  }
  if (permissionId === "followUps.edit" || permissionId === "edit_followups") {
    aliases.add("followUps.edit");
    aliases.add("edit_followups");
    aliases.add("counsellingAssignments.create");
  }
  if (permissionId === "followUps.complete" || permissionId === "complete_followups") {
    aliases.add("followUps.complete");
    aliases.add("complete_followups");
    aliases.add("counsellingAssignments.complete");
  }
  if (permissionId === "followUps.cancel" || permissionId === "cancel_followups") {
    aliases.add("followUps.cancel");
    aliases.add("cancel_followups");
  }
  if (permissionId === "followUps.reassign" || permissionId === "reassign_followups") {
    aliases.add("followUps.reassign");
    aliases.add("reassign_followups");
    aliases.add("counsellingAssignments.reassign");
  }

  // Email Templates
  if (permissionId === "emailTemplates.view" || permissionId === "view_email_templates") {
    aliases.add("emailTemplates.view");
    aliases.add("view_email_templates");
  }
  if (permissionId === "emailTemplates.create" || permissionId === "create_email_templates" || permissionId === "add_email_templates") {
    aliases.add("emailTemplates.create");
    aliases.add("create_email_templates");
    aliases.add("add_email_templates");
  }
  if (permissionId === "emailTemplates.edit" || permissionId === "edit_email_templates" || permissionId === "update_email_templates") {
    aliases.add("emailTemplates.edit");
    aliases.add("edit_email_templates");
    aliases.add("update_email_templates");
  }
  if (permissionId === "emailTemplates.delete" || permissionId === "delete_email_templates") {
    aliases.add("emailTemplates.delete");
    aliases.add("delete_email_templates");
  }
  if (permissionId === "emailTemplates.send" || permissionId === "send_emails") {
    aliases.add("emailTemplates.send");
    aliases.add("send_emails");
  }

  // Contact Messages
  if (permissionId === "contacts.view" || permissionId === "view_contacts") {
    aliases.add("contacts.view");
    aliases.add("view_contacts");
  }
  if (permissionId === "contacts.viewDetails") {
    aliases.add("contacts.viewDetails");
    aliases.add("contacts.view");
    aliases.add("view_contacts");
  }

  // Reports
  if (permissionId === "reports.view" || permissionId === "view_reports" || permissionId === "view_analytics") {
    aliases.add("reports.view");
    aliases.add("view_reports");
    aliases.add("view_analytics");
  }
  if (permissionId === "reports.export" || permissionId === "export_reports") {
    aliases.add("reports.export");
    aliases.add("export_reports");
  }

  // Dashboard
  if (permissionId === "dashboard.view" || permissionId === "view_dashboard") {
    aliases.add("dashboard.view");
    aliases.add("view_dashboard");
  }
  if (permissionId === "dashboard.statistics.view" || permissionId === "view_statistics") {
    aliases.add("dashboard.statistics.view");
    aliases.add("view_statistics");
    aliases.add("dashboard.view");
  }

  return Array.from(aliases);
};

/**
 * Check if the given admin user has permission for an operation
 */
export const checkUserPermission = (admin, permissionId) => {
  if (!admin) return false;
  const isSuperAdmin =
    admin.role === "superAdmin" ||
    admin.isSuperAdmin === true ||
    (admin.email && (admin.email.toLowerCase() === "superadmin@medcounsel.org" || admin.email.toLowerCase() === "vijaydinodia548@gmail.com"));

  if (isSuperAdmin) return true;
  if (!permissionId) return true;

  // Regular admin cannot access SuperAdmin governance
  if (SUPERADMIN_ONLY_PERMS.includes(permissionId)) {
    return false;
  }

  const userPerms = Array.isArray(admin.permissions) ? admin.permissions : [];
  if (userPerms.length === 0) {
    return false;
  }

  const aliases = getPermissionAliases(permissionId);
  return aliases.some((p) => userPerms.includes(p));
};

/**
 * Refreshes the currently stored admin user profile & permissions from backend MongoDB
 */
export const syncAdminProfile = async () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const res = await axios.get(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.data?.success && res.data?.user) {
      const freshUser = res.data.user;
      localStorage.setItem("admin", JSON.stringify(freshUser));
      window.dispatchEvent(new CustomEvent("admin-permissions-updated", { detail: freshUser }));
      return freshUser;
    }
  } catch (err) {
    // Session expired or unreachable
  }
  return null;
};

