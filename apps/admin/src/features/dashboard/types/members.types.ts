import type { DepartmentSummary } from "@/features/departments/types/departments.types";

export type InstitutionRole =
  | "admin"
  | "principal"
  | "deputy_principal"
  | "dean"
  | "hod"
  | "trainer"
  | "trainee";

export interface MemberUser {
  id: string;
  name: string;
  email: string;
  platformRole?: string;
  image?: string | null;
  createdAt?: string;
}

export interface InstitutionMember {
  id: string;
  institutionId: string;
  userId: string;
  role: InstitutionRole;
  createdAt: string;
  updatedAt: string;
  user: MemberUser;
  departments: DepartmentSummary[];
}

export interface InstitutionDomain {
  id: string;
  institutionId: string;
  domain: string;
  createdAt: string;
}
