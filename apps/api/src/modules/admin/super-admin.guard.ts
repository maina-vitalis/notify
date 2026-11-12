import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    console.log(user);

    if (!user || user.platformRole !== 'super_admin') {
      throw new ForbiddenException('Super admin access required');
    }

    req.platformAdmin = user;
    return true;
  }
}
