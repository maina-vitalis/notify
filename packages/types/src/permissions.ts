import { InstitutionRole } from "./roles.js";

export const PERMISSIONS = [
  // Memos
  "memo:create",
  "memo:read",
  "memo:update",
  "memo:delete",
  "memo:broadcast",

  // Departments
  "department:create",
  "department:update",
  "department:delete",
  "department:assign_members",

  // Member Management & Promotion
  "member:invite",
  "member:remove",
  "member:update_role",
] as const;

//union type of all the permissions
export type Permission = (typeof PERMISSIONS)[number];

// Static capability matrix mapping each role to its granted permissions
export const DEFAULT_ROLE_PERMISSIONS: Record<
  InstitutionRole,
  readonly Permission[]
> = {
  admin: [
    "memo:create",
    "memo:read",
    "memo:update",
    "memo:delete",
    "memo:broadcast",
    "department:create",
    "department:update",
    "department:delete",
    "department:assign_members",
    "member:invite",
    "member:remove",
    "member:update_role",
  ],
  principal: [
    "memo:create",
    "memo:read",
    "memo:update",
    "memo:delete",
    "memo:broadcast",
    "department:create",
    "department:update",
    "department:delete",
    "department:assign_members",
    "member:invite",
    "member:remove",
    "member:update_role",
  ],
  deputy_principal: [
    "memo:create",
    "memo:read",
    "memo:update",
    "memo:broadcast",
    "department:assign_members",
    "member:invite",
  ],
  dean: [
    "memo:create",
    "memo:read",
    "memo:broadcast",
    "department:assign_members",
  ],
  hod: ["memo:create", "memo:read"],
  trainee: ["memo:read"],
} as const;

//permission check
export function hasPermission(role: InstitutionRole, permission: Permission) {
  const rolePermissions = DEFAULT_ROLE_PERMISSIONS[role] || [];
  return rolePermissions.includes(permission);
}
