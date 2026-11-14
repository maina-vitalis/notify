import type { ProvisionInstitutionSchemaType } from "../schemas/provision-institution.schema";

export type ProvisionInstitutionFormData = ProvisionInstitutionSchemaType;

export interface ProvisionInstitutionPayload {
  name: string;
  slug: string;
  code: string;
  adminEmail: string;
  domain: string;
}

export interface ProvisionInstitutionResponse {
  organizationId: string;
  institutionId: string;
  status: "pending" | "active" | "closed" | string;
}

export interface InstitutionItem {
  id: string;
  organizationId: string;
  name: string;
  plan: string;
  status: string;
  createdAt: string;
}
