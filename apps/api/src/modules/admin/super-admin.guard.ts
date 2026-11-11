import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class superAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
      throw new ForbiddenException('Super admin access required');
    }

    req.platformAdmin = user;
    return true;
  }
}
