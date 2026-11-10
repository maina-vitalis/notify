import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import crypto from 'node:crypto';
import { DB } from '../../database/database.module.js';
import {
  institution,
  invitation,
  institutionDomain,
} from '../../database/schema/index.js';
import { MailerService } from '../mail/mail.service.js';
import { eq, or } from 'drizzle-orm';

@Injectable()
export class InstitutionsService {
  constructor(
    @Inject(DB)
    private readonly db: typeof import('../../database/db.js').db,
    private readonly mailer: MailerService,
  ) {}
  async provisionInstitution(
    { name, slug, adminEmail, domain, code }: ProvisionDTO,
    userId: string,
  ) {
    const targetDomain = (domain || adminEmail.split('@')[1])
      .toLowerCase()
      .trim();

    const existing = await this.db.query.institution.findFirst({
      where: or(eq(institution.slug, slug), eq(institution.code, code)),
    });

    if (existing) {
      throw new ConflictException(
        `An institution with this slug ${slug} or code ${code} already exists`,
      );
    }

    //generate token and expiry time
    const expiresAt = new Date(Date.now() + 7 * 60 * 60 * 1000);
    const token = crypto.randomBytes(32).toString('hex');

    //database transaction

    const { createdInstitution, createdInvite } = await this.db.transaction(
      async (tx) => {
        //create institution
        const [inst] = await tx
          .insert(institution)
          .values({
            name,
            code,
            slug,
            status: 'pending',
          })
          .returning();

        await tx.insert(institutionDomain).values({
          domain,
          institutionId: inst.id,
        });

        const [inv] = await tx
          .insert(invitation)
          .values({
            institutionId: inst.id,
            email: adminEmail.toLowerCase().trim(),
            expiresAt,
            role: 'admin',
            inviterId: userId,
            token,
            status: 'pending',
          })
          .returning();

        return { createdInstitution: inst, createdInvite: inv };
      },
    );

    await this.mailer.sendAdminInvitation({
      expiresAt,
      to: adminEmail.toLowerCase().trim(),
      institutionName: createdInstitution.name,
      token,
    });

    return {
      institutionId: createdInstitution.id,
      name: createdInstitution.name,
      slug: createdInstitution.slug,
      code: createdInstitution.code,
      status: createdInstitution.status,
      domain: targetDomain,
      inviteSentTo: adminEmail,
    };
  }

  async getInvitationDetails(token: string) {
    const invite = await this.db.query.invitation.findFirst({
      where: eq(invitation.token, token),
      with: {
        institution: true,
      },
    });

    if (!invite) {
      throw new NotFoundException('Invitation not found or invalid.');
    }

    if (invite.status !== 'pending' || invite.expiresAt < new Date()) {
      throw new BadRequestException(
        'This invitation has expired or already accepted',
      );
    }

    return {
      email: invite.email,
      role: invite.role,
      institutionName: invite.institution.name,
      institutionSlug: invite.institution.slug,
      expiresAt: invite.expiresAt,
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} institution`;
  }

  remove(id: number) {
    return `This action removes a #${id} institution`;
  }
}
