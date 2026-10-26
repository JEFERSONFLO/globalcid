import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, StaffAuditAction } from 'generated/prisma/client';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomInt, randomUUID } from 'crypto';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import {
  ConfirmMasterRoleTransferDto,
  MasterTransferCandidates,
  MasterTransferRequestResult,
  RequestMasterRoleTransferDto,
} from 'src/aplication/dtos/admin/staff-roles/master-transfer.dto';
import {
  CreateStaffRoleDto,
  ReplaceStaffRolePermissionsDto,
  ReplaceStaffRolePermissionsResult,
  StaffPermissionModule,
  StaffRoleDetail,
  StaffRoleListQuery,
  StaffRoleSummary,
  StaffRolesPage,
  UpdateStaffRoleDto,
} from 'src/aplication/dtos/admin/staff-roles/staff-role.dto';
import { StaffRolesRepository } from 'src/domain/repositories/admin/staff-roles/staff-roles.repository';
import { prisma } from 'src/lib/prisma';

const PROTECTED_ROLE_NAMES = ['Administrador', 'Suspendido'] as const;

interface TransferRole {
  id: string;
  name: string;
  isActive: boolean;
}

interface TransferAccount {
  id: string;
  status: string;
  email?: string;
  password?: string | null;
  loginVerificationSentAt?: Date | null;
  loginVerificationCodeHash?: string | null;
  loginVerificationExpiresAt?: Date | null;
  loginVerificationAttempts?: number;
  staffUser: {
    id: string;
    staffRole: TransferRole | null;
  } | null;
}

interface MasterTransferChallenge {
  purpose: 'master-role-transfer';
  actorId: string;
  targetAccountId: string;
  previousMasterRoleId: string;
  nonce: string;
}

const STAFF_ROLE_SUMMARY_SELECT = {
  id: true,
  name: true,
  description: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      permissions: true,
      users: true,
    },
  },
} satisfies Prisma.StaffRoleSelect;

type StaffRoleSummaryRecord = Prisma.StaffRoleGetPayload<{
  select: typeof STAFF_ROLE_SUMMARY_SELECT;
}>;

const STAFF_ROLE_DETAIL_SELECT = {
  ...STAFF_ROLE_SUMMARY_SELECT,
  permissions: {
    select: {
      staffPermission: {
        select: {
          id: true,
          key: true,
          name: true,
          description: true,
          category: true,
          staffModule: {
            select: {
              id: true,
              key: true,
              name: true,
              description: true,
            },
          },
        },
      },
    },
    orderBy: {
      staffPermission: {
        key: 'asc' as const,
      },
    },
  },
} satisfies Prisma.StaffRoleSelect;

type StaffRoleDetailRecord = Prisma.StaffRoleGetPayload<{
  select: typeof STAFF_ROLE_DETAIL_SELECT;
}>;

@Injectable()
export class PrismaStaffRolesRepository implements StaffRolesRepository {
  constructor(
    private readonly jwtService?: JwtService,
    private readonly mailService?: MailService,
  ) {}

  async list(query: StaffRoleListQuery): Promise<StaffRolesPage> {
    const where = this.buildWhere(query);
    const [
      roles,
      total,
      active,
      inactive,
      custom,
      assignedUsers,
    ] = await prisma.$transaction([
      prisma.staffRole.findMany({
        where,
        select: STAFF_ROLE_SUMMARY_SELECT,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
      }),
      prisma.staffRole.count({ where }),
      prisma.staffRole.count({ where: { isActive: true } }),
      prisma.staffRole.count({ where: { isActive: false } }),
      prisma.staffRole.count({
        where: { name: { notIn: [...PROTECTED_ROLE_NAMES] } },
      }),
      prisma.staffUser.count({ where: { staffRoleId: { not: null } } }),
    ]);

    return {
      items: roles.map((role) => this.toSummary(role)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
      totals: { active, inactive, custom, assignedUsers },
    };
  }

  async findOne(id: string): Promise<StaffRoleDetail> {
    const role = await prisma.staffRole.findUnique({
      where: { id },
      select: STAFF_ROLE_DETAIL_SELECT,
    });

    if (!role) {
      throw new NotFoundException('STAFF_ROLE_NOT_FOUND');
    }

    return {
      ...this.toSummary(role),
      modules: this.toAssignedModules(role),
    };
  }

  async permissionCatalog(): Promise<StaffPermissionModule[]> {
    const modules = await prisma.staffModule.findMany({
      select: {
        id: true,
        key: true,
        name: true,
        description: true,
        permissions: {
          select: {
            id: true,
            key: true,
            name: true,
            description: true,
            category: true,
          },
          orderBy: { key: 'asc' },
        },
      },
      orderBy: [{ name: 'asc' }, { key: 'asc' }],
    });

    return modules.map((module) => ({
      ...module,
      permissions: module.permissions.map((permission) => ({
        ...permission,
        assigned: false,
      })),
    }));
  }

  async create(actorId: string, dto: CreateStaffRoleDto, context: { ipAddress?: string; userAgent?: string } = {}): Promise<StaffRoleDetail> {
    const name = this.normalizeDisplayName(dto.name);
    this.assertNameIsCustom(name);
    const description = this.normalizeDescription(dto.description);
    const permissionIds = [...new Set(dto.permissionIds)];
    if (permissionIds.length !== dto.permissionIds.length) {
      throw new BadRequestException('DUPLICATE_STAFF_PERMISSION');
    }

    try {
      return await prisma.$transaction(async (tx) => {
        await this.assertPermissionIds(tx, permissionIds);
        const role = await tx.staffRole.create({
          data: {
            name,
            description,
            isActive: true,
            ...(permissionIds.length > 0
              ? {
                  permissions: {
                    createMany: {
                      data: permissionIds.map((staffPermissionId) => ({
                        staffPermissionId,
                      })),
                    },
                  },
                }
              : {}),
          },
          select: { id: true },
        });
        await tx.staffAuditLog.create({
          data: {
            actor_account_id: actorId,
            action: StaffAuditAction.STAFF_CREATED,
            metadata: { staffRoleId: role.id }, ip_address: context.ipAddress, user_agent: context.userAgent,
          },
        });
        return this.findOneWithClient(tx, role.id);
      });
    } catch (error) {
      this.rethrowKnownWriteError(error);
    }
  }

  async update(
    actorId: string,
    id: string,
    dto: UpdateStaffRoleDto,
    context: { ipAddress?: string; userAgent?: string } = {},
  ): Promise<StaffRoleDetail> {
    try {
      return await prisma.$transaction(async (tx) => {
        const role = await this.requireRole(tx, id);
        this.assertRoleIsCustom(role.name);
        const name =
          dto.name === undefined ? undefined : this.normalizeDisplayName(dto.name);
        if (name !== undefined) this.assertNameIsCustom(name);

        await tx.staffRole.update({
          where: { id },
          data: {
            ...(name === undefined ? {} : { name }),
            ...(dto.description === undefined
              ? {}
              : { description: this.normalizeDescription(dto.description) }),
          },
          select: { id: true },
        });
        await tx.staffAuditLog.create({
          data: {
            actor_account_id: actorId,
            action: StaffAuditAction.STAFF_UPDATED,
            metadata: { staffRoleId: id }, ip_address: context.ipAddress, user_agent: context.userAgent,
          },
        });
        return this.findOneWithClient(tx, id);
      });
    } catch (error) {
      this.rethrowKnownWriteError(error);
    }
  }

  activate(actorId: string, id: string, context: { ipAddress?: string; userAgent?: string } = {}): Promise<StaffRoleDetail> {
    return prisma.$transaction(async (tx) => {
      const role = await this.requireRole(tx, id);
      this.assertRoleIsCustom(role.name);
      if (role.isActive) {
        throw new ConflictException('STAFF_ROLE_ALREADY_ACTIVE');
      }
      const result = await tx.staffRole.updateMany({
        where: { id, isActive: false },
        data: { isActive: true },
      });
      this.assertStateChanged(result.count);
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          action: StaffAuditAction.STAFF_REACTIVATED,
          metadata: { staffRoleId: id }, ip_address: context.ipAddress, user_agent: context.userAgent,
        },
      });
      return this.findOneWithClient(tx, id);
    });
  }

  deactivate(actorId: string, id: string, context: { ipAddress?: string; userAgent?: string } = {}): Promise<StaffRoleDetail> {
    return prisma.$transaction(async (tx) => {
      const role = await this.requireRole(tx, id);
      this.assertRoleIsCustom(role.name);
      if (!role.isActive) {
        throw new ConflictException('STAFF_ROLE_ALREADY_INACTIVE');
      }
      if (role._count.users > 0) {
        throw new ConflictException('STAFF_ROLE_HAS_USERS');
      }
      const result = await tx.staffRole.updateMany({
        where: {
          id,
          isActive: true,
          users: { none: {} },
        },
        data: { isActive: false },
      });
      this.assertStateChanged(result.count);
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          action: StaffAuditAction.STAFF_SUSPENDED,
          metadata: { staffRoleId: id }, ip_address: context.ipAddress, user_agent: context.userAgent,
        },
      });
      return this.findOneWithClient(tx, id);
    });
  }

  async replacePermissions(
    actorId: string,
    id: string,
    dto: ReplaceStaffRolePermissionsDto,
    context: { ipAddress?: string; userAgent?: string } = {},
  ): Promise<ReplaceStaffRolePermissionsResult> {
    const permissionIds = [...new Set(dto.permissionIds)];
    if (permissionIds.length !== dto.permissionIds.length) {
      throw new BadRequestException('DUPLICATE_STAFF_PERMISSION');
    }

    return prisma.$transaction(async (tx) => {
      const role = await this.requireRole(tx, id);
      this.assertRoleIsCustom(role.name);
      await this.assertPermissionIds(tx, permissionIds);

      await tx.stafRolePermission.deleteMany({
        where: { staffRoleId: id },
      });
      if (permissionIds.length > 0) {
        await tx.stafRolePermission.createMany({
          data: permissionIds.map((staffPermissionId) => ({
            staffRoleId: id,
            staffPermissionId,
          })),
        });
      }

      const affectedAccounts = await tx.staffAccount.count({
        where: {
          staffUser: {
            is: { staffRoleId: id },
          },
        },
      });
      const revoked = await tx.staffSession.updateMany({
        where: {
          is_active: true,
          account: {
            staffUser: {
              is: { staffRoleId: id },
            },
          },
        },
        data: { is_active: false },
      });
      await tx.staffAuditLog.create({
        data: {
          actor_account_id: actorId,
          action: StaffAuditAction.STAFF_ROLE_PERMISSIONS_REPLACED,
          metadata: { staffRoleId: id }, ip_address: context.ipAddress, user_agent: context.userAgent,
        },
      });

      return {
        role: await this.findOneWithClient(tx, id),
        affectedAccounts,
        revokedSessions: revoked.count,
      };
    });
  }

  async listTransferCandidates(
    actorId: string,
  ): Promise<MasterTransferCandidates> {
    const [accounts, fallbackRoles] = await Promise.all([
      prisma.staffAccount.findMany({
        where: {
          id: { not: actorId },
          status: 'Active',
          staffUser: {
            is: {
              staffRole: {
                is: {
                  isActive: true,
                  name: { notIn: [...PROTECTED_ROLE_NAMES] },
                },
              },
            },
          },
        },
        select: {
          id: true,
          email: true,
          staffUser: {
            select: {
              firstName: true,
              lastName: true,
              staffRole: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { email: 'asc' },
      }),
      prisma.staffRole.findMany({
        where: {
          isActive: true,
          name: { notIn: [...PROTECTED_ROLE_NAMES] },
        },
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    return {
      accounts: accounts.flatMap((account) =>
        account.staffUser?.staffRole
          ? [{
              id: account.id,
              email: account.email,
              firstName: account.staffUser.firstName,
              lastName: account.staffUser.lastName,
              role: account.staffUser.staffRole,
            }]
          : [],
      ),
      fallbackRoles,
    };
  }

  async requestMasterTransfer(
    actorId: string,
    dto: RequestMasterRoleTransferDto,
    context: { ipAddress?: string; userAgent?: string } = {},
  ): Promise<MasterTransferRequestResult> {
    const { jwtService, mailService } = this.requireTransferServices();
    if (dto.targetAccountId === actorId) {
      throw new BadRequestException('MASTER_TRANSFER_TARGET_IS_ACTOR');
    }

    const actor = await prisma.staffAccount.findUnique({
      where: { id: actorId },
      select: {
        id: true,
        email: true,
        password: true,
        status: true,
        loginVerificationSentAt: true,
        staffUser: {
          select: {
            id: true,
            staffRole: {
              select: { id: true, name: true, isActive: true },
            },
          },
        },
      },
    });
    this.assertMasterAccount(actor);

    const masterCount = await prisma.staffUser.count({
      where: { staffRole: { name: 'Administrador' } },
    });
    if (masterCount !== 1) {
      throw new ConflictException('MASTER_ROLE_INVARIANT_BROKEN');
    }

    const passwordValid = await bcrypt.compare(
      dto.password,
      actor.password ?? '',
    );
    if (!passwordValid) {
      throw new BadRequestException('MASTER_TRANSFER_PASSWORD_INVALID');
    }

    const now = new Date();
    if (
      actor.loginVerificationSentAt &&
      actor.loginVerificationSentAt.getTime() > now.getTime() - 60_000
    ) {
      throw new ConflictException('MASTER_TRANSFER_CODE_RATE_LIMITED');
    }

    const [target, fallbackRole] = await Promise.all([
      prisma.staffAccount.findUnique({
        where: { id: dto.targetAccountId },
        select: {
          id: true,
          status: true,
          staffUser: {
            select: {
              id: true,
              staffRole: {
                select: { id: true, name: true, isActive: true },
              },
            },
          },
        },
      }),
      prisma.staffRole.findUnique({
        where: { id: dto.previousMasterRoleId },
        select: { id: true, name: true, isActive: true },
      }),
    ]);
    this.assertTransferTarget(target);
    this.assertFallbackRole(fallbackRole);

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const nonce = randomUUID();
    const codeHash = await bcrypt.hash(`${code}:${nonce}`, 10);
    const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);
    const challengeToken = await jwtService.signAsync(
      {
        purpose: 'master-role-transfer',
        actorId,
        targetAccountId: dto.targetAccountId,
        previousMasterRoleId: dto.previousMasterRoleId,
        nonce,
      },
      { expiresIn: '15m' },
    );

    await prisma.staffAccount.update({
      where: { id: actorId },
      data: {
        loginVerificationCodeHash: codeHash,
        loginVerificationExpiresAt: expiresAt,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: now,
      },
    });

    try {
      await mailService.sendMasterRoleTransferCode(actor.email, code);
    } catch {
      await this.clearTransferChallenge(actorId);
      throw new ConflictException('MASTER_TRANSFER_EMAIL_FAILED');
    }

    await prisma.staffAuditLog.create({
      data: {
        actor_account_id: actorId,
        target_account_id: dto.targetAccountId,
        action: StaffAuditAction.MASTER_TRANSFER_REQUESTED, ip_address: context.ipAddress, user_agent: context.userAgent,
      },
    });

    return { challengeToken, expiresInSeconds: 900 };
  }

  async confirmMasterTransfer(
    actorId: string,
    dto: ConfirmMasterRoleTransferDto,
    context: { ipAddress?: string; userAgent?: string } = {},
  ): Promise<{ transferred: true }> {
    const { jwtService } = this.requireTransferServices();
    const challenge = await this.verifyTransferChallenge(
      jwtService,
      dto.challengeToken,
      actorId,
    );
    const actor = await prisma.staffAccount.findUnique({
      where: { id: actorId },
      select: {
        id: true,
        status: true,
        loginVerificationCodeHash: true,
        loginVerificationExpiresAt: true,
        loginVerificationAttempts: true,
        staffUser: {
          select: {
            id: true,
            staffRole: {
              select: { id: true, name: true, isActive: true },
            },
          },
        },
      },
    });
    this.assertMasterAccount(actor);
    const now = new Date();
    if (
      !actor.loginVerificationCodeHash ||
      !actor.loginVerificationExpiresAt ||
      actor.loginVerificationExpiresAt <= now ||
      actor.loginVerificationAttempts >= 5
    ) {
      throw this.invalidTransferCode();
    }

    const codeValid = await bcrypt.compare(
      `${dto.verificationCode}:${challenge.nonce}`,
      actor.loginVerificationCodeHash,
    );
    if (!codeValid) {
      await prisma.staffAccount.update({
        where: { id: actorId },
        data:
          actor.loginVerificationAttempts + 1 >= 5
            ? {
                loginVerificationCodeHash: null,
                loginVerificationExpiresAt: null,
                loginVerificationAttempts: 5,
                loginVerificationSentAt: null,
              }
            : { loginVerificationAttempts: { increment: 1 } },
      });
      throw this.invalidTransferCode();
    }

    return prisma.$transaction(
      async (tx) => {
        const claimed = await tx.staffAccount.updateMany({
          where: {
            id: actorId,
            loginVerificationCodeHash: actor.loginVerificationCodeHash,
            loginVerificationExpiresAt: { gt: new Date() },
            loginVerificationAttempts: { lt: 5 },
          },
          data: {
            loginVerificationCodeHash: null,
            loginVerificationExpiresAt: null,
            loginVerificationAttempts: 0,
            loginVerificationSentAt: null,
          },
        });
        if (claimed.count !== 1) throw this.invalidTransferCode();

        const [currentActor, target, administratorRole, fallbackRole, masterCount] =
          await Promise.all([
            tx.staffAccount.findUnique({
              where: { id: actorId },
              select: {
                id: true,
                status: true,
                staffUser: {
                  select: {
                    id: true,
                    staffRole: {
                      select: { id: true, name: true, isActive: true },
                    },
                  },
                },
              },
            }),
            tx.staffAccount.findUnique({
              where: { id: challenge.targetAccountId },
              select: {
                id: true,
                status: true,
                staffUser: {
                  select: {
                    id: true,
                    staffRole: {
                      select: { id: true, name: true, isActive: true },
                    },
                  },
                },
              },
            }),
            tx.staffRole.findUnique({
              where: { name: 'Administrador' },
              select: { id: true, name: true, isActive: true },
            }),
            tx.staffRole.findUnique({
              where: { id: challenge.previousMasterRoleId },
              select: { id: true, name: true, isActive: true },
            }),
            tx.staffUser.count({
              where: { staffRole: { name: 'Administrador' } },
            }),
          ]);

        this.assertMasterAccount(currentActor);
        this.assertTransferTarget(target);
        this.assertFallbackRole(fallbackRole);
        if (!administratorRole?.isActive || masterCount !== 1) {
          throw new ConflictException('MASTER_ROLE_INVARIANT_BROKEN');
        }

        await tx.staffUser.update({
          where: { id: target.staffUser.id },
          data: { staffRoleId: administratorRole.id },
        });
        await tx.staffUser.update({
          where: { id: currentActor.staffUser.id },
          data: { staffRoleId: fallbackRole.id },
        });
        await tx.staffSession.updateMany({
          where: {
            account_id: { in: [actorId, challenge.targetAccountId] },
            is_active: true,
          },
          data: { is_active: false },
        });
        await tx.staffAuditLog.create({
          data: {
            actor_account_id: actorId,
            target_account_id: challenge.targetAccountId,
            action: StaffAuditAction.MASTER_TRANSFER_CONFIRMED, ip_address: context.ipAddress, user_agent: context.userAgent,
          },
        });
        return { transferred: true as const };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private requireTransferServices() {
    if (!this.jwtService || !this.mailService) {
      throw new Error('MASTER_TRANSFER_SERVICES_NOT_CONFIGURED');
    }
    return {
      jwtService: this.jwtService,
      mailService: this.mailService,
    };
  }

  private assertMasterAccount(
    account: TransferAccount | null,
  ): asserts account is TransferAccount & {
    email: string;
    staffUser: { id: string; staffRole: TransferRole };
  } {
    if (
      !account ||
      account.status !== 'Active' ||
      !account.staffUser?.staffRole ||
      account.staffUser.staffRole.name !== 'Administrador' ||
      !account.staffUser.staffRole.isActive
    ) {
      throw new ForbiddenException('MASTER_ROLE_REQUIRED');
    }
  }

  private assertTransferTarget(
    account: TransferAccount | null,
  ): asserts account is TransferAccount & {
    staffUser: { id: string; staffRole: TransferRole };
  } {
    if (
      !account ||
      account.status !== 'Active' ||
      !account.staffUser?.staffRole ||
      !account.staffUser.staffRole.isActive ||
      account.staffUser.staffRole.name === 'Administrador' ||
      account.staffUser.staffRole.name === 'Suspendido'
    ) {
      throw new BadRequestException('MASTER_TRANSFER_TARGET_INVALID');
    }
  }

  private assertFallbackRole(
    role: TransferRole | null,
  ): asserts role is TransferRole {
    if (
      !role ||
      !role.isActive ||
      PROTECTED_ROLE_NAMES.includes(
        role.name as (typeof PROTECTED_ROLE_NAMES)[number],
      )
    ) {
      throw new BadRequestException('MASTER_TRANSFER_FALLBACK_ROLE_INVALID');
    }
  }

  private async verifyTransferChallenge(
    jwtService: JwtService,
    token: string,
    actorId: string,
  ): Promise<MasterTransferChallenge> {
    try {
      const payload = await jwtService.verifyAsync<MasterTransferChallenge>(
        token,
      );
      if (
        payload.purpose !== 'master-role-transfer' ||
        payload.actorId !== actorId ||
        !payload.targetAccountId ||
        !payload.previousMasterRoleId ||
        !payload.nonce
      ) {
        throw new Error('invalid challenge');
      }
      return payload;
    } catch {
      throw this.invalidTransferCode();
    }
  }

  private invalidTransferCode() {
    return new UnauthorizedException({
      code: 'INVALID_MASTER_TRANSFER_CODE',
      message: 'Código inválido o expirado',
    });
  }

  private clearTransferChallenge(actorId: string) {
    return prisma.staffAccount.update({
      where: { id: actorId },
      data: {
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: null,
      },
    });
  }

  private buildWhere(query: StaffRoleListQuery): Prisma.StaffRoleWhereInput {
    const search = query.search?.trim().toLocaleLowerCase('es');
    return {
      ...(query.status
        ? { isActive: query.status === 'active' }
        : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }

  private async assertPermissionIds(
    tx: Prisma.TransactionClient,
    permissionIds: string[],
  ) {
    if (permissionIds.length === 0) return;
    const count = await tx.staffPermission.count({
      where: { id: { in: permissionIds } },
    });
    if (count !== permissionIds.length) {
      throw new BadRequestException('STAFF_PERMISSION_NOT_FOUND');
    }
  }

  private async requireRole(tx: Prisma.TransactionClient, id: string) {
    const role = await tx.staffRole.findUnique({
      where: { id },
      select: STAFF_ROLE_SUMMARY_SELECT,
    });
    if (!role) throw new NotFoundException('STAFF_ROLE_NOT_FOUND');
    return role;
  }

  private async findOneWithClient(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<StaffRoleDetail> {
    const role = await tx.staffRole.findUnique({
      where: { id },
      select: STAFF_ROLE_DETAIL_SELECT,
    });
    if (!role) throw new NotFoundException('STAFF_ROLE_NOT_FOUND');
    return {
      ...this.toSummary(role),
      modules: this.toAssignedModules(role),
    };
  }

  private normalizeDisplayName(value: string) {
    return value.trim().replace(/\s+/g, ' ');
  }

  private normalizeDescription(value: string | null | undefined) {
    if (value == null) return null;
    return value.trim() || null;
  }

  private normalizeRoleName(value: string) {
    return this.normalizeDisplayName(value).toLocaleLowerCase('es');
  }

  private assertNameIsCustom(name: string) {
    const normalized = this.normalizeRoleName(name);
    if (['administrador', 'suspendido'].includes(normalized)) {
      throw new BadRequestException('PROTECTED_ROLE_NAME');
    }
  }

  private assertRoleIsCustom(name: string) {
    if (
      PROTECTED_ROLE_NAMES.includes(
        name as (typeof PROTECTED_ROLE_NAMES)[number],
      )
    ) {
      throw new BadRequestException('PROTECTED_ROLE');
    }
  }

  private assertStateChanged(count: number) {
    if (count !== 1) {
      throw new ConflictException('STAFF_ROLE_STATE_CONFLICT');
    }
  }

  private rethrowKnownWriteError(error: unknown): never {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('STAFF_ROLE_NAME_EXISTS');
    }
    throw error;
  }

  private toSummary(role: StaffRoleSummaryRecord): StaffRoleSummary {
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      isActive: role.isActive,
      isProtected: PROTECTED_ROLE_NAMES.includes(
        role.name as (typeof PROTECTED_ROLE_NAMES)[number],
      ),
      permissionCount: role._count.permissions,
      userCount: role._count.users,
      createdAt: role.createdAt.toISOString(),
      updatedAt: role.updatedAt.toISOString(),
    };
  }

  private toAssignedModules(role: StaffRoleDetailRecord): StaffPermissionModule[] {
    const modules = new Map<string, StaffPermissionModule>();

    for (const relation of role.permissions) {
      const permission = relation.staffPermission;
      const module = permission.staffModule;
      if (!module) continue;

      const current = modules.get(module.id) ?? {
        id: module.id,
        key: module.key,
        name: module.name,
        description: module.description,
        permissions: [],
      };
      current.permissions.push({
        id: permission.id,
        key: permission.key,
        name: permission.name,
        description: permission.description,
        category: permission.category,
        assigned: true,
      });
      modules.set(module.id, current);
    }

    return [...modules.values()].sort((left, right) =>
      left.name.localeCompare(right.name, 'es'),
    );
  }
}
