import { Institution } from '../../database/schema/index.js';
import { Member } from '../../database/schema/member-schema.js';

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  platformRole: 'user' | 'super_admin';
  institutionId?: string;
  memberId?: string;
  memberRole?: Member['role'];
  institutionStatus?: Institution['status'];
}

export function isInstitutionBlocked(user: Pick<User, 'institutionStatus'>) {
  return (
    user.institutionStatus === 'suspended' ||
    user.institutionStatus === 'closed'
  );
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
