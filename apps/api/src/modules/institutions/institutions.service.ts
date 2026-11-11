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
  member,
} from '../../database/schema/index.js';
import { MailerService } from '../mail/mail.service.js';
import { eq, or } from 'drizzle-orm';
import { AcceptInvitationDTO } from './dto/accept-invitation.dto.js';
import { auth } from '../auth/auth.js';

const PUBLIC_EMAIL_DOMAINS = new Set([
  // 'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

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
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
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
          domain: targetDomain,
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

  async acceptInvitation({ name, password, token }: AcceptInvitationDTO) {
    const invite = await this.db.query.invitation.findFirst({
      where: eq(invitation.token, token),
    });

    if (!invite) {
      throw new NotFoundException('Invalid invitation token.');
    }

    if (invite.status !== 'pending') {
      throw new BadRequestException(
        `Invitation is no longer active (status: ${invite.status}).`,
      );
    }

    if (invite.expiresAt < new Date()) {
      await this.db
        .update(invitation)
        .set({ status: 'expired' })
        .where(eq(invitation.id, invite.id));
      throw new BadRequestException('Invitation token has expired.');
    }

    // 2. Delegate credential hashing
    let createdUser;
    try {
      createdUser = await auth.api.signUpEmail({
        body: {
          email: invite.email,
          password,
          name,
        },
      });
    } catch (err: any) {
      if (err?.status === 400 || err?.code === 'USER_ALREADY_EXISTS') {
        throw new ConflictException(
          'A user account with this email address already exists.',
        );
      }

      throw new BadRequestException(
        err?.message || 'Failed to create user credentials.',
      );
    }

    const userId = createdUser.user.id;

    // 3. Atomically bind member
    await this.db.transaction(async (tx) => {
      // Insert membership record with the invited role ('admin')
      await tx.insert(member).values({
        institutionId: invite.institutionId,
        userId,
        role: invite.role,
      });

      // Transition the institution from 'pending' to 'active'
      await tx
        .update(institution)
        .set({ status: 'active' })
        .where(eq(institution.id, invite.institutionId));

      // Update invitation status to 'accepted'
      await tx
        .update(invitation)
        .set({ status: 'accepted' })
        .where(eq(invitation.id, invite.id));
    });

    return {
      success: true,
      message: 'Invitation successfully accepted. You can now sign in.',
      userId,
      institutionId: invite.institutionId,
    };
  }

  // Registers users with Better auth and assigns role
}
