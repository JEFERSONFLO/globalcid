import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StaffAuditAction } from 'generated/prisma/client';
import { Status } from 'generated/prisma/enums';
import {
  ChangeStaffAdministratorRoleDto,
  CreateStaffAdministratorDto,
  ReactivateStaffAdministratorDto,
  StaffAdministratorListQuery,
  StaffAdministratorSummary,
  UpdateStaffAdministratorDto,
} from 'src/aplication/dtos/admin/staff-administrators/staff-administrator.dto';
import {
  ReplaceStaffRolePermissionsDto,
  StaffRolePermissionsResponse,
} from 'src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto';
import { StaffAdministratorsRepository } from 'src/domain/repositories/admin/staff-administrators/staff-administrators.repository';
import { prisma } from 'src/lib/prisma';
import { hashPassword } from 'src/utils/password.util';

const PUBLIC_STAFF_ADMIN_SELECT = {
  id: true,
  email: true,
  phone: true,
  status: true,
  last_login: true,
  created_at: true,
  staffUser: {
    select: {
      firstName: true,
      lastName: true,
      avatar: true,
      staffRole: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },
} satisfies Prisma.StaffAccountSelect;

type PublicStaffAccount = Prisma.StaffAccountGetPayload<{
  select: typeof PUBLIC_STAFF_ADMIN_SELECT;
}>;

@Injectable()
export class PrismaStaffAdministratorsRepository implements StaffAdministratorsRepository {
  async list(query: StaffAdministratorListQuery) {
    const where = this.buildWhere(query);
    const [accounts, total] = await Promise.all([
      prisma.staffAccount.findMany({
        where,
        select: PUBLIC_STAFF_ADMIN_SELECT,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { created_at: 'desc' },
      }),
      prisma.staffAccount.count({ where }),
    ]);

    return {
      data: accounts.map(account => this.toSummary(account)),
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        lastPage: Math.ceil(total / query.limit),
      },
    };
  }

  listRoles() {
    return prisma.staffRole.findMany({
      where: {
        isActive: true,
        name: { notIn: ['Administrador', 'Suspendido'] },
      },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async getRolePermissions(roleId: string) {
    const role = await prisma.staffRole.findUnique({
      where: { id: roleId },
      select: { id: true, name: true },
    });
    this.assertRolePermissionsEditable(role);

    const [modules, affectedActiveAccounts] = await Promise.all([
      prisma.staffModule.findMany(this.rolePermissionModulesQuery(roleId)),
      prisma.staffAccount.count({
        where: {
          status: Status.Active,
          staffUser: { is: { staffRoleId: roleId } },
        },
      }),
    ]);

    return this.toRolePermissionsResponse(role, affectedActiveAccounts, modules);
  }

  replaceRolePermissions(actorId: string, roleId: string, dto: ReplaceStaffRolePermissionsDto, context: { ipAddress?: string; userAgent?: string } = {}) {
    return prisma.$transaction(async tx => {
      const role = await tx.staffRole.findUnique({
        where: { id: roleId },
        select: { id: true, name: true },
      });
      this.assertRolePermissionsEditable(role);

      const uniquePermissionIds = [...new Set(dto.permissionIds)];
      const permissions = await tx.staffPermission.findMany({
        where: { id: { in: uniquePermissionIds } },
        select: { id: true },
      });
      if (permissions.length !== uniquePermissionIds.length) {
        throw new BadRequestException('STAFF_PERMISSION_NOT_FOUND');
      }

      await tx.stafRolePermission.deleteMany({
        where: { staffRoleId: roleId },
      });
      if (uniquePermissionIds.length > 0) {
        await tx.stafRolePermission.createMany({
          data: uniquePermissionIds.map(staffPermissionId => ({
            staffRoleId: roleId,
            staffPermissionId,
          })),
          skipDuplicates: true,
        });
      }

      const affectedAccounts = await tx.staffAccount.findMany({
        where: {
          status: Status.Active,
          staffUser: { is: { staffRoleId: roleId } },
        },
        select: { id: true },
      });
      await tx.adminSession.updateMany({
        where: {
          adminId: { in: affectedAccounts.map(({ id }) => id) },
          isActive: true,
        },
        data: { isActive: false },
      });
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          action: StaffAuditAction.STAFF_ROLE_PERMISSIONS_REPLACED,
          metadata: { roleId }, ip_address: context.ipAddress, user_agent: context.userAgent,
        },
      });

      const modules = await tx.staffModule.findMany(this.rolePermissionModulesQuery(roleId));

      return this.toRolePermissionsResponse(role, affectedAccounts.length, modules);
    });
  }

  async findOne(id: string) {
    const account = await prisma.staffAccount.findUnique({
      where: { id },
      select: PUBLIC_STAFF_ADMIN_SELECT,
    });

    if (!account) {
      throw new NotFoundException('STAFF_ADMIN_NOT_FOUND');
    }

    return this.toSummary(account);
  }

  async create(actorId: string, dto: CreateStaffAdministratorDto, context: { ipAddress?: string; userAgent?: string } = {}) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('PASSWORD_CONFIRMATION_MISMATCH');
    }

    const email = dto.email.trim().toLowerCase();

    return prisma.$transaction(async tx => {
      const role = await this.requireAssignableRole(tx, dto.staffRoleId);
      const existingAccount = await tx.staffAccount.findUnique({
        where: { email },
        select: { id: true },
      });

      if (existingAccount) {
        throw new ConflictException('STAFF_EMAIL_ALREADY_EXISTS');
      }

      const password = await hashPassword(dto.password, 10);
      let account: PublicStaffAccount;
      try {
        account = await tx.staffAccount.create({
          data: {
            email,
            phone: dto.phone,
            password,
            status: Status.Active,
            staffUser: {
              create: {
                firstName: dto.firstName,
                lastName: dto.lastName,
                staffRole: { connect: { id: role.id } },
              },
            },
          },
          select: PUBLIC_STAFF_ADMIN_SELECT,
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          throw new ConflictException('STAFF_EMAIL_ALREADY_EXISTS');
        }
        throw error;
      }
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          target_account_id: account.id,
          action: StaffAuditAction.STAFF_CREATED, ip_address: context.ipAddress, user_agent: context.userAgent,
        },
      });

      return this.toSummary(account);
    });
  }

  update(actorId: string, id: string, dto: UpdateStaffAdministratorDto, context: { ipAddress?: string; userAgent?: string } = {}) {
    return prisma.$transaction(async tx => {
      const target = await this.requireTarget(tx, id);

      if (target.status === Status.Deleted) {
        throw new BadRequestException('INVALID_STATUS_TRANSITION');
      }

      const staffUserData: Prisma.StaffUserUpdateInput = {};
      if (dto.firstName !== undefined) {
        staffUserData.firstName = dto.firstName;
      }
      if (dto.lastName !== undefined) {
        staffUserData.lastName = dto.lastName;
      }
      if (Object.keys(staffUserData).length > 0) {
        await tx.staffUser.update({
          where: { id: target.staffUser.id },
          data: staffUserData,
        });
      }

      const account = await tx.staffAccount.update({
        where: { id: target.id },
        data: dto.phone === undefined ? {} : { phone: dto.phone },
        select: PUBLIC_STAFF_ADMIN_SELECT,
      });
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          target_account_id: target.id,
          action: StaffAuditAction.STAFF_UPDATED, ip_address: context.ipAddress, user_agent: context.userAgent,
        },
      });

      return this.toSummary(account);
    });
  }

  async changeRole(actorId: string, id: string, dto: ChangeStaffAdministratorRoleDto) {
    this.assertNotSelf(actorId, id);

    return prisma.$transaction(async tx => {
      const target = await this.requireTarget(tx, id);
      if (target.status !== Status.Active) {
        throw new BadRequestException('INVALID_STATUS_TRANSITION');
      }

      const role = await this.requireAssignableRole(tx, dto.staffRoleId);
      await tx.staffUser.update({
        where: { id: target.staffUser.id },
        data: { staffRoleId: role.id },
      });
      await tx.adminSession.updateMany({
        where: { adminId: target.id, isActive: true },
        data: { isActive: false },
      });
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          target_account_id: target.id,
          action: StaffAuditAction.STAFF_ROLE_CHANGED,
          metadata: { roleId: role.id },
        },
      });

      return {
        id: target.id,
        role: { id: role.id, name: role.name },
      };
    });
  }

  suspend(actorId: string, id: string) {
    return this.restrictAccount(actorId, id, Status.Suspended);
  }

  delete(actorId: string, id: string) {
    return this.restrictAccount(actorId, id, Status.Deleted);
  }

  reactivate(actorId: string, id: string, dto: ReactivateStaffAdministratorDto) {
    return prisma.$transaction(async tx => {
      const target = await this.requireTarget(tx, id);
      if (target.status !== Status.Suspended && target.status !== Status.Deleted) {
        throw new BadRequestException('INVALID_STATUS_TRANSITION');
      }

      const role = await this.requireAssignableRole(tx, dto.staffRoleId);
      const transition = await tx.staffAccount.updateMany({
        where: {
          id: target.id,
          status: { in: [Status.Suspended, Status.Deleted] },
        },
        data: { status: Status.Active },
      });
      if (transition.count !== 1) {
        throw new BadRequestException('INVALID_STATUS_TRANSITION');
      }
      await tx.staffUser.update({
        where: { id: target.staffUser.id },
        data: { staffRoleId: role.id },
      });
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          target_account_id: target.id,
          action: StaffAuditAction.STAFF_REACTIVATED,
        },
      });

      return {
        id: target.id,
        status: Status.Active,
        role: { id: role.id, name: role.name },
      };
    });
  }

  private buildWhere(query: StaffAdministratorListQuery): Prisma.StaffAccountWhereInput {
    const staffUserWhere: Prisma.StaffUserWhereInput = {
      staffRole: { isNot: null },
    };
    const where: Prisma.StaffAccountWhereInput = {
      staffUser: { is: staffUserWhere },
    };

    if (query.status) {
      where.status = query.status;
    }
    if (query.roleId) {
      staffUserWhere.staffRoleId = query.roleId;
    }

    const search = query.search?.trim().toLowerCase();
    if (search) {
      where.OR = [
        {
          email: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          staffUser: {
            is: {
              firstName: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        },
        {
          staffUser: {
            is: {
              lastName: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        },
      ];
    }

    return where;
  }

  private rolePermissionModulesQuery(roleId: string) {
    return {
      select: {
        id: true,
        key: true,
        name: true,
        permissions: {
          select: {
            id: true,
            key: true,
            name: true,
            description: true,
            roles: {
              where: { staffRoleId: roleId },
              select: { staffRoleId: true },
            },
          },
          orderBy: { name: 'asc' as const },
        },
      },
      orderBy: { name: 'asc' as const },
    };
  }

  private assertRolePermissionsEditable(
    role: { id: string; name: string } | null,
  ): asserts role is { id: string; name: string } {
    if (!role) {
      throw new NotFoundException('STAFF_ROLE_NOT_FOUND');
    }
    if (role.name === 'Suspendido') {
      throw new BadRequestException('TECHNICAL_ROLE_NOT_EDITABLE');
    }
  }

  private toRolePermissionsResponse(
    role: { id: string; name: string },
    affectedActiveAccounts: number,
    modules: Array<{
      id: string;
      key: string;
      name: string;
      permissions: Array<{
        id: string;
        key: string;
        name: string;
        description: string;
        roles: Array<{ staffRoleId: string }>;
      }>;
    }>,
  ): StaffRolePermissionsResponse {
    return {
      role,
      affectedActiveAccounts,
      modules: modules.map(module => ({
        id: module.id,
        key: module.key,
        name: module.name,
        permissions: module.permissions.map(permission => ({
          id: permission.id,
          key: permission.key,
          name: permission.name,
          description: permission.description,
          assigned: permission.roles.length > 0,
        })),
      })),
    };
  }

  private async requireAssignableRole(tx: Prisma.TransactionClient, roleId: string) {
    const role = await tx.staffRole.findUnique({
      where: { id: roleId },
      select: { id: true, name: true, isActive: true },
    });

    if (!role || !role.isActive) {
      throw new NotFoundException('STAFF_ROLE_NOT_FOUND');
    }
    if (role.name === 'Suspendido') {
      throw new BadRequestException('TECHNICAL_ROLE_NOT_ASSIGNABLE');
    }
    if (role.name === 'Administrador') {
      throw new BadRequestException('MASTER_ROLE_TRANSFER_REQUIRED');
    }

    return role;
  }

  private restrictAccount<TNextStatus extends 'Suspended' | 'Deleted'>(
    actorId: string,
    targetId: string,
    nextStatus: TNextStatus,
  ): Promise<{ id: string; status: TNextStatus }> {
    return prisma.$transaction(async tx => {
      this.assertNotSelf(actorId, targetId);
      const target = await this.requireTarget(tx, targetId);
      const canTransition =
        nextStatus === Status.Suspended
          ? target.status === Status.Active
          : target.status === Status.Active || target.status === Status.Suspended;

      if (!canTransition) {
        throw new BadRequestException('INVALID_STATUS_TRANSITION');
      }

      const suspendedRole = await this.requireSuspendedRole(tx);
      const transition = await tx.staffAccount.updateMany({
        where: {
          id: target.id,
          status:
            nextStatus === Status.Suspended
              ? Status.Active
              : { in: [Status.Active, Status.Suspended] },
        },
        data: { status: nextStatus },
      });
      if (transition.count !== 1) {
        throw new BadRequestException('INVALID_STATUS_TRANSITION');
      }
      await tx.staffUser.update({
        where: { id: target.staffUser.id },
        data: { staffRoleId: suspendedRole.id },
      });
      await tx.adminSession.updateMany({
        where: { adminId: target.id, isActive: true },
        data: { isActive: false },
      });
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          target_account_id: target.id,
          action:
            nextStatus === Status.Suspended
              ? StaffAuditAction.STAFF_SUSPENDED
              : StaffAuditAction.STAFF_DELETED,
        },
      });

      return { id: target.id, status: nextStatus };
    });
  }

  private async requireSuspendedRole(tx: Prisma.TransactionClient) {
    const role = await tx.staffRole.findUnique({
      where: { name: 'Suspendido' },
      select: { id: true, name: true },
    });

    if (!role) {
      throw new NotFoundException('STAFF_ROLE_NOT_FOUND');
    }

    return role;
  }

  private async requireTarget(tx: Prisma.TransactionClient, accountId: string) {
    const target = await tx.staffAccount.findUnique({
      where: { id: accountId },
      select: {
        id: true,
        status: true,
        staffUser: { select: { id: true } },
      },
    });

    if (!target?.staffUser) {
      throw new NotFoundException('STAFF_ADMIN_NOT_FOUND');
    }

    return {
      ...target,
      staffUser: target.staffUser,
    };
  }

  private assertNotSelf(actorId: string, targetId: string) {
    if (actorId === targetId) {
      throw new ForbiddenException('SELF_ADMIN_ACTION_FORBIDDEN');
    }
  }

  private toSummary(account: PublicStaffAccount): StaffAdministratorSummary {
    const staffUser = account.staffUser;
    const role = staffUser?.staffRole;

    if (!staffUser || !role) {
      throw new NotFoundException('STAFF_ADMIN_NOT_FOUND');
    }

    return {
      id: account.id,
      firstName: staffUser.firstName,
      lastName: staffUser.lastName,
      email: account.email,
      phone: account.phone,
      avatar: staffUser.avatar,
      status: account.status,
      role,
      lastLogin: account.last_login?.toISOString() ?? null,
      createdAt: account.created_at.toISOString(),
    };
  }
}
