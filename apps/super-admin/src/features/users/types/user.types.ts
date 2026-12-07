import type { InstitutionStatus } from "@/features/institutions/types/institution.types";

export type MemberRole =
  | "admin"
  | "principal"
  | "deputy_principal"
  | "dean"
  | "hod"
  | "trainer"
  | "trainee";

/** One row of GET /admin/users; institution fields are null for a user with no membership. */
export interface UserRow {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  role: MemberRole | null;
  institutionId: string | null;
  institutionName: string | null;
  institutionStatus: InstitutionStatus | null;
}

/** Query for GET /admin/users */
export interface ListUsersParams {
  search?: string;
  institutionId?: string;
  page: number;
  pageSize: number;
}

/** One server-side page of users. */
export interface UsersPage {
  data: UserRow[];
  total: number;
  page: number;
  pageSize: number;
}
