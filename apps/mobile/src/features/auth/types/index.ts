export interface SignInFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignInFormErrors {
  email?: string;
  password?: string;
  general?: string;
}
