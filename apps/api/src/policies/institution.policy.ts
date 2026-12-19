import { Policy } from '@nestjs/authorization';
import type { User } from '../modules/users/user.interface.js';

/**
 * Abilities inside one institution. Role-only checks: record checks (memo
 * author, HOD departments, same-institution targets) stay in the services.
 */
@Policy()
export class InstitutionPolicy {
  /** Manage the caller's own institution: members, roles, departments, memo oversight. */
  administer(user: User | null): boolean {
    return Boolean(user?.institutionId && user.memberRole === 'admin');
  }

  /**
   * Domains decide which institution a sign-up joins, so only the super admin
   * or an admin of that institution itself may touch them.
   */
  manageDomains(user: User | null, institutionId: string): boolean {
    if (user?.platformRole === 'super_admin') return true;
    return this.administer(user) && user?.institutionId === institutionId;
  }
}
