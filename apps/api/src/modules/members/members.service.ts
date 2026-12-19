import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import {
  department,
  institution,
  institutionDomain,
  invitation,
  member,
  memberDepartments,
} from '../../database/schema/index.js';
import { eq } from 'drizzle-orm';
import type { CompleteRegistrationDTO } from './dto/complete-registration.dto.js';

interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
}

@Injectable()
export class MembersService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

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
      where: { userId },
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
    let targetRole:
      | 'admin'
      | 'principal'
      | 'deputy_principal'
      | 'dean'
      | 'hod'
      | 'trainer'
      | 'trainee' = 'trainee';
    let pendingInvitationId: string | null = null;

    // 2. Check for an active pending invitation for this email
    const invite = await this.db.query.invitation.findFirst({
      where: { email: userEmail, status: 'pending' },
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
      targetRole = invite.role as any;
      pendingInvitationId = invite.id;
    }

    // 3. If no invitation, attempt domain-based matching
    if (!targetInstitutionId) {
      const domain = userEmail.split('@')[1];
      if (domain) {
        const domainRecord = await this.db.query.institutionDomain.findFirst({
          where: { domain },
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
          targetRole = 'trainee';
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
        where: { id: dto.departmentId, institutionId: targetInstitutionId },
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
          institutionId: targetInstitutionId!,
          userId,
          role: targetRole,
        })
        .returning();

      if (pendingInvitationId) {
        await tx
          .update(invitation)
          .set({ status: 'accepted' })
          .where(eq(invitation.id, pendingInvitationId!));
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
      where: { id: targetInstitutionId! },
    });

    return {
      success: true,
      message: 'Registration completed and institution attached successfully.',
      member: newMember,
      institution: attachedInstitution,
    };
  }

  /**
   * Retrieves all members of the caller's institution (for the School Admin dashboard).
   */
  async listMembers(adminUserId: string) {
    const adminMember = await this.db.query.member.findFirst({
      where: { userId: adminUserId },
    });

    // Role is checked by InstitutionPolicy.administer on the route
    if (!adminMember) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    return this.db.query.member.findMany({
      where: { institutionId: adminMember.institutionId },
      with: {
        user: true,
        departments: {
          columns: { id: true, name: true, code: true },
        },
      },
    });
  }

  /**
   * Promotes or changes a member's role within the school admin's institution.
   */
  async updateMemberRole(
    adminUserId: string,
    targetMemberId: string,
    newRole:
      | 'admin'
      | 'principal'
      | 'deputy_principal'
      | 'dean'
      | 'hod'
      | 'trainer'
      | 'trainee',
  ) {
    const adminMember = await this.db.query.member.findFirst({
      where: { userId: adminUserId },
    });

    // Role is checked by InstitutionPolicy.administer on the route
    if (!adminMember) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    //fetches the departments that this member belongs to
    const target = await this.db.query.member.findFirst({
      where: { id: targetMemberId },
      with: {
        departments: { columns: { id: true } },
      },
    });

    if (!target || target.institutionId !== adminMember.institutionId) {
      throw new NotFoundException('Member not found in your institution.');
    }

    if (newRole === 'hod' && target.departments.length === 0) {
      throw new BadRequestException(
        'Assign this member to at least one department before making them an HOD.',
      );
    }

    const [updated] = await this.db
      .update(member)
      .set({ role: newRole })
      .where(eq(member.id, targetMemberId))
      .returning();

    return {
      success: true,
      message: `Member role updated to ${newRole}`,
      member: updated,
    };
  }

  /**
   * Replaces the departments a member belongs to within the admin's institution.
   */
  async setMemberDepartments(
    adminUserId: string,
    targetMemberId: string,
    departmentIds: string[],
  ) {
    const adminMember = await this.db.query.member.findFirst({
      where: { userId: adminUserId },
    });

    // Role is checked by InstitutionPolicy.administer on the route
    if (!adminMember) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    const target = await this.db.query.member.findFirst({
      where: { id: targetMemberId },
    });

    if (!target || target.institutionId !== adminMember.institutionId) {
      throw new NotFoundException('Member not found in your institution.');
    }

    // dosent store duplicates
    const uniqueIds = [...new Set(departmentIds)];

    if (target.role === 'hod' && uniqueIds.length === 0) {
      throw new BadRequestException(
        'An HOD must belong to at least one department. Change their role first.',
      );
    }

    if (uniqueIds.length) {
      const validDepartments = await this.db.query.department.findMany({
        where: {
          id: { in: uniqueIds },
          institutionId: adminMember.institutionId,
        },
        columns: { id: true },
      });

      if (validDepartments.length !== uniqueIds.length) {
        throw new BadRequestException(
          'One or more departments were not found in your institution.',
        );
      }
    }

    await this.db.transaction(async (tx) => {
      await tx
        .delete(memberDepartments)
        .where(eq(memberDepartments.memberId, targetMemberId));

      if (uniqueIds.length) {
        await tx.insert(memberDepartments).values(
          uniqueIds.map((departmentId) => ({
            memberId: targetMemberId,
            departmentId,
          })),
        );
      }
    });

    const updated = await this.db.query.member.findFirst({
      where: { id: targetMemberId },
      with: {
        departments: {
          columns: { id: true, name: true, code: true },
        },
      },
    });

    return {
      success: true,
      message: 'Member departments updated',
      member: updated,
    };
  }
}
