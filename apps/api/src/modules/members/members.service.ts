import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DB } from '../../database/database.module.js';
import type { Database } from '../../database/db.js';
import {
  department,
  institution,
  institutionDomain,
  invitation,
  member,
  memberDepartments,
  session,
  user as userTable,
} from '../../database/schema/index.js';
import { and, eq, gt } from 'drizzle-orm';
import type { CompleteRegistrationDTO } from './dto/complete-registration.dto.js';

interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
}

@Injectable()
export class MembersService {
  constructor(
    @Inject(DB)
    private readonly db: Database,
  ) {}

  /**
   * Resolves a user directly from a session token if the request couldn't
   * be authenticated through standard cookie headers (e.g. on mobile clients).
   */
  async getUserFromSessionToken(token: string): Promise<AuthenticatedUser | null> {
    const rawToken = token.startsWith('Bearer ')
      ? token.slice(7).trim()
      : token.trim();
    if (!rawToken) return null;

    const sessionRecord = await this.db.query.session.findFirst({
      where: and(
        eq(session.token, rawToken),
        gt(session.expiresAt, new Date()),
      ),
    });

    if (!sessionRecord) return null;

    const userRecord = await this.db.query.user.findFirst({
      where: eq(userTable.id, sessionRecord.userId),
    });

    if (!userRecord) return null;

    return {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
    };
  }

  /**
   * Completes registration after OTP verification by attaching the user
   * to an institution via:
   * 1. Existing active invitation for their email address
   * 2. Provided institution code (if submitted in DTO)
   * 3. Institution domain matching the user's email domain
   */
  async completeRegistration(
    user: AuthenticatedUser,
    dto?: CompleteRegistrationDTO,
  ) {
    const userId = user.id;
    const userEmail = user.email.toLowerCase().trim();

    // 1. Check if user is already a member of an institution
    const existingMembership = await this.db.query.member.findFirst({
      where: eq(member.userId, userId),
      with: {
        institution: true,
      },
    });

    if (existingMembership) {
      return {
        success: true,
        message: 'User is already registered with an institution.',
        member: existingMembership,
        institution: existingMembership.institution,
      };
    }

    let targetInstitutionId: string | null = null;
    let targetRole = 'member';
    let pendingInvitationId: string | null = null;

    // 2. Check for an active pending invitation for this email
    const invite = await this.db.query.invitation.findFirst({
      where: and(
        eq(invitation.email, userEmail),
        eq(invitation.status, 'pending'),
      ),
      with: {
        institution: true,
      },
    });

    if (invite) {
      if (invite.expiresAt < new Date()) {
        await this.db
          .update(invitation)
          .set({ status: 'expired' })
          .where(eq(invitation.id, invite.id));
        throw new BadRequestException(
          'Your institution invitation has expired.',
        );
      }

      targetInstitutionId = invite.institutionId;
      targetRole = invite.role;
      pendingInvitationId = invite.id;
    }

    // 3. If no invitation, check if institutionCode was explicitly provided
    if (!targetInstitutionId && dto?.institutionCode) {
      const instByCode = await this.db.query.institution.findFirst({
        where: eq(institution.code, dto.institutionCode.toUpperCase().trim()),
      });

      if (!instByCode) {
        throw new NotFoundException(
          `Institution with code "${dto.institutionCode}" not found.`,
        );
      }

      if (instByCode.status !== 'active') {
        throw new BadRequestException(
          `Institution "${instByCode.name}" is not active.`,
        );
      }

      targetInstitutionId = instByCode.id;
      targetRole = 'member';
    }

    // 4. If still no institution found, attempt domain-based matching
    if (!targetInstitutionId) {
      const domain = userEmail.split('@')[1];
      if (domain) {
        const domainRecord = await this.db.query.institutionDomain.findFirst({
          where: eq(institutionDomain.domain, domain),
          with: {
            institution: true,
          },
        });

        if (domainRecord?.institution) {
          if (domainRecord.institution.status !== 'active') {
            throw new BadRequestException(
              `Institution "${domainRecord.institution.name}" is not currently active.`,
            );
          }

          targetInstitutionId = domainRecord.institution.id;
          targetRole = 'member';
        }
      }
    }

    // 5. If no institution could be resolved
    if (!targetInstitutionId) {
      throw new BadRequestException(
        'No matching institution found for your email address. Please request an invitation from your institution administrator or provide a valid institution code.',
      );
    }

    // 6. Validate optional department mapping if provided
    if (dto?.departmentId) {
      const targetDept = await this.db.query.department.findFirst({
        where: and(
          eq(department.id, dto.departmentId),
          eq(department.institutionId, targetInstitutionId),
        ),
      });

      if (!targetDept) {
        throw new BadRequestException(
          'Selected department was not found in this institution.',
        );
      }
    }

    // 7. Atomic transaction: create member and accept invitation (if applicable)
    const newMember = await this.db.transaction(async (tx) => {
      const [createdMember] = await tx
        .insert(member)
        .values({
          institutionId: targetInstitutionId,
          userId,
          role: targetRole,
        })
        .returning();

      if (pendingInvitationId) {
        await tx
          .update(invitation)
          .set({ status: 'accepted' })
          .where(eq(invitation.id, pendingInvitationId));
      }

      if (dto?.departmentId) {
        await tx.insert(memberDepartments).values({
          memberId: createdMember.id,
          departmentId: dto.departmentId,
        });
      }

      return createdMember;
    });

    // 8. Fetch attached institution details for response
    const attachedInstitution = await this.db.query.institution.findFirst({
      where: eq(institution.id, targetInstitutionId),
    });

    return {
      success: true,
      message: 'Registration completed and institution attached successfully.',
      member: newMember,
      institution: attachedInstitution,
    };
  }
}
