import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { UsersRepository } from '../../users/repository/users.repository.js';
import { isInstitutionBlocked, type User } from '../../users/user.interface.js';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super({ realm: 'notify' });
    registry.registerProvider(this, { order: 1 });
  }

  async validate({ sub }: JwtClaims) {
    if (!sub) return null;
    const user = await this.usersRepository.findById(sub);
    return user && !isInstitutionBlocked(user) ? user : null;
  }
}
