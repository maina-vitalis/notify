import type { ProvisionInstitutionSchemaType } from "../schemas/provision-institution.schema";

export type ProvisionInstitutionFormData = ProvisionInstitutionSchemaType;

export interface ProvisionInstitutionPayload {
  name: string;
  slug: string;
  code: string;
  adminEmail: string;
  domain: string;
}

/** POST /institutions/provision */
export interface ProvisionInstitutionResponse {
  message: string;
  institutionId: string;
  institutionName: string;
  adminEmail: string;
}

/** Lifecycle of an institution; suspended and closed block all of its members. */
export type InstitutionStatus = "pending" | "active" | "suspended" | "closed";

/** Statuses a super-admin can set by hand (pending → active only happens via the invite). */
export type SettableInstitutionStatus = Exclude<InstitutionStatus, "pending">;

export type InstitutionPlan = "free" | "standard" | "pro" | "custom";

/** One row of GET /admin/institutions */
export interface InstitutionRow {
  id: string;
  name: string;
  code: string;
  slug: string;
  status: InstitutionStatus;
  plan: InstitutionPlan;
  createdAt: string;
  memberCount: number;
  adminEmail: string | null;
}
