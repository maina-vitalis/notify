import { apiClient, type ApiClient } from "../client";
import type { RequestOptions } from "../types";

export interface SuperAdminPingResponse {
  ok: boolean;
  email: string;
}

export class SuperAdminService {
  constructor(private readonly client: ApiClient = apiClient) {}

  /**
   * Health check and super-admin session verification.
   * Calls GET /admin/ping guarded by superAdminGuard.
   */
  async ping(options?: RequestOptions): Promise<SuperAdminPingResponse> {
    return this.client.get<SuperAdminPingResponse>("/admin/ping", options);
  }
}

export const superAdminService = new SuperAdminService();
