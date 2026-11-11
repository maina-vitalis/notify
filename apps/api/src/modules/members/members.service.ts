import { Inject, Injectable } from '@nestjs/common';
import { DB } from '../../database/database.module.js';

@Injectable()
export class MembersService {
  constructor(
    @Inject(DB)
    private readonly db: typeof import('../../database/db.js'),
  ) {}

  async completeRegistration() {
    return {
      message: 'hello world',
    };
  }
}
