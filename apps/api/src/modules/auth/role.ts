// src/auth/roles.ts
export const PLATFORM_ROLES = {
  USER: 'user',
  ADMIN: 'admin', // super admin
} as const;

// roles can be stored as "admin,sale", so never compare with ===
export const hasRole = (stored: string | null | undefined, role: string) =>
  (stored ?? '')
    .split(',')
    .map((r) => r.trim())
    .includes(role);
