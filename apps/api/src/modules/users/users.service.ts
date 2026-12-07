import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import type { User } from './user.interface.js';
import { UpdateMeDTO } from './dto/update-me.dto.js';
import { BadRequestException, Injectable } from '@nestjs/common';
import { member, user } from '../../database/schema/index.js';
import { eq } from 'drizzle-orm';

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  /** Updates the caller's display name and/or their urgent-only push preference. */
  async updateMe(current: User, { name, notifyUrgentOnly }: UpdateMeDTO) {
    if (notifyUrgentOnly !== undefined && !current.memberId) {
      throw new BadRequestException(
        'Only institution members have notification preferences.',
      );
    }

    return this.db.transaction(async (tx) => {
      const [updatedUser] = name
        ? await tx
            .update(user)
            .set({ name })
            .where(eq(user.id, current.id))
            .returning({ name: user.name })
        : [{ name: current.name }];

      const [updatedMember] =
        notifyUrgentOnly !== undefined
          ? await tx
              .update(member)
              .set({ notifyUrgentOnly })
              .where(eq(member.userId, current.id))
              .returning({ notifyUrgentOnly: member.notifyUrgentOnly })
          : [null];

      return {
        name: updatedUser.name,
        notifyUrgentOnly: updatedMember?.notifyUrgentOnly,
      };
    });
  }
}
