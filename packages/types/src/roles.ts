export const INSTITUTION_ROLES = [
  "admin",
  "principal",
  "deputy_principal",
  "dean",
  "hod",
  "trainee",
] as const;

//type of the roles
export type InstitutionRole = (typeof INSTITUTION_ROLES)[number];

//assign the role weights
export const ROLE_HIERARCHY_RANK: Record<InstitutionRole, number> = {
  admin: 60,
  principal: 50,
  deputy_principal: 40,
  dean: 30,
  hod: 20,
  trainee: 10,
} as const;

//clean Human readable names
export const ROLE_DISPLAY_NAMES: Record<InstitutionRole, string> = {
  admin: "Admin",
  principal: "Principal",
  dean: "Dean",
  deputy_principal: "Deputy Principal",
  hod: "Head of Department",
  trainee: "Trainee",
};

//Directional Logic .. No sending memos upwards or sideways
export function getEligibleRoles(
  senderRole: InstitutionRole,
): InstitutionRole[] {
  const senderWeight = ROLE_HIERARCHY_RANK[senderRole];
  return INSTITUTION_ROLES.filter(
    (role) => ROLE_HIERARCHY_RANK[role] < senderWeight,
  );
}

//nest js validation
export function canSendMemos(
  senderRole: InstitutionRole,
  targetRoles: InstitutionRole[],
) {
  if (targetRoles.length === 0) return false;
  const allowed = new Set(getEligibleRoles(senderRole));
  return targetRoles.every((role) => allowed.has(role));
}
