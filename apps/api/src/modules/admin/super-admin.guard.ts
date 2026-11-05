import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { auth } from '../auth/auth.js';
import { fromNodeHeaders } from 'better-auth/node';
import { hasRole, PLATFORM_ROLES } from '../auth/role.js';

@Injectable()
export class superAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !hasRole(session.user.role, PLATFORM_ROLES.ADMIN)) {
      throw new ForbiddenException('Super admin access required');
    }

    req.platformAdmin = session.user;
    return true;
  }
}
