import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { isInstitutionBlocked, type User } from '../../users/user.interface.js';
import { UsersRepository } from '../../users/repository/users.repository.js';

@Injectable()
export class SessionAuth extends SessionCookieProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 0 });
  }

  async validate(session: SessionRecord) {
    const user = await this.usersRepository.findById(session.userId);
    return user && !isInstitutionBlocked(user) ? user : null;
  }
}
