// The app has three roles: resident, officer and admin.
//
// Officers and admins are both "staff" and can do the same day-to-day work.
// The only difference is that admins also manage staff accounts.
//
// Older accounts may still be stored as "developer" or "superadmin". They
// count as admins (see migrations/reduce_staff_roles.sql).
const LEGACY_ADMIN_ROLES = ["developer", "superadmin"];

export const STAFF_ROLES = ["officer", "admin"];

export const normalizeRole = (role) =>
  LEGACY_ADMIN_ROLES.includes(role) ? "admin" : role;

export const isStaff = (role) => STAFF_ROLES.includes(normalizeRole(role));

export const isAdmin = (role) => normalizeRole(role) === "admin";
