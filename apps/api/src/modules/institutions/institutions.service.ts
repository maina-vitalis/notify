import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import crypto from 'node:crypto';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import {
  institution,
  invitation,
  institutionDomain,
  member,
  user,
} from '../../database/schema/index.js';
import { MailerService } from '../mail/mail.service.js';
import { eq, or } from 'drizzle-orm';
import { AcceptInvitationDTO } from './dto/accept-invitation.dto.js';
import { PasswordHasher } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';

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
  private readonly hasher = new PasswordHasher();

  constructor(
    @InjectDrizzle()
    private readonly db: Database,
    private readonly mailer: MailerService,
  ) {}

  async provisionInstitution(
    { name, slug, adminEmail, domain, code }: ProvisionDTO,
    userId: string,
  ) {
    const targetDomain = (domain || adminEmail.split('@')[1])
      .toLowerCase()
      .trim();

    const [existing] = await this.db
      .select()
      .from(institution)
      .where(or(eq(institution.slug, slug), eq(institution.code, code)));

    if (existing) {
      throw new ConflictException(
        `An institution with this slug ${slug} or code ${code} already exists`,
      );
    }

    if (PUBLIC_EMAIL_DOMAINS.has(targetDomain)) {
      throw new BadRequestException(
        'Public email domains (e.g. gmail.com) cannot be registered as dedicated institutional domains.',
      );
    }

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
    const token = crypto.randomUUID();

    const { createdInstitution, createdInvite } = await this.db.transaction(
      async (tx) => {
        // create institution
        const [inst] = await tx
          .insert(institution)
          .values({
            name,
            slug,
            code,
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

    //send email
    await this.mailer.sendAdminInvitation({
      expiresAt,
      to: adminEmail.toLowerCase().trim(),
      token,
      institutionName: createdInstitution.name,
    });

    return {
      message: 'Institution provisioned successfully',
      institutionId: createdInstitution.id,
      institutionName: createdInstitution.name,
      adminEmail: createdInvite.email,
    };
  }

  /**
   * Resolves the active institution for an email domain together with its
   * departments, so a new member can pick one while registering.
   */
  async lookupInstitutionByEmail(email: string) {
    const emailDomain = email.split('@')[1];

    const domainRecord = await this.db.query.institutionDomain.findFirst({
      where: { domain: emailDomain },
      with: {
        institution: {
          with: {
            departments: {
              columns: { id: true, name: true, code: true },
              orderBy: { name: 'asc' },
            },
          },
        },
      },
    });

    if (!domainRecord?.institution) {
      throw new BadRequestException(
        `No registered institution matches the email domain "@${emailDomain}". Please use your institutional email address or contact your administrator.`,
      );
    }

    const { departments, ...targetInstitution } = domainRecord.institution;

    if (targetInstitution.status !== 'active') {
      throw new BadRequestException(
        `Institution "${targetInstitution.name}" is not yet active. Please contact your administrator.`,
      );
    }

    return {
      institution: {
        id: targetInstitution.id,
        name: targetInstitution.name,
      },
      departments,
    };
  }

  // get the invitation details to verify that its authentic
  async getInvitationDetails(token: string) {
    const invite = await this.db.query.invitation.findFirst({
      where: { token },
      with: {
        institution: true,
      },
    });

    if (!invite || !invite.institution) {
      throw new NotFoundException('Invitation not found.');
    }

    if (invite.status !== 'pending') {
      throw new BadRequestException(
        `Invitation is no longer active (status: ${invite.status}).`,
      );
    }

    if (invite.expiresAt < new Date()) {
      throw new BadRequestException('Invitation has expired.');
    }

    return {
      email: invite.email,
      role: invite.role,
      institutionName: invite.institution.name,
      institutionSlug: invite.institution.slug,
      expiresAt: invite.expiresAt,
    };
  }

  //admin accept invitation endpoint
  async acceptInvitation({ name, password, token }: AcceptInvitationDTO) {
    const invite = await this.db.query.invitation.findFirst({
      where: { token },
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

    // Check if user already exists
    const existing = await this.db.query.user.findFirst({
      where: { email: invite.email.toLowerCase().trim() },
    });

    if (existing) {
      throw new ConflictException(
        'A user account with this email address already exists.',
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = await this.hasher.hash(password);

    // Atomically create user and bind member
    await this.db.transaction(async (tx) => {
      await tx.insert(user).values({
        id: userId,
        name,
        email: invite.email.toLowerCase().trim(),
        passwordHash,
        platformRole: 'user',
        // the invite link was emailed to this address, so using it proves ownership
        emailVerified: true,
      });

      // Insert membership record with the invited role ('admin')
      await tx.insert(member).values({
        institutionId: invite.institutionId,
        userId,
        role: invite.role as any,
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

  /**
   * Domains decide which institution a new sign-up joins, so only a platform
   * super admin or an admin member of the institution itself may touch them.
   */
  private async assertCanManageInstitution(user: User, institutionId: string) {
    if (user.platformRole === 'super_admin') return;

    const membership = await this.db.query.member.findFirst({
      where: { userId: user.id, institutionId },
    });

    if (!membership || membership.role !== 'admin') {
      throw new ForbiddenException(
        'Only administrators of this institution can manage its domains.',
      );
    }
  }

  //add an extra domain end point
  async addDomain(user: User, institutionId: string, domainName: string) {
    await this.assertCanManageInstitution(user, institutionId);

    const normalizedDomain = domainName.toLowerCase().trim();

    if (PUBLIC_EMAIL_DOMAINS.has(normalizedDomain)) {
      throw new BadRequestException(
        'Public email domains (e.g. gmail.com) cannot be added as institutional domains.',
      );
    }

    const existing = await this.db.query.institutionDomain.findFirst({
      where: { domain: normalizedDomain },
    });

    if (existing) {
      throw new ConflictException(
        `Domain "${normalizedDomain}" is already registered.`,
      );
    }

    const [created] = await this.db
      .insert(institutionDomain)
      .values({
        institutionId,
        domain: normalizedDomain,
      })
      .returning();

    return {
      success: true,
      domain: created,
    };
  }

  async listDomains(user: User, institutionId: string) {
    await this.assertCanManageInstitution(user, institutionId);

    return this.db.query.institutionDomain.findMany({
      where: { institutionId },
    });
  }
}
