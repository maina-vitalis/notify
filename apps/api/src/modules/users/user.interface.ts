export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  platformRole: 'user' | 'super_admin';
  institutionId?: string;
  memberId?: string;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
