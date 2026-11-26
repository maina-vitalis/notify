import type { InstitutionRole } from "../types/members.types";

export const ROLE_OPTIONS: { value: InstitutionRole; label: string }[] = [
  { value: "trainee", label: "Trainee" },
  { value: "trainer", label: "Trainer" },
  { value: "hod", label: "Head of Department (HOD)" },
  { value: "dean", label: "Dean" },
  { value: "deputy_principal", label: "Deputy Principal" },
  { value: "principal", label: "Principal" },
  { value: "admin", label: "Administrator" },
];

export function getRoleColorClass(role: InstitutionRole): string {
  switch (role) {
    case "admin":
      return "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800";
    case "principal":
    case "deputy_principal":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
    case "dean":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    case "hod":
      return "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800";
    case "trainer":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    case "trainee":
    default:
      return "bg-slate-100 text-slate-800 dark:bg-slate-800/80 dark:text-slate-300 border-slate-200 dark:border-slate-700";
  }
}
