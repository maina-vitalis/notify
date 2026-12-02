export interface Department {
  id: string;
  institutionId: string;
  name: string;
  code: string;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Compact shape embedded in member and auth payloads */
export interface DepartmentSummary {
  id: string;
  name: string;
  code: string;
}

export interface DepartmentPayload {
  name: string;
  code: string;
}
