import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

const ROLE_RANK: Record<string, number> = {
  admin: 7,
  principal: 6,
  deputy_principal: 5,
  dean: 4,
  hod: 3,
  trainer: 2,
  trainee: 1,
};

//all roles
export const ALL_ROLES = [
  { value: "principal", label: "Principal" },
  { value: "deputy_principal", label: "Deputy Principal" },
  { value: "dean", label: "Dean" },
  { value: "hod", label: "HOD" },
  { value: "trainer", label: "Trainer / Instructor" },
  { value: "trainee", label: "Trainee / Student" },
];

export function useMemoPermissions() {
  const member = useMobileAuthStore((s) => s.member);
  const currentRole = member?.role.toLowerCase() || "trainee";

  const currentRank = ROLE_RANK[currentRole] ?? 0;

  const canCreateMemo = currentRank >= ROLE_RANK.hod;

  const availableTargetRoles = ALL_ROLES.filter(
    (r) => (ROLE_RANK[r.value] ?? 99) < currentRank,
  );

  return {
    currentRole,
    canCreateMemo,
    availableTargetRoles,
  };
}
