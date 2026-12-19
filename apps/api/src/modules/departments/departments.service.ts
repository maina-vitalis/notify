import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, inArray, ne } from 'drizzle-orm';
import type { Database } from '../../database/relations.js';
import { department, memberDepartments } from '../../database/schema/index.js';
import type { CreateDepartmentDto } from './dto/create-department.dto.js';
import type { UpdateDepartmentDto } from './dto/update-department.dto.js';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  /**
   * Lists the departments of the caller's institution with member counts.
   */
  async listDepartments(userId: string) {
    const membership = await this.db.query.member.findFirst({
      where: { userId },
    });

    if (!membership) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    const departments = await this.db.query.department.findMany({
      where: { institutionId: membership.institutionId },
      orderBy: { name: 'asc' },
    });

    if (!departments.length) return [];

    const counts = await this.db
      .select({
        departmentId: memberDepartments.departmentId,
        memberCount: count(),
      })
      .from(memberDepartments)
      .where(
        inArray(
          memberDepartments.departmentId,
          departments.map((d) => d.id),
        ),
      )
      .groupBy(memberDepartments.departmentId);

    const countById = new Map(
      counts.map((c) => [c.departmentId, c.memberCount]),
    );

    return departments.map((d) => ({
      ...d,
      memberCount: countById.get(d.id) ?? 0,
    }));
  }

  async createDepartment(userId: string, dto: CreateDepartmentDto) {
    const admin = await this.getAdminMembership(userId);
    await this.assertCodeAvailable(admin.institutionId, dto.code);

    const [created] = await this.db
      .insert(department)
      .values({
        institutionId: admin.institutionId,
        name: dto.name,
        code: dto.code,
      })
      .returning();

    return {
      success: true,
      message: 'Department created successfully',
      department: created,
    };
  }

  async updateDepartment(
    userId: string,
    departmentId: string,
    dto: UpdateDepartmentDto,
  ) {
    const admin = await this.getAdminMembership(userId);
    await this.getInstitutionDepartment(admin.institutionId, departmentId);

    if (dto.code) {
      await this.assertCodeAvailable(
        admin.institutionId,
        dto.code,
        departmentId,
      );
    }

    const [updated] = await this.db
      .update(department)
      .set({ name: dto.name, code: dto.code })
      .where(eq(department.id, departmentId))
      .returning();

    return {
      success: true,
      message: 'Department updated successfully',
      department: updated,
    };
  }

  async deleteDepartment(userId: string, departmentId: string) {
    const admin = await this.getAdminMembership(userId);
    await this.getInstitutionDepartment(admin.institutionId, departmentId);

    // member_departments rows cascade with the department
    await this.db.delete(department).where(eq(department.id, departmentId));

    return {
      success: true,
      message: 'Department deleted successfully',
    };
  }

  private async getAdminMembership(userId: string) {
    const membership = await this.db.query.member.findFirst({
      where: { userId },
    });

    // Role is checked by InstitutionPolicy.administer on the route
    if (!membership) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    return membership;
  }

  private async getInstitutionDepartment(
    institutionId: string,
    departmentId: string,
  ) {
    const found = await this.db.query.department.findFirst({
      where: { id: departmentId, institutionId },
    });

    if (!found) {
      throw new NotFoundException('Department not found in your institution.');
    }

    return found;
  }

  private async assertCodeAvailable(
    institutionId: string,
    code: string,
    excludeDepartmentId?: string,
  ) {
    const [existing] = await this.db
      .select({ id: department.id })
      .from(department)
      .where(
        and(
          eq(department.institutionId, institutionId),
          eq(department.code, code),
          excludeDepartmentId
            ? ne(department.id, excludeDepartmentId)
            : undefined,
        ),
      );

    if (existing) {
      throw new ConflictException(
        `A department with the code "${code}" already exists.`,
      );
    }
  }
}
