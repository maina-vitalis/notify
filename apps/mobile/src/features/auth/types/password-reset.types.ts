export interface PasswordResetResponse {
  success: boolean;
  message: string;
}

/** What the API's /auth/reset-password expects: the form's values plus the email from the route. */
export interface ResetPasswordData {
  email: string;
  code: string;
  newPassword: string;
}
