import type { LoginSchemaType } from "../schemas/login.schema";

export type SuperAdminLoginCredentials = LoginSchemaType;

export interface AuthState {
  isLoading: boolean;
  error?: string | null;
  success?: boolean;
}
