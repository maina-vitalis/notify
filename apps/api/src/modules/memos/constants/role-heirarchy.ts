export const ROLE_HEIRACHY: Record<string, number> = {
  admin: 7,
  principal: 6,
  deputy_principal: 5,
  dean: 4,
  hod: 3,
  trainer: 2,
  trainee: 1,
};

export const CREATOR_ROLES = [
  'admin',
  'principal',
  'deputy_principal',
  'dean',
  'hod',
] as const;

//get valid roles below the sender
export function getValidroles(senderRole: string): string[] {
  const senderRank = ROLE_HEIRACHY[senderRole] ?? 0;
  return Object.keys(ROLE_HEIRACHY).filter(
    (role) => ROLE_HEIRACHY[role] < senderRank,
  );
}

//validating that the targetroles are below the sender
export function canTargetRoles(senderRole: string, targetRoles: string[]) {
  //reject if sender is trainer or trainee
  const senderRank = ROLE_HEIRACHY[senderRole];
  if (senderRank < ROLE_HEIRACHY.hod) {
    return false;
  }

  return targetRoles.every((role) => (ROLE_HEIRACHY[role] ?? 99) < senderRank);
}
