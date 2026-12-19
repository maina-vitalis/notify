import { Policy } from '@nestjs/authorization';
import type { User } from '../modules/users/user.interface.js';

/** Platform-wide abilities, held only by the super admin. */
@Policy()
export class PlatformPolicy {
  /** Provision institutions, change their status, see every user and invite. */
  administer(user: User | null): boolean {
    return user?.platformRole === 'super_admin';
  }
}
