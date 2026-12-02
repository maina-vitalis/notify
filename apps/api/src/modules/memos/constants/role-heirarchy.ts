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

//deans and above can target any department; HODs only their own
export function canTargetAnyDepartment(senderRole: string) {
  return (ROLE_HEIRACHY[senderRole] ?? 0) >= ROLE_HEIRACHY.dean;
}

interface MemoAudience {
  targetScope: string;
  targetRoles: string[] | null;
  targetDepartmentIds: string[] | null;
}

//whether a member with this role and departments is in a memo's audience
export function isMemoVisibleTo(
  memo: MemoAudience,
  memberRole: string,
  memberDepartmentIds: string[],
) {
  if (memo.targetScope === 'all') return true;

  if (!(memo.targetRoles ?? []).includes(memberRole)) return false;

  const targetDepartmentIds = memo.targetDepartmentIds ?? [];
  if (!targetDepartmentIds.length) return true;

  return memberDepartmentIds.some((id) => targetDepartmentIds.includes(id));
}
