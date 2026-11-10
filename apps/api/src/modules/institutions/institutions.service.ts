import { Inject, Injectable } from '@nestjs/common';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import crypto from 'node:crypto';
import { DB } from '../../database/database.module.js';
import {
  institution as institutionSchema,
  invitation,
  organization,
  institutionDomains,
} from '../../database/schema/index.js';
import { MailerService } from '../mail/mail.service.js';

@Injectable()
export class InstitutionsService {
  constructor(
    @Inject(DB)
    private readonly db: typeof import('../../database/db.js').db,
    private readonly mailer: MailerService,
  ) {}
  async provision({ name, slug, adminEmail }: ProvisionDTO, userId: string) {
    const expiresAt = new Date(Date.now() + 7 * 60 * 60 * 1000);

    const domain = adminEmail.split('@')[1];
    //atomic creation of the tenant
    const { org, institution, invite } = await this.db.transaction(
      async (tx) => {
        const [org] = await tx
          .insert(organization)
          .values({
            slug,
            name,
          })
          .returning();

        //create institution
        const [institution] = await tx
          .insert(institutionSchema)
          .values({
            organizationId: org.id,
            name,
          })
          .returning();

        await tx.insert(institutionDomains).values({
          domain,
          institutionId: institution.id,
        });

        const [invite] = await tx
          .insert(invitation)
          .values({
            email: adminEmail,
            organizationId: org.id,
            inviterId: userId,
            role: 'admin',
            expiresAt,
          })
          .returning();

        return { org, institution, invite };
      },
    );

    await this.mailer.sendAdminInvitation({
      expiresAt,
      to: adminEmail,
      institutionName: name,
      token: invite.id,
    });

    return {
      organizationId: org.id,
      institutionId: institution.id,
      status: institution.status,
    };
  }

  findAll() {
    return `This action returns all institutions`;
  }

  findOne(id: number) {
    return `This action returns a #${id} institution`;
  }

  remove(id: number) {
    return `This action removes a #${id} institution`;
  }
}
